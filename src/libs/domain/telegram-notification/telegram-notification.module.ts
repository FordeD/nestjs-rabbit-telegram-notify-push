import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/libs/repository/repository.module';
import { TelegramNotificationService } from './telegram-notification.service';

@Module({
  imports: [RepositoryModule],
  providers: [TelegramNotificationService],
  exports: [TelegramNotificationService],
})
export class TelegramNotificationModule {}
