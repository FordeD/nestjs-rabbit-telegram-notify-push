import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { createRabbitmqOptions } from './rabbitmq-options';
import { RabbitPublisherService } from './rabbit-publisher.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: RabbitPublisherService.clientToken,
        ...createRabbitmqOptions(true),
      },
    ]),
  ],
  providers: [RabbitPublisherService],
  exports: [RabbitPublisherService],
})
export class RabbitmqModule {}
