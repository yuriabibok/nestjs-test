/**
 * CONCEPT: CQRS Saga
 *
 * Sagas are long-running workflows that react to event streams.
 * They use RxJS operators to orchestrate complex sequences.
 *
 * Key concepts:
 * - @Saga() decorator marks a method as a saga
 * - Receives Observable<IEvent> (all events in the system)
 * - Returns Observable<ICommand> (commands to dispatch)
 * - Can filter, debounce, buffer, and compose event reactions
 *
 * Use cases:
 * - Send a congratulatory email when 10 tasks are completed
 * - Escalate overdue tasks after a timeout
 * - Chain multiple domain operations
 */
import { Injectable } from '@nestjs/common';
import { ICommand, IEvent, Saga, ofType } from '@nestjs/cqrs';
import { Observable } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { TaskCompletedEvent } from '../events/task-completed.event';

@Injectable()
export class AnalyticsSaga {
  /**
   * React to TaskCompletedEvent by logging (in production, dispatch a command).
   */
  @Saga()
  taskCompleted = (events$: Observable<IEvent>): Observable<ICommand> => {
    return events$.pipe(
      ofType(TaskCompletedEvent),
      filter((event: TaskCompletedEvent) => !!event.completedById),
      map((event: TaskCompletedEvent) => {
        // In a real app, return a command:
        // return new SendCongratulationsCommand(event.completedById);
        console.log(
          `[Saga] Task ${event.taskId} completed - could trigger follow-up actions`,
        );
        return undefined as unknown as ICommand;
      }),
      filter((cmd): cmd is ICommand => cmd !== undefined),
    );
  };
}
