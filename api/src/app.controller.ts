import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
import { Public } from './auth/decorators/public.decorator';
import { SWAGGER_TAGS } from './swagger';

@ApiTags(SWAGGER_TAGS.status)
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Comprobar que la API está viva',
    description: 'No pide token.',
  })
  @ApiOkResponse({ description: 'La API responde.', type: String })
  getHello(): string {
    return this.appService.getHello();
  }
}
