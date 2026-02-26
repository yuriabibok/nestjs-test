/**
 * CONCEPT: Task Scheduling with @nestjs/schedule
 *
 * Demonstrates three scheduling patterns:
 * - @Cron(): cron expression for recurring jobs
 * - @Interval(): run every N milliseconds
 * - Dynamic cron jobs via SchedulerRegistry
 *
 * CronExpression provides human-readable constants:
 * - CronExpression.EVERY_MINUTE
 * - CronExpression.EVERY_HOUR
 * - CronExpression.EVERY_DAY_AT_MIDNIGHT
 *
 * SchedulerRegistry allows dynamic management:
 * - addCronJob() / deleteCronJob()
 * - getCronJob() to start/stop
 *
 * Note: For production workloads requiring persistence,
 * use Bull queues with delayed/repeated jobs instead.
 */
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression, Interval, SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(private readonly schedulerRegistry: SchedulerRegistry) {}

  /**
   * @Cron with expression: runs every day at midnight.
   * Use for periodic cleanup, reports, data aggregation.
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, {
    name: 'cleanupExpiredTokens',
  })
  handleDailyCleanup(): void {
    this.logger.log('Running daily cleanup: expired tokens, old notifications...');
    // In production: delete expired refresh tokens, old notifications, etc.
  }

  /**
   * @Interval: runs every 30 seconds.
   * Use for heartbeats, metrics collection, polling.
   */
  @Interval('healthMetrics', 30000)
  handleMetricsCollection(): void {
    const memUsage = process.memoryUsage();
    this.logger.debug(
      `Memory: RSS=${Math.round(memUsage.rss / 1024 / 1024)}MB, ` +
      `Heap=${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
    );
  }

  /**
   * Dynamically create a cron job at runtime.
   * Useful for user-defined schedules (e.g., scheduled reports).
   */
  addDynamicCronJob(name: string, cronExpression: string, callback: () => void): void {
    const job = new CronJob(cronExpression, () => {
      this.logger.log(`Dynamic cron job "${name}" triggered`);
      callback();
    });

    this.schedulerRegistry.addCronJob(name, job);
    job.start();
    this.logger.log(`Dynamic cron job "${name}" added: ${cronExpression}`);
  }

  removeDynamicCronJob(name: string): void {
    this.schedulerRegistry.deleteCronJob(name);
    this.logger.log(`Dynamic cron job "${name}" removed`);
  }
}
