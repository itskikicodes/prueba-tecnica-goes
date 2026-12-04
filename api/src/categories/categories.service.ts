import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryResponseDto } from './dto/category-response.dto';
import { SubCategoryResponseDto } from './dto/sub-category-response.dto';
import { Category } from './entities/category.entity';
import { SubCategory } from './entities/sub-category.entity';

export const CATEGORY_NOT_FOUND = 'La categoría no existe';

// Filas crudas de los conteos: Postgres devuelve COUNT como texto (bigint).
interface CategoryCountRow {
  code: string;
  subCategoryCount: string;
  productCount: string;
}

interface SubCategoryCountRow {
  code: string;
  categoryCode: string;
  productCount: string;
}

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategoriesRepository: Repository<SubCategory>,
  ) {}

  /** Categorías ordenadas por código, con sus conteos. */
  async findAll(): Promise<CategoryResponseDto[]> {
    const rows = await this.categoriesRepository
      .createQueryBuilder('category')
      .leftJoin('category.subCategories', 'subCategory')
      .leftJoin('subCategory.products', 'product')
      .select('category.code', 'code')
      .addSelect('COUNT(DISTINCT subCategory.code)', 'subCategoryCount')
      .addSelect('COUNT(product.id)', 'productCount')
      .groupBy('category.code')
      .orderBy('category.code', 'ASC')
      .getRawMany<CategoryCountRow>();
    return rows.map((row) => ({
      code: row.code,
      subCategoryCount: Number(row.subCategoryCount),
      productCount: Number(row.productCount),
    }));
  }

  /**
   * Subcategorías de una categoría con su conteo de productos; 404 si la
   * categoría no existe.
   */
  async findSubCategories(
    categoryCode: string,
  ): Promise<SubCategoryResponseDto[]> {
    if (!(await this.categoriesRepository.existsBy({ code: categoryCode }))) {
      throw new NotFoundException(CATEGORY_NOT_FOUND);
    }
    const rows = await this.subCategoriesRepository
      .createQueryBuilder('subCategory')
      .leftJoin('subCategory.products', 'product')
      .select('subCategory.code', 'code')
      .addSelect('subCategory.categoryCode', 'categoryCode')
      .addSelect('COUNT(product.id)', 'productCount')
      .where('subCategory.categoryCode = :categoryCode', { categoryCode })
      .groupBy('subCategory.code')
      .addGroupBy('subCategory.categoryCode')
      .orderBy('subCategory.code', 'ASC')
      .getRawMany<SubCategoryCountRow>();
    return rows.map((row) => ({
      code: row.code,
      categoryCode: row.categoryCode,
      productCount: Number(row.productCount),
    }));
  }

  findCategory(code: string): Promise<Category | null> {
    return this.categoriesRepository.findOneBy({ code });
  }

  findSubCategory(code: string): Promise<SubCategory | null> {
    return this.subCategoriesRepository.findOneBy({ code });
  }
}
