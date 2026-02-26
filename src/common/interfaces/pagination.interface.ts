/**
 * CONCEPT: TypeScript Generics
 * - PaginatedResult<T> works with ANY entity type
 * - The generic parameter T is inferred from usage context
 * - This avoids duplicating pagination logic for each entity
 */
export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

/**
 * CONCEPT: Generic service interface
 * - Defines a contract that all CRUD services should follow
 * - Uses generics for entity type (T), create DTO (C), and update DTO (U)
 * - Partial<T> is a TypeScript utility type making all properties optional
 */
export interface ICrudService<T, C, U> {
  findAll(page: number, limit: number): Promise<PaginatedResult<T>>;
  findOne(id: string): Promise<T>;
  create(dto: C): Promise<T>;
  update(id: string, dto: U): Promise<T>;
  remove(id: string): Promise<void>;
}
