/**
 * CONCEPT: Timeout Interceptor with RxJS
 *
 * Uses RxJS `timeout` operator to throw a RequestTimeoutException
 * if the handler doesn't respond within a specified time.
 *
 * Demonstrates:
 * - RxJS operators in interceptors (timeout, catchError)
 * - Error transformation (TimeoutError → RequestTimeoutException)
 */
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  RequestTimeoutException,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly timeoutMs: number = 5000) {}

  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      timeout(this.timeoutMs),
      catchError((err) => {
        if (err instanceof TimeoutError) {
          return throwError(() => new RequestTimeoutException());
        }
        return throwError(() => err);
      }),
    );
  }
}
