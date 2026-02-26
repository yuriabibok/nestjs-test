/**
 * CONCEPT: TypeORM Entity with class-transformer serialization
 *
 * Entities map to database tables. Decorators define columns, relations, and constraints.
 *
 * Key TypeORM decorators:
 * - @Entity(): marks a class as a database entity
 * - @Column(): defines a column with type, nullable, unique, default, etc.
 * - @OneToMany / @ManyToOne / @ManyToMany: define relations
 * - @BeforeInsert / @BeforeUpdate: lifecycle hooks (entity subscribers)
 *
 * Key class-transformer decorators:
 * - @Exclude(): removes property from serialization (e.g., password)
 * - @Expose(): includes property (when using excludeExtraneousValues)
 * - @Transform(): custom transformation logic
 *
 * The ClassSerializerInterceptor applies these automatically.
 */
import { Entity, Column, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '@common/entities/base.entity';
import { UserRole } from '@common/types/discriminated-unions';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email!: string;

  @Column()
  @Exclude() // Never expose password in API responses
  password!: string;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.MEMBER,
  })
  role!: UserRole;

  @Column({ default: true })
  isActive!: boolean;

  // Relation: A user can own many projects (defined in project entity)
  // We use a string reference to avoid circular import issues
  @OneToMany('Project', 'owner')
  ownedProjects!: unknown[];

  // Relation: A user can be assigned many tasks
  @OneToMany('Task', 'assignee')
  assignedTasks!: unknown[];

  // Virtual property (not stored in DB)
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
