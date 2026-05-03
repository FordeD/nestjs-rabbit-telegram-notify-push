import { plainToInstance } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min, validateSync } from 'class-validator';

export class AppConfig {
  @IsInt()
  @Min(1)
  apiPort: number;

  @IsString()
  @IsNotEmpty()
  databaseUrl: string;

  @IsString()
  @IsNotEmpty()
  telegramBotToken: string;
}

let cachedConfig: AppConfig | null = null;

export function getAppConfig(): AppConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const config = plainToInstance(AppConfig, {
    apiPort: Number(process.env.API_PORT ?? 3000),
    databaseUrl: process.env.DATABASE_URL,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  });

  const errors = validateSync(config, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`Invalid environment config: ${errors.toString()}`);
  }

  cachedConfig = config;
  return cachedConfig;
}
