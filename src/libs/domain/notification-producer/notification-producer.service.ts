import { ConflictException, Injectable } from '@nestjs/common';
import { NotificationStatus } from '@prisma/client';
import { randomUUID } from 'crypto';
import { RabbitPublisherService } from 'src/libs/rabbitmq/rabbit-publisher.service';
import { NotificationEventRepository } from 'src/libs/repository/notification-event.repository';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationResponseDto } from './dto/notification-response.dto';

@Injectable()
export class NotificationProducerService {
  constructor(
    private readonly repository: NotificationEventRepository,
    private readonly publisher: RabbitPublisherService,
  ) {}

  async create(dto: CreateNotificationDto): Promise<NotificationResponseDto> {
    const eventId = dto.eventId ?? randomUUID();
    const existing = await this.repository.findById(eventId);
    const recipient = this.resolveRecipient(dto.recipient);

    if (existing) {
      if (existing.message === dto.message && existing.recipient === recipient) {
        if (existing.status !== NotificationStatus.SENT) {
          await this.publisher.publishNotificationCreated({
            eventId: existing.id,
            recipient: existing.recipient,
            message: existing.message,
          });
        }

        return { eventId: existing.id, status: existing.status };
      }

      throw new ConflictException('Event id already exists with different payload');
    }

    const event = await this.repository.createPending({
      id: eventId,
      recipient,
      message: dto.message,
      status: NotificationStatus.PENDING,
    });

    await this.publisher.publishNotificationCreated({
      eventId: event.id,
      recipient: event.recipient,
      message: event.message,
    });

    return { eventId: event.id, status: event.status };
  }

  private resolveRecipient(recipient?: string): string | null {
    return recipient ?? null;
  }
}
