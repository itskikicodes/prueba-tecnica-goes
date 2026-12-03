import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796328666828 implements MigrationInterface {
  name = 'InitialSchema1796328666828';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "products" ("id" SERIAL NOT NULL, "source_id" integer, "upc_code" bigint NOT NULL, "upc_description" character varying(255), "sub_category_code" character varying(20) NOT NULL, "date_added" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_date" TIMESTAMP WITH TIME ZONE NOT NULL, "added_by" character varying(100) NOT NULL, "modified_by" character varying(100) NOT NULL, CONSTRAINT "chk_products_upc_code_range" CHECK ("upc_code" BETWEEN 0 AND 999999999999), CONSTRAINT "pk_products" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_products_upc_code" ON "products"  ("upc_code") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_products_sub_category_code" ON "products"  ("sub_category_code") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sub_categories" ("code" character varying(20) NOT NULL, "category_code" character varying(20) NOT NULL, CONSTRAINT "pk_sub_categories" PRIMARY KEY ("code"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sub_categories_category_code" ON "sub_categories"  ("category_code") `,
    );
    await queryRunner.query(
      `CREATE TABLE "categories" ("code" character varying(20) NOT NULL, CONSTRAINT "pk_categories" PRIMARY KEY ("code"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."user_role" AS ENUM('admin', 'manager')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" SERIAL NOT NULL, "username" character varying(100) NOT NULL, "password" character varying(255) NOT NULL, "role" "public"."user_role" NOT NULL, CONSTRAINT "pk_users" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_users_username" ON "users"  ("username") `,
    );
    await queryRunner.query(
      `ALTER TABLE "products" ADD CONSTRAINT "fk_products_sub_category" FOREIGN KEY ("sub_category_code") REFERENCES "sub_categories"("code") ON DELETE RESTRICT ON UPDATE RESTRICT`,
    );
    await queryRunner.query(
      `ALTER TABLE "sub_categories" ADD CONSTRAINT "fk_sub_categories_category" FOREIGN KEY ("category_code") REFERENCES "categories"("code") ON DELETE RESTRICT ON UPDATE RESTRICT`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sub_categories" DROP CONSTRAINT "fk_sub_categories_category"`,
    );
    await queryRunner.query(
      `ALTER TABLE "products" DROP CONSTRAINT "fk_products_sub_category"`,
    );
    await queryRunner.query(`DROP INDEX "public"."uq_users_username"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."user_role"`);
    await queryRunner.query(`DROP TABLE "categories"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_sub_categories_category_code"`,
    );
    await queryRunner.query(`DROP TABLE "sub_categories"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_products_sub_category_code"`,
    );
    await queryRunner.query(`DROP INDEX "public"."uq_products_upc_code"`);
    await queryRunner.query(`DROP TABLE "products"`);
  }
}
