/**
 * CONCEPT: Class-based Middleware
 *
 * Middleware runs FIRST in the request lifecycle, before guards.
 * It has access to req, res, next - same as Express middleware.
 *
 * Key differences from guards/interceptors:
 * - No access to ExecutionContext (doesn't know about decorators/metadata)
 * - Only knows about the HTTP layer
 * - Can modify request/response objects
 * - Must call next() to pass control
 *
 * Class-based middleware implements NestMiddleware interface.
 * Registered in module's configure() method via MiddlewareConsumer.
 *
 * REQUEST LIFECYCLE: Middleware → Guards → Interceptors → Pipes → Handler
 */
import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, _res: Response, next: NextFunction): void {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') ?? 'unknown';

    this.logger.log(
      `${method} ${originalUrl} - ${ip} - ${userAgent}`,
    );

    next();
  }
}
