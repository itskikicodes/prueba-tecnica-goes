import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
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
import { ListProductsQueryDto } from './dto/list-products-query.dto';
import { PaginatedProductsResponseDto } from './dto/paginated-products-response.dto';
import { ProductInputDto } from './dto/product-input.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ProductsService } from './products.service';
import { SWAGGER_TAGS } from '../swagger';

const ID_PARAM = { name: 'id', example: 1, description: 'Id del producto.' };

/**
 * El listado con filtros va en su propia sección de Swagger; el resto, en
 * "Productos". Consultas: cualquier usuario con sesión. Crear, editar y eliminar: solo
 * admin (@Roles en cada ruta).
 */
@ApiAuth()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiTags(SWAGGER_TAGS.search)
  @ApiOperation({
    summary: 'Listar productos',
    description:
      'Paginado y ordenado por id. Filtros opcionales y combinables: búsqueda en la descripción (sin distinguir mayúsculas ni tildes), categoría, subcategoría y UPC exacto. Admin y manager.',
  })
  @ApiOkResponse({ type: PaginatedProductsResponseDto })
  @ApiBadRequestResponse({
    description:
      'Parámetros inválidos (page o limit fuera de rango, UPC que no tiene 12 dígitos) o no permitidos.',
    type: ErrorResponseDto,
  })
  findAll(
    @Query() query: ListProductsQueryDto,
  ): Promise<PaginatedProductsResponseDto> {
    return this.productsService.findAll(query);
  }

  @Get(':id')
  @ApiTags(SWAGGER_TAGS.products)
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
  @ApiTags(SWAGGER_TAGS.products)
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

  @Put(':id')
  @ApiTags(SWAGGER_TAGS.products)
  @Roles(UserRole.ADMIN)
  @ApiAdminOnly()
  @ApiOperation({
    summary: 'Editar un producto',
    description:
      'Solo admin. Recibe el producto completo. La API actualiza updatedDate y modifiedBy; dateAdded y addedBy no cambian.',
  })
  @ApiParam(ID_PARAM)
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({
    description:
      'Id inválido, body inválido, campos no permitidos, o categoría y subcategoría que no existen o no corresponden.',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'El producto no existe.',
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'Otro producto ya usa el código UPC.',
    type: ErrorResponseDto,
  })
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() input: ProductInputDto,
    @CurrentUser() user: VerifiedJwtPayload,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, input, user.username);
  }

  @Delete(':id')
  @ApiTags(SWAGGER_TAGS.products)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiAdminOnly()
  @ApiOperation({ summary: 'Eliminar un producto', description: 'Solo admin.' })
  @ApiParam(ID_PARAM)
  @ApiNoContentResponse({ description: 'Producto eliminado; sin body.' })
  @ApiBadRequestResponse({
    description: 'El id no es un número entero positivo.',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'El producto no existe.',
    type: ErrorResponseDto,
  })
  remove(@Param('id', ParseIdPipe) id: number): Promise<void> {
    return this.productsService.remove(id);
  }
}
