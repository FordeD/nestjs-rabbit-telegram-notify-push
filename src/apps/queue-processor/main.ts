import { NestFactory } from '@nestjs/core';
import { createRabbitmqOptions } from 'src/libs/rabbitmq/rabbitmq-options';
import { QueueProcessorModule } from './queue-processor.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createMicroservice(QueueProcessorModule, createRabbitmqOptions(false));
  await app.listen();
}

void bootstrap();
