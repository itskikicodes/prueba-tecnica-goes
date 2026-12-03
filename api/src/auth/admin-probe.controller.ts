import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { UserRole } from '../users/entities/user.entity';
import { CurrentUser } from './decorators/current-user.decorator';
import { Roles } from './decorators/roles.decorator';
import { SessionUserDto } from './dto/session-user.dto';
import type { VerifiedJwtPayload } from './jwt-payload';

class AdminProbeResponseDto {
  /** @example "Acceso de admin confirmado" */
  message: string;

  user: SessionUserDto;
}

/**
 * TEMPORAL: ruta para comprobar 401 y 403 mientras no existen los endpoints
 * de productos. Se elimina en B4.
 */
@ApiTags('Autenticación')
@ApiBearerAuth()
@Controller('auth')
export class AdminProbeController {
  @Get('admin-probe')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Ruta de prueba solo para admin (temporal)',
    description:
      'Pide token de un usuario admin. Sirve para comprobar los guards; se eliminará cuando existan los endpoints de productos.',
  })
  @ApiOkResponse({
    description: 'El token es válido y el usuario es admin.',
    type: AdminProbeResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Sin token, o token inválido o vencido.',
    type: ErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'El usuario no es admin.',
    type: ErrorResponseDto,
  })
  adminProbe(@CurrentUser() user: VerifiedJwtPayload): AdminProbeResponseDto {
    return {
      message: 'Acceso de admin confirmado',
      user: { id: user.sub, username: user.username, role: user.role },
    };
  }
}
