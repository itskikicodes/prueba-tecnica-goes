import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ProductResponseDto,
  toProductResponse,
} from './dto/product-response.dto';
import { Product } from './entities/product.entity';

export const PRODUCT_NOT_FOUND = 'El producto no existe';

/** Máximo de la columna `integer` de Postgres. */
const MAX_ID = 2_147_483_647;

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  /** Todos los productos, sin paginación, ordenados por id. */
  async findAll(): Promise<ProductResponseDto[]> {
    const products = await this.productsRepository.find({
      relations: { subCategory: true },
      order: { id: 'ASC' },
    });
    return products.map(toProductResponse);
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    return toProductResponse(await this.findEntity(id));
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
}
