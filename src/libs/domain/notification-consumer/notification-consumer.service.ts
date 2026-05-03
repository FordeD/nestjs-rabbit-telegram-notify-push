import { Injectable, Logger } from '@nestjs/common';
import { NotificationStatus } from '@prisma/client';
import { getRabbitConfig } from 'src/libs/config/rabbit-config';
import { NotificationEventRepository } from 'src/libs/repository/notification-event.repository';
import { TelegramNotificationService } from '../telegram-notification/telegram-notification.service';
import { NotificationQueueMessage, QueueHandlingResult } from './notification-consumer.types';

@Injectable()
export class NotificationConsumerService {
  private readonly logger = new Logger(NotificationConsumerService.name);

  constructor(
    private readonly repository: NotificationEventRepository,
    private readonly telegram: TelegramNotificationService,
  ) {}

  async handle(message: NotificationQueueMessage): Promise<QueueHandlingResult> {
    const event = await this.repository.findById(message.eventId);

    if (!event) {
      this.logger.warn(`Unknown event ${message.eventId}`);
      return { ack: true, requeue: false };
    }

    if (event.status === NotificationStatus.SENT) {
      this.logger.log(`Event ${event.id} already processed`);
      return { ack: true, requeue: false };
    }

    try {
      if (event.recipient) {
        await this.telegram.send(event.recipient, event.message);
      } else {
        await this.telegram.sendBroadcast(event.message);
      }

      await this.repository.markSent(event.id);
      this.logger.log(`Event ${event.id} processed`);
      return { ack: true, requeue: false };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown processing error';
      await this.repository.markFailed(event.id, errorMessage);

      const nextAttempt = event.attempts + 1;
      const shouldRetry = nextAttempt < getRabbitConfig().retryAttempts;
      this.logger.error(`Event ${event.id} failed on attempt ${nextAttempt}: ${errorMessage}`);

      return { ack: !shouldRetry, requeue: shouldRetry };
    }
  }
}
