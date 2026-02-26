/**
 * CONCEPT: Interceptor - Pre/Post Handler Logic
 *
 * Interceptors wrap the route handler execution with additional logic.
 * They use RxJS operators to transform the response stream.
 *
 * Key concepts:
 * - NestInterceptor interface: intercept(context, next) method
 * - CallHandler.handle(): returns Observable of the route handler result
 * - Pre-handler logic: runs BEFORE next.handle()
 * - Post-handler logic: runs inside RxJS operators on the Observable
 *
 * This interceptor logs request method, URL, and execution time.
 *
 * REQUEST LIFECYCLE: Interceptors run AFTER guards, BEFORE pipes (pre-handler).
 * After the handler, interceptors run BEFORE the response is sent (post-handler).
 */
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    // PRE-HANDLER: This runs before the route handler
    this.logger.log(`→ ${method} ${url}`);

    return next.handle().pipe(
      // POST-HANDLER: This runs after the route handler completes
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode;
        const elapsed = Date.now() - now;
        this.logger.log(`← ${method} ${url} ${statusCode} ${elapsed}ms`);
      }),
    );
  }
}
