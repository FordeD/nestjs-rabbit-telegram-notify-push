import { Module } from '@nestjs/common';
import { ConfigModule } from 'src/libs/config/config.module';
import { NotificationConsumerModule } from 'src/libs/domain/notification-consumer/notification-consumer.module';
import { TelegramBotModule } from 'src/libs/domain/telegram-bot/telegram-bot.module';
import { RabbitHandlerController } from './rabbit-handler.controller';

@Module({
  imports: [ConfigModule, NotificationConsumerModule, TelegramBotModule],
  controllers: [RabbitHandlerController],
})
export class QueueProcessorModule {}
