/**
 * CONCEPT: CQRS Query
 *
 * Queries represent a request for data (read operation).
 * They are dispatched via QueryBus and handled by QueryHandlers.
 *
 * CQRS separates reads (queries) from writes (commands).
 * This allows independent optimization and scaling of each.
 */
export class GetDashboardQuery {
  constructor(public readonly userId: string) {}
}
