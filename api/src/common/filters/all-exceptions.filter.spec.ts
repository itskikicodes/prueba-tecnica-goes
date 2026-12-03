import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { ErrorResponseDto } from '../dto/error-response.dto';
import {
  AllExceptionsFilter,
  INVALID_PATH_ENCODING,
  UNEXPECTED_ERROR,
} from './all-exceptions.filter';

interface CapturedResponse {
  status?: number;
  body?: ErrorResponseDto;
}

interface FakeResponse {
  headersSent: boolean;
  status(code: number): FakeResponse;
  json(body: ErrorResponseDto): FakeResponse;
}

function runFilter(exception: unknown): CapturedResponse {
  const captured: CapturedResponse = {};
  const response: FakeResponse = {
    headersSent: false,
    status(code) {
      captured.status = code;
      return response;
    },
    json(body) {
      captured.body = body;
      return response;
    },
  };
  const request = {
    method: 'GET',
    path: '/no-existe',
    originalUrl: '/no-existe?x=1',
  };
  new AllExceptionsFilter().catch(
    exception,
    new ExecutionContextHost([request, response, () => undefined]),
  );
  return captured;
}

describe('AllExceptionsFilter', () => {
  let logError: jest.SpyInstance<void, [message: unknown, ...rest: unknown[]]>;

  beforeEach(() => {
    logError = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    logError.mockRestore();
  });

  it.each([
    [
      new UnauthorizedException('Credenciales incorrectas'),
      401,
      'Unauthorized',
    ],
    [new ForbiddenException('No tienes permiso'), 403, 'Forbidden'],
    [new NotFoundException('El producto no existe'), 404, 'Not Found'],
    [new ConflictException('El código UPC ya existe'), 409, 'Conflict'],
  ])(
    'devuelve %p con message como lista de un elemento',
    (exception, statusCode, error) => {
      const { status, body } = runFilter(exception);
      expect(status).toBe(statusCode);
      expect(body).toEqual({
        statusCode,
        error,
        message: [exception.message],
      });
    },
  );

  it('conserva la lista de mensajes de validación', () => {
    const { body } = runFilter(
      new BadRequestException(['upcCode es obligatorio', 'otro']),
    );
    expect(body).toEqual({
      statusCode: 400,
      error: 'Bad Request',
      message: ['upcCode es obligatorio', 'otro'],
    });
  });

  it('usa la frase del código si la excepción no trae mensaje', () => {
    const { body } = runFilter(new HttpException({}, 418));
    expect(body).toEqual({
      statusCode: 418,
      error: "I'm a Teapot",
      message: ["I'm a Teapot"],
    });
  });

  it('traduce las rutas inexistentes', () => {
    const { body } = runFilter(new NotFoundException('Cannot GET /no-existe'));
    expect(body?.message).toEqual(['Ruta no encontrada: GET /no-existe']);
  });

  it('traduce los parámetros mal codificados', () => {
    const { body } = runFilter(
      new BadRequestException("Failed to decode param '%FF'"),
    );
    expect(body?.message).toEqual([INVALID_PATH_ENCODING]);
  });

  it('responde los errores de cliente de Express con su código', () => {
    const error = Object.assign(new Error('Range Not Satisfiable'), {
      statusCode: 416,
    });
    expect(runFilter(error)).toEqual({
      status: 416,
      body: {
        statusCode: 416,
        error: 'Range Not Satisfiable',
        message: ['Range Not Satisfiable'],
      },
    });
  });

  describe('errores inesperados', () => {
    it('responde 500 con errorId, sin el mensaje técnico', () => {
      const { status, body } = runFilter(
        new Error('relation "productos" does not exist'),
      );
      expect(status).toBe(500);
      expect(body).toMatchObject({
        statusCode: 500,
        error: 'Internal Server Error',
        message: [UNEXPECTED_ERROR],
      });
      expect(body?.errorId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
      );
      expect(Object.keys(body ?? {})).toEqual([
        'statusCode',
        'error',
        'message',
        'errorId',
      ]);
    });

    it('registra el detalle en el log con el mismo errorId', () => {
      const { body } = runFilter(new Error('detalle interno'));
      expect(logError).toHaveBeenCalledTimes(1);
      const logged: unknown = logError.mock.calls[0]?.[0];
      expect(typeof logged).toBe('string');
      expect(String(logged)).toContain(`errorId=${body?.errorId}`);
      expect(String(logged)).toContain('GET /no-existe?x=1');
      expect(String(logged)).toContain('detalle interno');
    });

    it('trata como inesperada una HttpException 5xx', () => {
      const { body } = runFilter(
        new InternalServerErrorException('detalle interno'),
      );
      expect(body?.message).toEqual([UNEXPECTED_ERROR]);
      expect(body?.errorId).toBeDefined();
    });

    it('trata como inesperado algo que no es un Error', () => {
      const { status, body } = runFilter('texto lanzado');
      expect(status).toBe(500);
      expect(body?.errorId).toBeDefined();
    });
  });
});
