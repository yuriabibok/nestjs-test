/**
 * CONCEPT: Abstract base entity with TypeORM
 * - Abstract classes cannot be instantiated directly
 * - @PrimaryGeneratedColumn('uuid') generates UUID primary keys
 * - @CreateDateColumn / @UpdateDateColumn are auto-managed by TypeORM
 */
import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
