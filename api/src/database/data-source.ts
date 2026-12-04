import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';

// DataSource que usa el CLI de TypeORM (migraciones). La aplicación Nest
// configura su conexión en AppModule con la misma DATABASE_URL.

// Único .env del proyecto, en la raíz del repositorio. Funciona igual desde
// src/ (ts-node) que desde dist/ (compilado).
const envFile = join(__dirname, '..', '..', '..', '.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('Falta la variable de entorno DATABASE_URL');
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
});
