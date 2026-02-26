/**
 * CONCEPT: Template Literal Types
 *
 * TypeScript can construct string types from combinations of literal types.
 * This is powerful for strongly-typed event names, API routes, and CSS properties.
 */

// ─── Event name generation ───────────────────────────────────────────

type EntityName = 'task' | 'project' | 'user' | 'comment';
type Action = 'created' | 'updated' | 'deleted';

/**
 * Generates all possible event names: 'task.created' | 'task.updated' | ... | 'comment.deleted'
 * This is a union of 12 (4 entities x 3 actions) literal string types.
 */
export type EventName = `${EntityName}.${Action}`;

/**
 * Event handler type: maps each event name to a handler function.
 * CONCEPT: Mapped type over template literal type
 */
export type EventHandlers = {
  [E in EventName]: (payload: unknown) => void;
};

// ─── Strongly-typed API route builder ────────────────────────────────

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type ApiVersion = 'v1' | 'v2';
type Resource = 'users' | 'projects' | 'tasks';

/**
 * Generates typed route strings: 'GET /api/v1/users' | 'POST /api/v1/users' | ...
 */
export type ApiRoute = `${HttpMethod} /api/${ApiVersion}/${Resource}`;

// ─── Capitalize / Uncapitalize utilities ─────────────────────────────

/**
 * Generate handler method names from event names.
 * 'task.created' → 'onTaskCreated'
 *
 * CONCEPT: Intrinsic string manipulation types (Capitalize, Uppercase, etc.)
 */
type DotToCamel<S extends string> = S extends `${infer A}.${infer B}`
  ? `${A}${Capitalize<B>}`
  : S;

type HandlerName<E extends string> = `on${Capitalize<DotToCamel<E>>}`;

// 'task.created' → 'onTaskCreated'
export type TaskCreatedHandler = HandlerName<'task.created'>;

// 'user.deleted' → 'onUserDeleted'
export type UserDeletedHandler = HandlerName<'user.deleted'>;

// ─── Getter/Setter type generation ───────────────────────────────────

type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type Setters<T> = {
  [K in keyof T as `set${Capitalize<string & K>}`]: (value: T[K]) => void;
};

/**
 * Generate getters and setters for any type.
 * { name: string } → { getName: () => string; setName: (value: string) => void }
 */
export type WithAccessors<T> = Getters<T> & Setters<T>;

// Example: generates getName(), setName(), getAge(), setAge()
interface Person {
  name: string;
  age: number;
}
export type PersonAccessors = WithAccessors<Person>;
