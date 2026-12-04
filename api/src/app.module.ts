import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { HealthModule } from './health/health.module';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // Único .env del proyecto, en la raíz del repositorio (desde src/ o dist/).
    // En Docker no existe: las variables llegan por el entorno del contenedor.
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(__dirname, '..', '..', '.env'),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.getOrThrow<string>('DATABASE_URL'),
        autoLoadEntities: true,
        // El esquema se gestiona solo con migraciones.
        synchronize: false,
      }),
    }),
    CategoriesModule,
    HealthModule,
    ProductsModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
