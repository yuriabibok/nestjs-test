/**
 * CONCEPT: Custom Exception Filter
 *
 * Exception filters catch exceptions thrown during request processing.
 * They provide a way to customize the error response format.
 *
 * Key concepts:
 * - ExceptionFilter interface: catch(exception, host) method
 * - ArgumentsHost: provides access to the underlying request/response
 *   via switchToHttp(), switchToRpc(), switchToWs()
 * - @Catch(HttpException): binds this filter to HttpException only
 * - HttpException.getResponse() can return string or object
 *
 * REQUEST LIFECYCLE: Exception filters run LAST (route → controller → global order).
 * They catch errors from handlers, pipes, guards, and interceptors.
 */
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost): void {
    // switchToHttp() gives us the HTTP-specific request/response
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // The response can be a string or an object (e.g., from ValidationPipe)
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as Record<string, unknown>);

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message:
        typeof message === 'string'
          ? message
          : (message['message'] ?? 'Unknown error'),
      ...(typeof message === 'object' && message['error']
        ? { error: message['error'] }
        : {}),
    };

    this.logger.error(
      `${request.method} ${request.url} ${status}`,
      JSON.stringify(errorResponse),
    );

    response.status(status).json(errorResponse);
  }
}
