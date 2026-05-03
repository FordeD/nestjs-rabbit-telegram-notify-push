import { Module } from '@nestjs/common';
import { RabbitmqModule } from 'src/libs/rabbitmq/rabbitmq.module';
import { RepositoryModule } from 'src/libs/repository/repository.module';
import { NotificationProducerService } from './notification-producer.service';

@Module({
  imports: [RabbitmqModule, RepositoryModule],
  providers: [NotificationProducerService],
  exports: [NotificationProducerService],
})
export class NotificationProducerModule {}
