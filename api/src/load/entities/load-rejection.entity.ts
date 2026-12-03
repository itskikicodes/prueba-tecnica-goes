import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum LoadRejectionStatus {
  REJECTED = 'rejected',
  DUPLICATE = 'duplicate',
}

/**
 * Filas del CSV que no pudieron cargarse como producto. Se guardan tal como
 * venían para que ningún registro del archivo se pierda.
 */
@Entity({ name: 'load_rejections' })
@Index('uq_load_rejections_line', ['lineNumber', 'rawLine'], { unique: true })
export class LoadRejection {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'pk_load_rejections' })
  id: number;

  /** Línea física en el archivo (la cabecera es la línea 1). */
  @Column({ name: 'line_number', type: 'integer' })
  lineNumber: number;

  /** El `Id` tal como venía; texto porque puede no ser numérico. */
  @Column({ name: 'source_id', type: 'varchar', length: 50, nullable: true })
  sourceId: string | null;

  @Column({ name: 'raw_line', type: 'text' })
  rawLine: string;

  @Column({
    type: 'enum',
    enum: LoadRejectionStatus,
    enumName: 'load_rejection_status',
  })
  status: LoadRejectionStatus;

  @Column({ type: 'varchar', length: 255 })
  reason: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
