/**
 * CONCEPT: Bull Queue Processor
 *
 * Processors consume jobs from Bull queues. They run in the background
 * and can handle retries, backoff, and error reporting.
 *
 * Key decorators:
 * - @Processor('queue-name'): marks class as a queue processor
 * - @Process('job-name'): handles specific job types
 * - @OnQueueActive(): when a job starts processing
 * - @OnQueueCompleted(): when a job completes
 * - @OnQueueFailed(): when a job fails
 *
 * Bull queues require Redis as the backing store.
 * Jobs persist across application restarts (Redis durability).
 *
 * Use cases: email sending, image processing, PDF generation, data imports
 */
import { Processor, Process, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';

interface EmailJobData {
  to: string;
  type: string;
  message: string;
}

@Processor('notifications')
export class NotificationsProcessor {
  private readonly logger = new Logger(NotificationsProcessor.name);

  /**
   * @Process('send-email') handles jobs with name 'send-email'.
   * The Job object contains:
   * - data: the payload added when creating the job
   * - attemptsMade: current retry count
   * - id: unique job ID
   */
  @Process('send-email')
  async handleSendEmail(job: Job<EmailJobData>): Promise<void> {
    this.logger.log(
      `Processing email job ${job.id}: ${job.data.type} → ${job.data.to}`,
    );

    // Simulate email sending (replace with real email service in production)
    // e.g., await this.emailService.send({ to, subject, body })
    await new Promise((resolve) => setTimeout(resolve, 1000));

    this.logger.log(`Email sent for job ${job.id}`);
  }

  // ─── Queue Event Handlers ──────────────────────────────────────

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.debug(`Job ${job.id} started: ${job.name}`);
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.debug(`Job ${job.id} completed: ${job.name}`);
  }

  @OnQueueFailed()
  onFailed(job: Job, error: Error) {
    this.logger.error(
      `Job ${job.id} failed: ${job.name} - ${error.message}`,
      error.stack,
    );
  }
}
