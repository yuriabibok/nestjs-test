/**
 * CONCEPT: TypeORM Relations
 *
 * Demonstrates various relation types:
 * - @ManyToOne: many projects belong to one owner (User)
 * - @OneToMany: one project has many tasks
 * - @ManyToMany + @JoinTable: many-to-many relationship (project ↔ members)
 *
 * @JoinColumn: specifies the owning side of the relation (FK column)
 * @JoinTable: creates the junction table for many-to-many
 *
 * Eager loading: { eager: true } auto-loads relation. Use sparingly.
 * Lazy loading: relation is a Promise, loaded on access.
 */
import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '@common/entities/base.entity';
import { User } from '@app/users/entities/user.entity';

@Entity('projects')
export class Project extends BaseEntity {
  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'owner_id' })
  ownerId!: string;

  // Many projects belong to one owner
  @ManyToOne(() => User, (user) => user.ownedProjects)
  @JoinColumn({ name: 'owner_id' })
  owner!: User;

  // One project has many tasks
  @OneToMany('Task', 'project')
  tasks!: unknown[];

  // Many-to-many: project has many members, user belongs to many projects
  @ManyToMany(() => User)
  @JoinTable({
    name: 'project_members', // junction table name
    joinColumn: { name: 'project_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
  })
  members!: User[];

  @Column({ default: true })
  isActive!: boolean;
}
