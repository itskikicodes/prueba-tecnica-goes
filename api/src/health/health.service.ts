import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { toIsoSeconds } from '../common/dates';
import { HealthResponseDto, HealthStatus } from './dto/health-response.dto';

/** Tiempo máximo para que la base responda antes de darla por caída. */
export const DATABASE_TIMEOUT_MS = 2000;

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly dataSource: DataSource) {}

  async check(): Promise<HealthResponseDto> {
    const database = await this.checkDatabase();
    return {
      status: database,
      api: 'ok',
      database,
      timestamp: toIsoSeconds(new Date()),
    };
  }

  private async checkDatabase(): Promise<HealthStatus> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new Error('La base no respondió a tiempo')),
        DATABASE_TIMEOUT_MS,
      );
    });
    try {
      await Promise.race([this.dataSource.query('SELECT 1'), timeout]);
      return 'ok';
    } catch (error) {
      this.logger.warn(
        `Base de datos no disponible: ${error instanceof Error ? error.message : String(error)}`,
      );
      return 'error';
    } finally {
      clearTimeout(timer);
    }
  }
}
