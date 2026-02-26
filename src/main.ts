/**
 * CONCEPT: Application Bootstrap
 *
 * main.ts is the entry point of the application.
 * NestFactory.create() creates the Nest application instance.
 *
 * This file demonstrates:
 * - Global pipes (ValidationPipe with options)
 * - Global exception filters (HttpExceptionFilter, AllExceptionsFilter)
 * - Global interceptors (TransformInterceptor)
 * - API versioning (URI-based)
 * - Swagger/OpenAPI documentation setup
 * - Security headers (Helmet)
 * - CORS configuration
 * - Graceful shutdown hooks
 * - Global middleware (correlationId)
 *
 * ORDER OF GLOBAL SETUP MATTERS:
 * Middleware → Guards → Interceptors → Pipes → Handler → Filters
 */
import { NestFactory } from '@nestjs/core';
import {
  ValidationPipe,
  VersioningType,
  Logger,
} from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { AllExceptionsFilter } from '@common/filters/all-exceptions.filter';
import { TransformInterceptor } from '@common/interceptors/transform.interceptor';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';
import { correlationIdMiddleware } from '@common/middleware/correlation-id.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // ─── Security ────────────────────────────────────────────────────
  app.use(helmet()); // Security headers (X-Frame-Options, HSTS, etc.)
  app.enableCors({
    origin: process.env['CORS_ORIGIN'] ?? '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // ─── Global Prefix ──────────────────────────────────────────────
  app.setGlobalPrefix('api');

  // ─── Versioning ─────────────────────────────────────────────────
  /**
   * URI versioning: /api/v1/users, /api/v2/users
   * Other options: VersioningType.HEADER, VersioningType.MEDIA_TYPE
   */
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // ─── Global Middleware ──────────────────────────────────────────
  app.use(correlationIdMiddleware);

  // ─── Global Pipes ───────────────────────────────────────────────
  /**
   * ValidationPipe options:
   * - whitelist: strips properties not in the DTO (prevents mass assignment)
   * - forbidNonWhitelisted: throws error for extra properties
   * - transform: auto-transforms payloads to DTO class instances
   * - transformOptions.enableImplicitConversion: converts types based on TS metadata
   */
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ─── Global Filters ─────────────────────────────────────────────
  // Note: Order matters! AllExceptionsFilter is the fallback; more specific filters first.
  app.useGlobalFilters(
    new AllExceptionsFilter(),
    new HttpExceptionFilter(),
  );

  // ─── Global Interceptors ────────────────────────────────────────
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  // ─── Swagger/OpenAPI ────────────────────────────────────────────
  /**
   * DocumentBuilder creates the OpenAPI specification.
   * SwaggerModule.setup() mounts the Swagger UI at the specified path.
   */
  const config = new DocumentBuilder()
    .setTitle('Task Management API')
    .setDescription(
      'Comprehensive NestJS project demonstrating all major concepts',
    )
    .setVersion('1.0')
    .addBearerAuth() // Adds JWT Bearer auth to Swagger UI
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User management')
    .addTag('Projects', 'Project management')
    .addTag('Tasks', 'Task management')
    .addTag('Analytics', 'Dashboard & analytics')
    .addTag('Health', 'Health checks')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // ─── Graceful Shutdown ──────────────────────────────────────────
  /**
   * enableShutdownHooks() listens for SIGTERM/SIGINT signals.
   * This triggers OnModuleDestroy and OnApplicationShutdown lifecycle hooks
   * in all modules, allowing graceful cleanup (close DB connections, etc.)
   */
  app.enableShutdownHooks();

  // ─── Start ──────────────────────────────────────────────────────
  const port = process.env['PORT'] ?? 3000;
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`Application running on http://localhost:${port}`);
  logger.log(`Swagger UI at http://localhost:${port}/api/docs`);
}

bootstrap();
