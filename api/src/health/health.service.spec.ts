import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { DATABASE_TIMEOUT_MS, HealthService } from './health.service';

describe('HealthService', () => {
  let service: HealthService;
  const dataSource = { query: jest.fn<Promise<unknown>, [string]>() };

  beforeEach(async () => {
    dataSource.query.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [HealthService, { provide: DataSource, useValue: dataSource }],
    }).compile();
    service = moduleRef.get(HealthService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('responde ok cuando la base contesta', async () => {
    dataSource.query.mockResolvedValue([{ '?column?': 1 }]);
    const health = await service.check();
    expect(health).toMatchObject({ status: 'ok', api: 'ok', database: 'ok' });
    expect(health.timestamp).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('responde error cuando la consulta falla', async () => {
    dataSource.query.mockRejectedValue(new Error('connection refused'));
    await expect(service.check()).resolves.toMatchObject({
      status: 'error',
      api: 'ok',
      database: 'error',
    });
  });

  it('responde error cuando la base no contesta a tiempo', async () => {
    jest.useFakeTimers();
    dataSource.query.mockReturnValue(new Promise(() => undefined));
    const result = service.check();
    await jest.advanceTimersByTimeAsync(DATABASE_TIMEOUT_MS);
    await expect(result).resolves.toMatchObject({ database: 'error' });
  });
});
