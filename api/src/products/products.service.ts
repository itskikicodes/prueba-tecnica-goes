import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { SubCategory } from '../categories/entities/sub-category.entity';
import { nowWithoutMilliseconds } from '../common/dates';
import { ListProductsQueryDto } from './dto/list-products-query.dto';
import { PaginatedProductsResponseDto } from './dto/paginated-products-response.dto';
import { ProductInputDto } from './dto/product-input.dto';
import {
  ProductResponseDto,
  toProductResponse,
} from './dto/product-response.dto';
import { Product } from './entities/product.entity';
import { buildProductFilters } from './product-filters';

export const PRODUCT_NOT_FOUND = 'El producto no existe';
export const UPC_ALREADY_EXISTS = 'El código UPC ya existe';

/** Máximo de la columna `integer` de Postgres. */
const MAX_ID = 2_147_483_647;
const UPC_UNIQUE_CONSTRAINT = 'uq_products_upc_code';

/** Violación de la restricción única del UPC (dos altas simultáneas). */
function isUpcUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const driverError: unknown = error.driverError;
  return (
    typeof driverError === 'object' &&
    driverError !== null &&
    'code' in driverError &&
    driverError.code === '23505' &&
    'constraint' in driverError &&
    driverError.constraint === UPC_UNIQUE_CONSTRAINT
  );
}

function normalizeDescription(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    private readonly categoriesService: CategoriesService,
  ) {}

  /** Una página de productos que cumplen los filtros, ordenados por id. */
  async findAll(
    query: ListProductsQueryDto,
  ): Promise<PaginatedProductsResponseDto> {
    const { page, limit } = query;
    const [products, total] = await this.productsRepository.findAndCount({
      where: buildProductFilters(query),
      relations: { subCategory: true },
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      items: products.map(toProductResponse),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    return toProductResponse(await this.findEntity(id));
  }

  /** Crea un producto; la auditoría sale del token y del reloj del servidor. */
  async create(
    input: ProductInputDto,
    username: string,
  ): Promise<ProductResponseDto> {
    const subCategory = await this.resolveSubCategory(input);
    await this.ensureUpcAvailable(input.upcCode);

    const now = nowWithoutMilliseconds();
    const product = Object.assign(new Product(), {
      sourceId: null,
      upcCode: input.upcCode,
      upcDescription: normalizeDescription(input.upcDescription),
      subCategoryCode: subCategory.code,
      dateAdded: now,
      updatedDate: now,
      addedBy: username,
      modifiedBy: username,
    });
    return this.saveAndRespond(product, subCategory);
  }

  /**
   * Reemplaza los datos editables (PUT con el producto completo). Solo cambian
   * updatedDate y modifiedBy; dateAdded y addedBy se conservan.
   */
  async update(
    id: number,
    input: ProductInputDto,
    username: string,
  ): Promise<ProductResponseDto> {
    const product = await this.findEntity(id);
    const subCategory = await this.resolveSubCategory(input);
    await this.ensureUpcAvailable(input.upcCode, id);

    Object.assign(product, {
      upcCode: input.upcCode,
      upcDescription: normalizeDescription(input.upcDescription),
      subCategoryCode: subCategory.code,
      // La relación cargada manda sobre la columna al guardar: se reemplaza.
      subCategory,
      updatedDate: nowWithoutMilliseconds(),
      modifiedBy: username,
    });
    return this.saveAndRespond(product, subCategory);
  }

  /** Elimina el producto; 404 si no existe. */
  async remove(id: number): Promise<void> {
    const result =
      id >= 1 && id <= MAX_ID
        ? await this.productsRepository.delete({ id })
        : undefined;
    if (!result?.affected) {
      throw new NotFoundException(PRODUCT_NOT_FOUND);
    }
  }

  /** Producto con su subcategoría; 404 si no existe. */
  private async findEntity(id: number): Promise<Product> {
    // Fuera del rango de la columna no hay producto, y Postgres respondería
    // con un error de rango en lugar de no encontrarlo.
    const product =
      id >= 1 && id <= MAX_ID
        ? await this.productsRepository.findOne({
            where: { id },
            relations: { subCategory: true },
          })
        : null;
    if (!product) {
      throw new NotFoundException(PRODUCT_NOT_FOUND);
    }
    return product;
  }

  /**
   * La categoría y la subcategoría deben existir, y la subcategoría debe
   * pertenecer a la categoría (400 con todos los motivos).
   */
  private async resolveSubCategory({
    categoryCode,
    subCategoryCode,
  }: ProductInputDto): Promise<SubCategory> {
    const [category, subCategory] = await Promise.all([
      this.categoriesService.findCategory(categoryCode),
      this.categoriesService.findSubCategory(subCategoryCode),
    ]);

    const reasons: string[] = [];
    if (!category) {
      reasons.push(`La categoría ${categoryCode} no existe`);
    }
    if (!subCategory) {
      reasons.push(`La subcategoría ${subCategoryCode} no existe`);
    } else if (category && subCategory.categoryCode !== category.code) {
      reasons.push(
        `La subcategoría ${subCategoryCode} no pertenece a la categoría ${categoryCode}`,
      );
    }

    if (reasons.length > 0 || !subCategory) {
      throw new BadRequestException(reasons);
    }
    return subCategory;
  }

  /** 409 si otro producto ya usa el UPC. */
  private async ensureUpcAvailable(
    upcCode: string,
    exceptId?: number,
  ): Promise<void> {
    const existing = await this.productsRepository.findOne({
      where: { upcCode },
      select: { id: true },
    });
    if (existing && existing.id !== exceptId) {
      throw new ConflictException(UPC_ALREADY_EXISTS);
    }
  }

  /**
   * Guarda y responde. Si otra petición tomó el UPC entre la comprobación y
   * el guardado, la restricción única de la base lo impide: también 409.
   */
  private async saveAndRespond(
    product: Product,
    subCategory: SubCategory,
  ): Promise<ProductResponseDto> {
    try {
      const saved = await this.productsRepository.save(product);
      return toProductResponse(Object.assign(saved, { subCategory }));
    } catch (error) {
      if (isUpcUniqueViolation(error)) {
        throw new ConflictException(UPC_ALREADY_EXISTS);
      }
      throw error;
    }
  }
}
