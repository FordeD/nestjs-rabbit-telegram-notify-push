import { Test } from '@nestjs/testing';
import { RabbitHandlerController } from 'src/apps/queue-processor/rabbit-handler.controller';
import { NotificationConsumerService } from 'src/libs/domain/notification-consumer/notification-consumer.service';

describe('queue-processor', () => {
  const consumer = {
    handle: jest.fn(),
  };

  const channel = {
    ack: jest.fn(),
    nack: jest.fn(),
  };

  const originalMessage = { content: Buffer.from('{}') };

  beforeEach(() => {
    consumer.handle.mockReset();
    channel.ack.mockReset();
    channel.nack.mockReset();
  });

  it('acks successfully handled message', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [RabbitHandlerController],
      providers: [{ provide: NotificationConsumerService, useValue: consumer }],
    }).compile();
    const controller = moduleRef.get(RabbitHandlerController);
    const context = createRmqContext();
    const message = {
      eventId: '13d6f414-699d-4a63-8800-f109c5c1df3c',
      recipient: 'test-chat',
      message: 'Hello',
    };
    consumer.handle.mockResolvedValue({ ack: true, requeue: false });

    await controller.handle(message, context);

    expect(consumer.handle).toHaveBeenCalledWith(message);
    expect(channel.ack).toHaveBeenCalledWith(originalMessage);
    expect(channel.nack).not.toHaveBeenCalled();
  });

  it('nacks message when retry is required', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [RabbitHandlerController],
      providers: [{ provide: NotificationConsumerService, useValue: consumer }],
    }).compile();
    const controller = moduleRef.get(RabbitHandlerController);
    const context = createRmqContext();
    const message = {
      eventId: '13d6f414-699d-4a63-8800-f109c5c1df3c',
      recipient: 'test-chat',
      message: 'Hello',
    };
    consumer.handle.mockResolvedValue({ ack: false, requeue: true });

    await controller.handle(message, context);

    expect(channel.nack).toHaveBeenCalledWith(originalMessage, false, true);
    expect(channel.ack).not.toHaveBeenCalled();
  });

  function createRmqContext() {
    return {
      getChannelRef: () => channel,
      getMessage: () => originalMessage,
    } as never;
  }
});
