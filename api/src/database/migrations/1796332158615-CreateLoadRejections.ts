import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLoadRejections1796332158615 implements MigrationInterface {
  name = 'CreateLoadRejections1796332158615';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."load_rejection_status" AS ENUM('rejected', 'duplicate')`,
    );
    await queryRunner.query(
      `CREATE TABLE "load_rejections" ("id" SERIAL NOT NULL, "line_number" integer NOT NULL, "source_id" character varying(50), "raw_line" text NOT NULL, "status" "public"."load_rejection_status" NOT NULL, "reason" character varying(255) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "pk_load_rejections" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_load_rejections_line" ON "load_rejections"  ("line_number", "raw_line") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."uq_load_rejections_line"`);
    await queryRunner.query(`DROP TABLE "load_rejections"`);
    await queryRunner.query(`DROP TYPE "public"."load_rejection_status"`);
  }
}
