/**
 * CONCEPT: Functional Middleware
 *
 * Functional middleware is a plain function (not a class).
 * Use when you don't need dependency injection (no @Injectable needed).
 * Simpler and lighter than class-based middleware.
 *
 * This middleware adds a correlation ID to every request for tracing.
 * If the client sends X-Correlation-ID, it's reused; otherwise, a new UUID is generated.
 */
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export function correlationIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const correlationId =
    (req.headers['x-correlation-id'] as string) ?? uuidv4();

  // Attach to request for downstream use
  req.headers['x-correlation-id'] = correlationId;

  // Include in response headers for client tracing
  res.setHeader('X-Correlation-ID', correlationId);

  next();
}
