/**
 * CONCEPT: CQRS Event Handler
 *
 * @EventsHandler(EventClass) binds this handler to TaskCompletedEvent.
 * When EventBus.publish(new TaskCompletedEvent(...)) is called,
 * this handler's handle() method is invoked.
 *
 * Multiple handlers can listen to the same event (fan-out pattern).
 * Handlers are fire-and-forget - they don't return values.
 *
 * Use cases: update read models, send notifications, log analytics.
 */
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { TaskCompletedEvent } from './task-completed.event';

@EventsHandler(TaskCompletedEvent)
export class TaskCompletedHandler implements IEventHandler<TaskCompletedEvent> {
  private readonly logger = new Logger(TaskCompletedHandler.name);

  handle(event: TaskCompletedEvent): void {
    this.logger.log(
      `Task ${event.taskId} completed by ${event.completedById} at ${event.completedAt.toISOString()}`,
    );

    // In production: update analytics read model, increment counters, etc.
    // await this.analyticsRepository.incrementCompletedTasks(event.completedById);
  }
}
