import { Injectable } from '@nestjs/common';
import { NotificationEvent, NotificationStatus, Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

@Injectable()
export class NotificationEventRepository {
  constructor(private readonly prisma: PrismaService) {}

  createPending(data: Prisma.NotificationEventCreateInput): Promise<NotificationEvent> {
    return this.prisma.notificationEvent.create({ data });
  }

  findById(id: string): Promise<NotificationEvent | null> {
    return this.prisma.notificationEvent.findUnique({ where: { id } });
  }

  markSent(id: string): Promise<NotificationEvent> {
    return this.prisma.notificationEvent.update({
      where: { id },
      data: {
        status: NotificationStatus.SENT,
        error: null,
        attempts: { increment: 1 },
        processedAt: new Date(),
      },
    });
  }

  markFailed(id: string, error: string): Promise<NotificationEvent> {
    return this.prisma.notificationEvent.update({
      where: { id },
      data: {
        status: NotificationStatus.FAILED,
        error,
        attempts: { increment: 1 },
        processedAt: new Date(),
      },
    });
  }
}
