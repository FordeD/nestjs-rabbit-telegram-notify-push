import { RmqOptions, Transport } from '@nestjs/microservices';
import { getRabbitConfig } from 'src/libs/config/rabbit-config';

export function createRabbitmqOptions(noAck: boolean): RmqOptions {
  const config = getRabbitConfig();

  return {
    transport: Transport.RMQ,
    options: {
      urls: [config.url],
      queue: config.queue,
      queueOptions: {
        durable: true,
      },
      noAck,
      persistent: true,
    },
  };
}
