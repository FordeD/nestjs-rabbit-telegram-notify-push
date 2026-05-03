import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { NotificationController } from 'src/apps/api-service/notification.controller';
import { NotificationProducerService } from 'src/libs/domain/notification-producer/notification-producer.service';

describe('api-service', () => {
  let app: INestApplication;
  const producer = {
    create: jest.fn(),
  };

  beforeAll(async () => {
    process.env.API_PORT = '3000';
    process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/notifications?schema=public';
    process.env.RABBITMQ_URL = 'amqp://localhost:5672';
    process.env.RABBITMQ_QUEUE = 'notification-events';
    process.env.RABBITMQ_RETRY_ATTEMPTS = '3';
    process.env.TELEGRAM_BOT_TOKEN = 'test-token';

    const moduleRef = await Test.createTestingModule({
      controllers: [NotificationController],
      providers: [{ provide: NotificationProducerService, useValue: producer }],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    producer.create.mockReset();
  });

  it('publishes notification request', async () => {
    producer.create.mockResolvedValue({
      eventId: '13d6f414-699d-4a63-8800-f109c5c1df3c',
      status: 'PENDING',
    });

    await request(app.getHttpServer())
      .post('/notifications')
      .send({
        eventId: '13d6f414-699d-4a63-8800-f109c5c1df3c',
        message: 'Hello',
      })
      .expect(201)
      .expect({
        eventId: '13d6f414-699d-4a63-8800-f109c5c1df3c',
        status: 'PENDING',
      });

    expect(producer.create).toHaveBeenCalledWith({
      eventId: '13d6f414-699d-4a63-8800-f109c5c1df3c',
      message: 'Hello',
    });
  });

  it('rejects invalid payload', async () => {
    await request(app.getHttpServer())
      .post('/notifications')
      .send({
        message: '',
      })
      .expect(400);

    expect(producer.create).not.toHaveBeenCalled();
  });
});
