/**
 * CONCEPT: Advanced TypeScript Utility Types
 *
 * This file demonstrates custom utility types that go beyond built-in ones.
 * These patterns are common in real NestJS applications and TypeScript interviews.
 */

// ─── Built-in utility types recap ────────────────────────────────────
// Partial<T>    - makes all properties optional
// Required<T>   - makes all properties required
// Readonly<T>   - makes all properties readonly
// Pick<T, K>    - select specific properties
// Omit<T, K>    - exclude specific properties
// Record<K, V>  - create object type with keys K and values V
// Extract<T, U> - keep union members matching U
// Exclude<T, U> - remove union members matching U
// NonNullable<T>- remove null/undefined
// ReturnType<T> - extract function return type
// Parameters<T> - extract function parameters as tuple

// ─── Custom utility types ────────────────────────────────────────────

/**
 * DeepPartial<T> - recursively makes all nested properties optional.
 * CONCEPT: Conditional types + recursion
 * - `T extends object` checks if T is an object
 * - If yes, map over keys and apply DeepPartial recursively
 * - If no (primitive), return T as-is
 */
export type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

/**
 * DeepReadonly<T> - recursively makes all nested properties readonly.
 */
export type DeepReadonly<T> = T extends object
  ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;

/**
 * RequireAtLeastOne<T, Keys> - requires at least one of the specified keys.
 * CONCEPT: Mapped types + Union + Pick + Partial
 */
export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<
  T,
  Exclude<keyof T, Keys>
> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
  }[Keys];

/**
 * Nullable<T> - makes a type nullable (adds null).
 */
export type Nullable<T> = T | null;

/**
 * NonFunctionKeys<T> - extracts keys whose values are NOT functions.
 * CONCEPT: Conditional types for filtering
 */
export type NonFunctionKeys<T> = {
  [K in keyof T]: T[K] extends (...args: unknown[]) => unknown ? never : K;
}[keyof T];

/**
 * EntityFields<T> - picks only data fields from an entity (excludes methods).
 * Useful for DTOs that mirror entity shape without methods.
 */
export type EntityFields<T> = Pick<T, NonFunctionKeys<T>>;

/**
 * ValueOf<T> - extracts the union of all value types in T.
 * CONCEPT: Indexed access types
 */
export type ValueOf<T> = T[keyof T];

// ─── Example usage (compile-time only, no runtime cost) ──────────────

interface ExampleUser {
  id: string;
  name: string;
  email: string;
  age: number;
  address: {
    street: string;
    city: string;
    country: string;
  };
  greet(): string;
}

// DeepPartial makes even nested address fields optional
type PartialUser = DeepPartial<ExampleUser>;

// EntityFields removes the greet() method
type UserData = EntityFields<ExampleUser>;

// RequireAtLeastOne: at least name or email must be provided
type UserSearchCriteria = RequireAtLeastOne<
  Pick<ExampleUser, 'name' | 'email'>,
  'name' | 'email'
>;

// Suppress unused warnings - these are compile-time demonstrations
export type _PartialUser = PartialUser;
export type _UserData = UserData;
export type _UserSearchCriteria = UserSearchCriteria;
