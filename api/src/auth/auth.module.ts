import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AdminProbeController } from './admin-probe.controller';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { buildJwtOptions } from './jwt-config';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        buildJwtOptions(
          config.getOrThrow<string>('JWT_SECRET'),
          config.getOrThrow<string>('JWT_EXPIRES_IN'),
        ),
    }),
  ],
  // AdminProbeController es temporal: se elimina en B4.
  controllers: [AuthController, AdminProbeController],
  providers: [
    AuthService,
    // El orden importa: primero se verifica el token y después el rol.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
