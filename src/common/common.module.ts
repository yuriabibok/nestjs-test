/**
 * CONCEPT: @Global() Shared Module
 *
 * A @Global() module's exported providers are available everywhere
 * without needing to import the module in each feature module.
 *
 * Use sparingly - only for truly cross-cutting concerns.
 * Overusing @Global() makes dependency tracking harder.
 *
 * This module also demonstrates the MiddlewareConsumer for registering middleware.
 */
import { Global, Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { LoggerMiddleware } from './middleware/logger.middleware';

@Global()
@Module({
  providers: [],
  exports: [],
})
export class CommonModule implements NestModule {
  /**
   * CONCEPT: MiddlewareConsumer
   *
   * configure() is called by NestJS during module initialization.
   * The MiddlewareConsumer provides a fluent API:
   * - .apply(Middleware1, Middleware2): chain middleware
   * - .exclude({ path, method }): skip specific routes
   * - .forRoutes('*'): apply to all routes
   * - .forRoutes(SomeController): apply to specific controller
   */
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('*');
  }
}
