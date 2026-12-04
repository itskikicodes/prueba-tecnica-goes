import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { Category } from './category.entity';

@Entity({ name: 'sub_categories' })
export class SubCategory {
  @PrimaryColumn({
    type: 'varchar',
    length: 20,
    primaryKeyConstraintName: 'pk_sub_categories',
  })
  code: string;

  @Index('idx_sub_categories_category_code')
  @Column({ name: 'category_code', type: 'varchar', length: 20 })
  categoryCode: string;

  @ManyToOne(() => Category, (category) => category.subCategories, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT',
  })
  @JoinColumn({
    name: 'category_code',
    foreignKeyConstraintName: 'fk_sub_categories_category',
  })
  category: Category;

  @OneToMany(() => Product, (product) => product.subCategory)
  products: Product[];
}
