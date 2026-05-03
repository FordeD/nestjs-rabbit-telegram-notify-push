import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/libs/repository/repository.module';
import { TelegramNotificationModule } from '../telegram-notification/telegram-notification.module';
import { NotificationConsumerService } from './notification-consumer.service';

@Module({
  imports: [RepositoryModule, TelegramNotificationModule],
  providers: [NotificationConsumerService],
  exports: [NotificationConsumerService],
})
export class NotificationConsumerModule {}
