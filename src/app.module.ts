/**
 * CONCEPT: Root (App) Module
 *
 * Every NestJS application has exactly one root module.
 * It ties together all feature modules into the application's dependency graph.
 *
 * Key concepts:
 * - imports: all feature modules, infrastructure modules
 * - ThrottlerModule.forRoot(): rate limiting configuration
 * - BullModule.forRootAsync(): Redis connection for all Bull queues
 * - APP_GUARD: global guard registration (Throttler)
 *
 * Global vs Module-level registration:
 * - APP_GUARD / APP_INTERCEPTOR / APP_FILTER / APP_PIPE: global, participates in DI
 * - app.useGlobalGuards(): global, but OUTSIDE DI context (can't inject dependencies)
 */
import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';

// Infrastructure modules
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { CommonModule } from './common/common.module';

// Feature modules
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { HealthModule } from './health/health.module';
import { SchedulerModule } from './scheduler/scheduler.module';

@Module({
  imports: [
    // Infrastructure
    AppConfigModule,
    DatabaseModule,
    CommonModule,

    // Rate limiting
    ThrottlerModule.forRootAsync({
      useFactory: (configService: ConfigService) => ([{
        ttl: configService.get<number>('THROTTLE_TTL', 60) * 1000,
        limit: configService.get<number>('THROTTLE_LIMIT', 10),
      }]),
      inject: [ConfigService],
    }),

    // Bull queues (Redis)
    BullModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('redis.host'),
          port: configService.get<number>('redis.port'),
        },
      }),
      inject: [ConfigService],
    }),

    // Features
    AuthModule,
    UsersModule,
    ProjectsModule,
    TasksModule,
    NotificationsModule,
    AnalyticsModule,
    HealthModule,
    SchedulerModule,
  ],
  providers: [
    // Register ThrottlerGuard globally (rate limits all endpoints)
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
