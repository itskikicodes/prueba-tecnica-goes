import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { VerifiedJwtPayload } from '../auth/jwt-payload';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { ApiAdminOnly, ApiAuth } from '../common/swagger/api-auth.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ProductInputDto } from './dto/product-input.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ProductsService } from './products.service';

const ID_PARAM = { name: 'id', example: 1, description: 'Id del producto.' };

/**
 * Consultas: cualquier usuario con sesión. Crear, editar y eliminar: solo
 * admin (@Roles en cada ruta).
 */
@ApiTags('Productos')
@ApiAuth()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar productos',
    description:
      'Todos los productos, sin paginación, ordenados por id. Admin y manager.',
  })
  @ApiOkResponse({ type: [ProductResponseDto] })
  findAll(): Promise<ProductResponseDto[]> {
    return this.productsService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar un producto',
    description: 'Admin y manager.',
  })
  @ApiParam(ID_PARAM)
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({
    description: 'El id no es un número entero positivo.',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'El producto no existe.',
    type: ErrorResponseDto,
  })
  findOne(@Param('id', ParseIdPipe) id: number): Promise<ProductResponseDto> {
    return this.productsService.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiAdminOnly()
  @ApiOperation({
    summary: 'Crear un producto',
    description:
      'Solo admin. Fechas y usuarios de auditoría los pone la API (usuario del token, hora del servidor en UTC).',
  })
  @ApiCreatedResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({
    description:
      'Body inválido, campos no permitidos (como addedBy o dateAdded), o categoría y subcategoría que no existen o no corresponden.',
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'El código UPC ya existe.',
    type: ErrorResponseDto,
  })
  create(
    @Body() input: ProductInputDto,
    @CurrentUser() user: VerifiedJwtPayload,
  ): Promise<ProductResponseDto> {
    return this.productsService.create(input, user.username);
  }
}
