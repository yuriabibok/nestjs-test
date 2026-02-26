/**
 * CONCEPT: Catch-All Exception Filter
 *
 * @Catch() with no arguments catches ALL exceptions, including
 * non-HTTP exceptions (e.g., TypeError, database errors).
 * This is the safety net for unhandled errors.
 *
 * In production, this prevents leaking internal error details to clients.
 */
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    // Determine status code: use HttpException status or default to 500
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // In production, don't expose internal error messages
    const message =
      exception instanceof HttpException
        ? exception.message
        : 'Internal server error';

    // Log the full error for debugging
    this.logger.error(
      `Unhandled exception: ${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
    });
  }
}
