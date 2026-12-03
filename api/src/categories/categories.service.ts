import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryResponseDto } from './dto/category-response.dto';
import { SubCategoryResponseDto } from './dto/sub-category-response.dto';
import { Category } from './entities/category.entity';
import { SubCategory } from './entities/sub-category.entity';

export const CATEGORY_NOT_FOUND = 'La categoría no existe';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategoriesRepository: Repository<SubCategory>,
  ) {}

  async findAll(): Promise<CategoryResponseDto[]> {
    const categories = await this.categoriesRepository.find({
      order: { code: 'ASC' },
    });
    return categories.map(({ code }) => ({ code }));
  }

  /** Subcategorías de una categoría; 404 si la categoría no existe. */
  async findSubCategories(
    categoryCode: string,
  ): Promise<SubCategoryResponseDto[]> {
    if (!(await this.categoriesRepository.existsBy({ code: categoryCode }))) {
      throw new NotFoundException(CATEGORY_NOT_FOUND);
    }
    const subCategories = await this.subCategoriesRepository.find({
      where: { categoryCode },
      order: { code: 'ASC' },
    });
    return subCategories.map(({ code, categoryCode: category }) => ({
      code,
      categoryCode: category,
    }));
  }

  findCategory(code: string): Promise<Category | null> {
    return this.categoriesRepository.findOneBy({ code });
  }

  findSubCategory(code: string): Promise<SubCategory | null> {
    return this.subCategoriesRepository.findOneBy({ code });
  }
}
