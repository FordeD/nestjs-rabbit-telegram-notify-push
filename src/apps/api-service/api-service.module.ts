import { Module } from '@nestjs/common';
import { ConfigModule } from 'src/libs/config/config.module';
import { NotificationProducerModule } from 'src/libs/domain/notification-producer/notification-producer.module';
import { NotificationController } from './notification.controller';

@Module({
  imports: [ConfigModule, NotificationProducerModule],
  controllers: [NotificationController],
})
export class ApiServiceModule {}
