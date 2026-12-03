import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { ApiAuth } from '../common/swagger/api-auth.decorator';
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
}
