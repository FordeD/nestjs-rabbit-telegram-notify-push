import { plainToInstance } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min, validateSync } from 'class-validator';

export class RabbitConfig {
  @IsString()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsNotEmpty()
  queue: string;

  @IsInt()
  @Min(1)
  retryAttempts: number;
}

let cachedConfig: RabbitConfig | null = null;

export function getRabbitConfig(): RabbitConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const config = plainToInstance(RabbitConfig, {
    url: process.env.RABBITMQ_URL,
    queue: process.env.RABBITMQ_QUEUE,
    retryAttempts: Number(process.env.RABBITMQ_RETRY_ATTEMPTS ?? 3),
  });

  const errors = validateSync(config, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`Invalid RabbitMQ environment config: ${errors.toString()}`);
  }

  cachedConfig = config;
  return cachedConfig;
}
