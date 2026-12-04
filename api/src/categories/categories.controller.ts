import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ApiAuth } from '../common/swagger/api-auth.decorator';
import { CategoriesService } from './categories.service';
import { CategoryResponseDto } from './dto/category-response.dto';
import { SubCategoryResponseDto } from './dto/sub-category-response.dto';
import { SWAGGER_TAGS } from '../swagger';

/** Solo lectura; cualquier usuario con sesión (admin o manager). */
@ApiTags(SWAGGER_TAGS.categories)
@ApiAuth()
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar categorías',
    description:
      'Ordenadas por código, con la cantidad de subcategorías y de productos. Admin y manager.',
  })
  @ApiOkResponse({ type: [CategoryResponseDto] })
  findAll(): Promise<CategoryResponseDto[]> {
    return this.categoriesService.findAll();
  }

  @Get(':categoryCode/subcategories')
  @ApiOperation({
    summary: 'Listar las subcategorías de una categoría',
    description:
      'Ordenadas por código, con la cantidad de productos. Admin y manager.',
  })
  @ApiParam({ name: 'categoryCode', example: 'BEB' })
  @ApiOkResponse({ type: [SubCategoryResponseDto] })
  @ApiNotFoundResponse({
    description: 'La categoría no existe.',
    type: ErrorResponseDto,
  })
  findSubCategories(
    @Param('categoryCode') categoryCode: string,
  ): Promise<SubCategoryResponseDto[]> {
    return this.categoriesService.findSubCategories(categoryCode);
  }
}
