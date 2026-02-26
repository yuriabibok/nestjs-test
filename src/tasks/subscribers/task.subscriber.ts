/**
 * CONCEPT: TypeORM Entity Subscriber
 *
 * Subscribers listen to entity events (insert, update, remove, etc.)
 * at the database level. They run within the same transaction.
 *
 * Use cases:
 * - Audit logging (who changed what)
 * - Side effects after DB operations (emit events, invalidate cache)
 * - Computed fields (update a denormalized field)
 *
 * Key methods:
 * - afterInsert(): after a new entity is saved
 * - afterUpdate(): after an entity is updated
 * - afterRemove(): after an entity is removed
 * - beforeInsert(): before saving (modify data)
 *
 * Note: In NestJS, register subscribers via TypeORM's DataSource.
 */
import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
} from 'typeorm';
import { Logger } from '@nestjs/common';
import { Task } from '../entities/task.entity';

@EventSubscriber()
export class TaskSubscriber implements EntitySubscriberInterface<Task> {
  private readonly logger = new Logger(TaskSubscriber.name);

  listenTo() {
    return Task;
  }

  afterInsert(event: InsertEvent<Task>): void {
    this.logger.log(`New task created: ${event.entity.title} (${event.entity.id})`);
  }

  afterUpdate(event: UpdateEvent<Task>): void {
    if (event.entity) {
      this.logger.log(
        `Task updated: ${(event.entity as Task).id}`,
      );
    }
  }
}
