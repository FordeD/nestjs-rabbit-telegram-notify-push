import { Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { getRabbitConfig } from 'src/libs/config/rabbit-config';
import { NOTIFICATION_EVENT_PATTERN } from './rabbitmq.constants';

@Injectable()
export class RabbitPublisherService {
  static readonly clientToken = 'RABBITMQ_NOTIFICATION_CLIENT';

  private readonly logger = new Logger(RabbitPublisherService.name);

  constructor(@Inject(RabbitPublisherService.clientToken) private readonly client: ClientProxy) {}

  async publishNotificationCreated(payload: unknown): Promise<void> {
    const config = getRabbitConfig();
    let lastError: unknown;

    for (let attempt = 1; attempt <= config.retryAttempts; attempt += 1) {
      try {
        await firstValueFrom(this.client.emit(NOTIFICATION_EVENT_PATTERN, payload));
        this.logger.log(`Published ${NOTIFICATION_EVENT_PATTERN}`);
        return;
      } catch (error) {
        lastError = error;
        this.logger.warn(`RabbitMQ publish attempt ${attempt} failed`);
        await this.delay(attempt * 250);
      }
    }

    throw new ServiceUnavailableException({
      message: 'RabbitMQ is unavailable',
      cause: this.getErrorMessage(lastError),
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Unknown publish error';
  }
}
