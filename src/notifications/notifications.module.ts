/**
 * CONCEPT: Module integrating WebSocket Gateway + Bull Queue
 *
 * BullModule.registerQueue(): registers a named queue backed by Redis.
 * The queue name 'notifications' must match @Processor('notifications')
 * and @InjectQueue('notifications').
 */
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsService } from './notifications.service';
import { NotificationsProcessor } from './notifications.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'notifications',
    }),
  ],
  providers: [NotificationsGateway, NotificationsService, NotificationsProcessor],
  exports: [NotificationsService],
})
export class NotificationsModule {}
