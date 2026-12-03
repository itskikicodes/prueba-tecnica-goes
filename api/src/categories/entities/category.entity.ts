import { Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { SubCategory } from './sub-category.entity';

@Entity({ name: 'categories' })
export class Category {
  @PrimaryColumn({
    type: 'varchar',
    length: 20,
    primaryKeyConstraintName: 'pk_categories',
  })
  code: string;

  @OneToMany(() => SubCategory, (subCategory) => subCategory.category)
  subCategories: SubCategory[];
}
