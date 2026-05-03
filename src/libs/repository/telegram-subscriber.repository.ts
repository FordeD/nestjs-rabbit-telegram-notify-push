import { Injectable } from '@nestjs/common';
import { Prisma, TelegramSubscriber } from '@prisma/client';
import { PrismaService } from './prisma.service';

@Injectable()
export class TelegramSubscriberRepository {
  constructor(private readonly prisma: PrismaService) {}

  upsertStarted(data: Prisma.TelegramSubscriberCreateInput): Promise<TelegramSubscriber> {
    return this.prisma.telegramSubscriber.upsert({
      where: {
        chatId: data.chatId,
      },
      create: data,
      update: {
        username: data.username,
        firstName: data.firstName,
        lastName: data.lastName,
        isActive: true,
      },
    });
  }

  async findActiveChatIds(): Promise<string[]> {
    const subscribers = await this.prisma.telegramSubscriber.findMany({
      where: {
        isActive: true,
      },
      select: {
        chatId: true,
      },
    });

    return subscribers.map((subscriber) => subscriber.chatId);
  }
}
