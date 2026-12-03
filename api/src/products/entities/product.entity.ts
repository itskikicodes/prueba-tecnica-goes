import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SubCategory } from '../../categories/entities/sub-category.entity';
import { upcCodeTransformer } from '../transformers/upc-code.transformer';

@Entity({ name: 'products' })
@Check('chk_products_upc_code_range', '"upc_code" BETWEEN 0 AND 999999999999')
export class Product {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'pk_products' })
  id: number;

  /** Id del registro en el CSV original. No es único: el CSV trae Ids repetidos. */
  @Column({ name: 'source_id', type: 'integer', nullable: true })
  sourceId: number | null;

  /** String de 12 dígitos en la aplicación; bigint en la base. */
  @Index('uq_products_upc_code', { unique: true })
  @Column({
    name: 'upc_code',
    type: 'bigint',
    transformer: upcCodeTransformer,
  })
  upcCode: string;

  @Column({
    name: 'upc_description',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  upcDescription: string | null;

  @Index('idx_products_sub_category_code')
  @Column({ name: 'sub_category_code', type: 'varchar', length: 20 })
  subCategoryCode: string;

  @ManyToOne(() => SubCategory, (subCategory) => subCategory.products, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'RESTRICT',
  })
  @JoinColumn({
    name: 'sub_category_code',
    foreignKeyConstraintName: 'fk_products_sub_category',
  })
  subCategory: SubCategory;

  @Column({ name: 'date_added', type: 'timestamptz' })
  dateAdded: Date;

  @Column({ name: 'updated_date', type: 'timestamptz' })
  updatedDate: Date;

  @Column({ name: 'added_by', type: 'varchar', length: 100 })
  addedBy: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 100 })
  modifiedBy: string;
}
