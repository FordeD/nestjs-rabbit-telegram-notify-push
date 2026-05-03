import { Module } from '@nestjs/common';
import { NotificationEventRepository } from './notification-event.repository';
import { PrismaService } from './prisma.service';
import { TelegramSubscriberRepository } from './telegram-subscriber.repository';

@Module({
  providers: [PrismaService, NotificationEventRepository, TelegramSubscriberRepository],
  exports: [NotificationEventRepository, TelegramSubscriberRepository],
})
export class RepositoryModule {}
