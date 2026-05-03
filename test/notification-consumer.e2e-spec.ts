import { Test } from '@nestjs/testing';
import { NotificationStatus } from '@prisma/client';
import { NotificationConsumerService } from 'src/libs/domain/notification-consumer/notification-consumer.service';
import { TelegramNotificationService } from 'src/libs/domain/telegram-notification/telegram-notification.service';
import { NotificationEventRepository } from 'src/libs/repository/notification-event.repository';

describe('notification-consumer domain', () => {
  const repository = {
    findById: jest.fn(),
    markSent: jest.fn(),
    markFailed: jest.fn(),
  };
  const telegram = {
    send: jest.fn(),
    sendBroadcast: jest.fn(),
  };

  beforeEach(() => {
    repository.findById.mockReset();
    repository.markSent.mockReset();
    repository.markFailed.mockReset();
    telegram.send.mockReset();
    telegram.sendBroadcast.mockReset();

    process.env.API_PORT = '3000';
    process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/notifications?schema=public';
    process.env.RABBITMQ_URL = 'amqp://localhost:5672';
    process.env.RABBITMQ_QUEUE = 'notification-events';
    process.env.RABBITMQ_RETRY_ATTEMPTS = '3';
    process.env.TELEGRAM_BOT_TOKEN = 'test-token';
  });

  it('broadcasts event without recipient', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        NotificationConsumerService,
        { provide: NotificationEventRepository, useValue: repository },
        { provide: TelegramNotificationService, useValue: telegram },
      ],
    }).compile();
    const service = moduleRef.get(NotificationConsumerService);

    repository.findById.mockResolvedValue({
      id: '13d6f414-699d-4a63-8800-f109c5c1df3c',
      recipient: null,
      message: 'Hello',
      status: NotificationStatus.PENDING,
      attempts: 0,
    });

    const result = await service.handle({
      eventId: '13d6f414-699d-4a63-8800-f109c5c1df3c',
      recipient: null,
      message: 'Hello',
    });

    expect(result).toEqual({ ack: true, requeue: false });
    expect(telegram.sendBroadcast).toHaveBeenCalledWith('Hello');
    expect(telegram.send).not.toHaveBeenCalled();
    expect(repository.markSent).toHaveBeenCalledWith('13d6f414-699d-4a63-8800-f109c5c1df3c');
  });
});
