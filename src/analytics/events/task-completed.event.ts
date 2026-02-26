/**
 * CONCEPT: CQRS Event
 *
 * Events represent something that HAS happened (past tense).
 * They are published via EventBus and handled by EventHandlers.
 * Events enable loose coupling - the publisher doesn't know who listens.
 *
 * Naming convention: past tense (TaskCompletedEvent, UserCreatedEvent)
 */
export class TaskCompletedEvent {
  constructor(
    public readonly taskId: string,
    public readonly completedById: string,
    public readonly completedAt: Date,
  ) {}
}
