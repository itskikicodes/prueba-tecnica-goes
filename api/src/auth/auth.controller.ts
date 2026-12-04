import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { AccessTokenDto } from './dto/access-token.dto';
import { LoginDto } from './dto/login.dto';
import { SWAGGER_TAGS } from '../swagger';

@ApiTags(SWAGGER_TAGS.auth)
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Iniciar sesión',
    description:
      'Devuelve un JWT para las rutas protegidas. No pide token. Si el usuario no existe o la contraseña es incorrecta, responde lo mismo: 401 "Credenciales incorrectas".',
  })
  @ApiOkResponse({ description: 'Sesión iniciada.', type: AccessTokenDto })
  @ApiBadRequestResponse({
    description: 'Falta username o password, no son texto o hay campos de más.',
    type: ErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Credenciales incorrectas.',
    type: ErrorResponseDto,
  })
  login(@Body() { username, password }: LoginDto): Promise<AccessTokenDto> {
    return this.authService.login(username, password);
  }
}
