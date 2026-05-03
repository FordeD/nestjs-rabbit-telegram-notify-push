import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationConsumerService } from 'src/libs/domain/notification-consumer/notification-consumer.service';
import { NotificationQueueMessage } from 'src/libs/domain/notification-consumer/notification-consumer.types';
import { NOTIFICATION_EVENT_PATTERN } from 'src/libs/rabbitmq/rabbitmq.constants';

@ApiTags('rabbitmq notifications')
@Controller()
export class RabbitHandlerController {
  private readonly logger = new Logger(RabbitHandlerController.name);

  constructor(private readonly consumer: NotificationConsumerService) {}

  @EventPattern(NOTIFICATION_EVENT_PATTERN)
  @ApiOperation({
    summary: 'Handle notification event from RabbitMQ'
  })
  async handle(@Payload() message: NotificationQueueMessage, @Ctx() context: RmqContext): Promise<void> {
    const channel = context.getChannelRef();
    const originalMessage = context.getMessage();
    const result = await this.consumer.handle(message);

    if (result.ack) {
      channel.ack(originalMessage);
      return;
    }

    this.logger.warn(`Requeue event ${message.eventId}`);
    channel.nack(originalMessage, false, result.requeue);
  }
}
