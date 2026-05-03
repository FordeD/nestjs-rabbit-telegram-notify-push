import { Test } from '@nestjs/testing';
import axios from 'axios';
import { TelegramBotService } from 'src/libs/domain/telegram-bot/telegram-bot.service';
import { TelegramSubscriberRepository } from 'src/libs/repository/telegram-subscriber.repository';

jest.mock('axios');

describe('telegram-bot domain', () => {
  const mockedAxios = axios as jest.Mocked<typeof axios>;
  const subscribers = {
    upsertStarted: jest.fn(),
  };

  beforeEach(() => {
    mockedAxios.get.mockReset();
    subscribers.upsertStarted.mockReset();

    process.env.API_PORT = '3000';
    process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/notifications?schema=public';
    process.env.RABBITMQ_URL = 'amqp://localhost:5672';
    process.env.RABBITMQ_QUEUE = 'notification-events';
    process.env.RABBITMQ_RETRY_ATTEMPTS = '3';
    process.env.TELEGRAM_BOT_TOKEN = 'test-token';
  });

  it('registers chat id from start command', async () => {
    mockedAxios.get
      .mockResolvedValueOnce({
        data: {
          result: [
            {
              update_id: 10,
              message: {
                message_id: 20,
                text: '/start',
                chat: {
                  id: 123456,
                  type: 'private',
                  username: 'chat_user',
                },
                from: {
                  id: 123456,
                  first_name: 'Test',
                  username: 'from_user',
                },
              },
            },
          ],
        },
      })
      .mockImplementationOnce(() => new Promise(() => undefined));

    const moduleRef = await Test.createTestingModule({
      providers: [
        TelegramBotService,
        { provide: TelegramSubscriberRepository, useValue: subscribers },
      ],
    }).compile();

    const service = moduleRef.get(TelegramBotService);
    service.onModuleInit();
    await waitForPollingCycle();
    service.onModuleDestroy();

    expect(subscribers.upsertStarted).toHaveBeenCalledWith({
      chatId: '123456',
      username: 'from_user',
      firstName: 'Test',
      lastName: undefined,
      isActive: true,
    });
  });

  function waitForPollingCycle(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }
});
