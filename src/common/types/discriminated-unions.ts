/**
 * CONCEPT: Discriminated Unions (Tagged Unions)
 *
 * A pattern where each member of a union has a common "discriminant" property
 * with a unique literal type. TypeScript can narrow the type based on this
 * property, enabling exhaustive checking in switch statements.
 */

// ─── Task Status as enum (used in entities) ──────────────────────────

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  DONE = 'DONE',
  CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  MEMBER = 'MEMBER',
}

// ─── Discriminated union for notification events ─────────────────────

interface TaskAssignedEvent {
  type: 'TASK_ASSIGNED'; // discriminant
  payload: {
    taskId: string;
    assigneeId: string;
    assignerId: string;
  };
}

interface TaskCompletedEvent {
  type: 'TASK_COMPLETED'; // discriminant
  payload: {
    taskId: string;
    completedById: string;
    completedAt: Date;
  };
}

interface CommentAddedEvent {
  type: 'COMMENT_ADDED'; // discriminant
  payload: {
    taskId: string;
    commentId: string;
    authorId: string;
    content: string;
  };
}

interface ProjectInviteEvent {
  type: 'PROJECT_INVITE'; // discriminant
  payload: {
    projectId: string;
    inviteeId: string;
    inviterId: string;
    role: UserRole;
  };
}

/**
 * Union of all notification events.
 * TypeScript narrows the payload type based on the `type` field.
 */
export type NotificationEvent =
  | TaskAssignedEvent
  | TaskCompletedEvent
  | CommentAddedEvent
  | ProjectInviteEvent;

/**
 * CONCEPT: Exhaustive switch with `never`
 *
 * The `assertNever` function ensures all union members are handled.
 * If a new event type is added but not handled, TypeScript gives a compile error.
 */
function assertNever(x: never): never {
  throw new Error(`Unhandled event type: ${JSON.stringify(x)}`);
}

export function getNotificationMessage(event: NotificationEvent): string {
  switch (event.type) {
    case 'TASK_ASSIGNED':
      // TypeScript knows payload has assigneeId, assignerId here
      return `Task ${event.payload.taskId} assigned to ${event.payload.assigneeId}`;
    case 'TASK_COMPLETED':
      // TypeScript knows payload has completedById, completedAt here
      return `Task ${event.payload.taskId} completed by ${event.payload.completedById}`;
    case 'COMMENT_ADDED':
      return `New comment on task ${event.payload.taskId}: "${event.payload.content}"`;
    case 'PROJECT_INVITE':
      return `Invited to project ${event.payload.projectId} as ${event.payload.role}`;
    default:
      // If we miss a case, TypeScript error: Argument of type '...' is not assignable to 'never'
      return assertNever(event);
  }
}

// ─── Valid status transitions (used by custom validator) ─────────────

export const VALID_STATUS_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  [TaskStatus.TODO]: [TaskStatus.IN_PROGRESS, TaskStatus.CANCELLED],
  [TaskStatus.IN_PROGRESS]: [TaskStatus.IN_REVIEW, TaskStatus.TODO, TaskStatus.CANCELLED],
  [TaskStatus.IN_REVIEW]: [TaskStatus.DONE, TaskStatus.IN_PROGRESS],
  [TaskStatus.DONE]: [], // terminal state
  [TaskStatus.CANCELLED]: [TaskStatus.TODO], // can reopen
};
