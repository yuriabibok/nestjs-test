/**
 * CONCEPT: Service orchestrating multiple delivery channels
 *
 * This service:
 * 1. Sends real-time notifications via WebSocket gateway
 * 2. Enqueues email notifications to a Bull queue for async processing
 *
 * Demonstrates:
 * - @InjectQueue(): injects a Bull queue for adding jobs
 * - Coordinating between gateway (real-time) and queue (async)
 */
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationDto } from './dto/notification.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly gateway: NotificationsGateway,
    @InjectQueue('notifications')
    private readonly notificationQueue: Queue,
  ) {}

  /**
   * Send a notification to a user via WebSocket and optionally queue an email.
   */
  async notify(notification: NotificationDto): Promise<void> {
    // Real-time: send via WebSocket
    this.gateway.sendToUser(notification.recipientId, notification);
    this.logger.log(
      `Sent WS notification to user ${notification.recipientId}: ${notification.type}`,
    );

    // Async: queue email notification
    await this.notificationQueue.add('send-email', {
      to: notification.recipientId,
      type: notification.type,
      message: notification.message,
    }, {
      attempts: 3,             // Retry up to 3 times
      backoff: {
        type: 'exponential',   // Exponential backoff between retries
        delay: 1000,           // Start with 1 second
      },
      removeOnComplete: true,  // Clean up completed jobs
    });
  }

  /**
   * Broadcast a notification to all project members.
   */
  notifyProject(projectId: string, notification: NotificationDto): void {
    this.gateway.sendToProject(projectId, notification);
  }
}
