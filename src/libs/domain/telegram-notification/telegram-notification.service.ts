import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { getAppConfig } from 'src/libs/config/app-config';
import { TelegramSubscriberRepository } from 'src/libs/repository/telegram-subscriber.repository';

@Injectable()
export class TelegramNotificationService {
  private readonly logger = new Logger(TelegramNotificationService.name);

  constructor(private readonly subscribers: TelegramSubscriberRepository) {}

  async send(recipient: string, message: string): Promise<void> {
    const config = getAppConfig();
    const url = this.createTelegramUrl(config.telegramBotToken, 'sendMessage');

    await axios.post(url, {
      chat_id: recipient,
      text: message,
    });

    this.logger.log(`Telegram notification sent to ${recipient}`);
  }

  async sendBroadcast(message: string): Promise<void> {
    const recipients = await this.subscribers.findActiveChatIds();

    if (recipients.length === 0) {
      throw new NotFoundException('No Telegram recipients found for broadcast');
    }

    await Promise.all(recipients.map((recipient) => this.send(recipient, message)));
    this.logger.log(`Telegram broadcast sent to ${recipients.length} recipients`);
  }

  private createTelegramUrl(token: string, method: string): string {
    return `https://api.telegram.org/bot${token}/${method}`;
  }
}
