import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import axios from 'axios';
import { getAppConfig } from 'src/libs/config/app-config';
import { TelegramSubscriberRepository } from 'src/libs/repository/telegram-subscriber.repository';
import { TelegramBotUpdate, TelegramBotUpdatesResponse } from './telegram-bot.types';

@Injectable()
export class TelegramBotService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelegramBotService.name);
  private stopped = false;
  private offset = 0;

  constructor(private readonly subscribers: TelegramSubscriberRepository) {}

  onModuleInit(): void {
    void this.listen();
  }

  onModuleDestroy(): void {
    this.stopped = true;
  }

  private async listen(): Promise<void> {
    while (!this.stopped) {
      try {
        const updates = await this.getUpdates();
        await this.handleUpdates(updates);
      } catch (error) {
        this.logger.warn(`Telegram bot polling failed: ${this.getErrorMessage(error)}`);
        await this.delay(1000);
      }
    }
  }

  private async getUpdates(): Promise<TelegramBotUpdate[]> {
    const config = getAppConfig();
    const response = await axios.get<TelegramBotUpdatesResponse>(this.createTelegramUrl(config.telegramBotToken, 'getUpdates'), {
      params: {
        offset: this.offset,
        timeout: 25,
        allowed_updates: JSON.stringify(['message']),
      },
      timeout: 30000,
    });

    return response.data.result;
  }

  private async handleUpdates(updates: TelegramBotUpdate[]): Promise<void> {
    for (const update of updates) {
      this.offset = update.update_id + 1;
      await this.handleUpdate(update);
    }
  }

  private async handleUpdate(update: TelegramBotUpdate): Promise<void> {
    const message = update.message;

    if (!message?.text?.startsWith('/start')) {
      return;
    }

    await this.subscribers.upsertStarted({
      chatId: String(message.chat.id),
      username: message.from?.username ?? message.chat.username,
      firstName: message.from?.first_name ?? message.chat.first_name,
      lastName: message.from?.last_name ?? message.chat.last_name,
      isActive: true,
    });

    this.logger.log(`Telegram subscriber registered: ${message.chat.id}`);
  }

  private createTelegramUrl(token: string, method: string): string {
    return `https://api.telegram.org/bot${token}/${method}`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Unknown Telegram bot polling error';
  }
}
