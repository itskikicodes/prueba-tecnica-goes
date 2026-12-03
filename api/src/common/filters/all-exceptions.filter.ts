import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { STATUS_CODES } from 'node:http';
import { ErrorResponseDto } from '../dto/error-response.dto';

export const UNEXPECTED_ERROR = 'Error inesperado';
export const INVALID_PATH_ENCODING = 'La ruta tiene caracteres mal codificados';

function toMessageList(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value];
  }
  if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
    return value;
  }
  return [];
}

/** Errores de http-errors (los lanza Express) con un código de cliente. */
function clientHttpErrorStatus(value: unknown): number | undefined {
  if (
    value instanceof Error &&
    'statusCode' in value &&
    typeof value.statusCode === 'number' &&
    value.statusCode >= 400 &&
    value.statusCode < 500
  ) {
    return value.statusCode;
  }
  return undefined;
}

/**
 * Deja todas las respuestas de error con la forma de ErrorResponseDto, en
 * español y con `message` siempre como lista. Un error que no es HTTP (o es un
 * 5xx) responde 500 con un errorId; su detalle queda en el log con ese mismo
 * errorId.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errores');

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const body = this.toErrorResponse(exception, request);
    if (response.headersSent) {
      response.end();
      return;
    }
    response.status(body.statusCode).json(body);
  }

  private toErrorResponse(
    exception: unknown,
    request: Request,
  ): ErrorResponseDto {
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      return this.build(
        exception.getStatus(),
        this.httpExceptionMessages(exception, request),
      );
    }

    const clientStatus = clientHttpErrorStatus(exception);
    if (clientStatus !== undefined && exception instanceof Error) {
      return this.build(clientStatus, [exception.message]);
    }

    return this.unexpected(exception, request);
  }

  private httpExceptionMessages(
    exception: HttpException,
    request: Request,
  ): string[] {
    const status = exception.getStatus();
    const res = exception.getResponse();
    const messages = toMessageList(
      typeof res === 'object' && 'message' in res ? res.message : res,
    );

    if (messages.length === 1) {
      // Ruta sin controlador: Nest responde "Cannot GET /ruta".
      if (
        status === Number(HttpStatus.NOT_FOUND) &&
        messages[0].startsWith('Cannot ')
      ) {
        return [`Ruta no encontrada: ${request.method} ${request.path}`];
      }
      // Express no pudo decodificar un parámetro (p. ej. /products/%FF).
      if (messages[0].startsWith('Failed to decode param')) {
        return [INVALID_PATH_ENCODING];
      }
    }
    return messages.length > 0 ? messages : [STATUS_CODES[status] ?? 'Error'];
  }

  private unexpected(exception: unknown, request: Request): ErrorResponseDto {
    const errorId = randomUUID();
    const detail =
      exception instanceof Error
        ? (exception.stack ?? exception.message)
        : String(exception);
    this.logger.error(
      `errorId=${errorId} ${request.method} ${request.originalUrl}\n${detail}`,
    );
    return {
      ...this.build(HttpStatus.INTERNAL_SERVER_ERROR, [UNEXPECTED_ERROR]),
      errorId,
    };
  }

  private build(statusCode: number, message: string[]): ErrorResponseDto {
    return {
      statusCode,
      error: STATUS_CODES[statusCode] ?? 'Error',
      message,
    };
  }
}
