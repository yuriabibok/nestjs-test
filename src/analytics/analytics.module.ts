/**
 * CONCEPT: CQRS Module
 *
 * CqrsModule provides CommandBus, QueryBus, and EventBus.
 * Handlers must be registered in the providers array.
 * Sagas are also providers.
 */
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { GetDashboardHandler } from './queries/get-dashboard.handler';
import { TaskCompletedHandler } from './events/task-completed.handler';
import { AnalyticsSaga } from './sagas/analytics.saga';
import { Task } from '@app/tasks/entities/task.entity';

const QueryHandlers = [GetDashboardHandler];
const EventHandlers = [TaskCompletedHandler];
const Sagas = [AnalyticsSaga];

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([Task])],
  controllers: [AnalyticsController],
  providers: [...QueryHandlers, ...EventHandlers, ...Sagas],
})
export class AnalyticsModule {}
