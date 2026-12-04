import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../auth/decorators/public.decorator';
import { SWAGGER_TAGS } from '../swagger';
import { HealthResponseDto } from './dto/health-response.dto';
import { HealthService } from './health.service';

@ApiTags(SWAGGER_TAGS.status)
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  // Público: lo usan el healthcheck de docker-compose y el indicador del Front.
  @Public()
  @Get()
  @ApiOperation({
    summary: 'Estado de la API y de la base de datos',
    description: 'No pide token. Lo usa el healthcheck de docker-compose.',
  })
  @ApiOkResponse({
    description: 'La API y la base responden.',
    type: HealthResponseDto,
  })
  @ApiServiceUnavailableResponse({
    description: 'La base de datos no responde.',
    type: HealthResponseDto,
  })
  async check(
    @Res({ passthrough: true }) response: Response,
  ): Promise<HealthResponseDto> {
    const health = await this.healthService.check();
    if (health.status === 'error') {
      response.status(HttpStatus.SERVICE_UNAVAILABLE);
    }
    return health;
  }
}
