import { Injectable, NotFoundException } from '@nestjs/common';
import type { Notification, Prisma } from '../../generated/prisma/client';
import { assertTenant } from '../shared/assert-tenant';
import { PrismaService } from '../prisma/prisma.service';
import { MarkNotificationReadDto } from './dto/mark-notification-read.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    userId: string,
    tenantId: string | null,
    unreadOnly = false,
  ): Promise<Notification[]> {
    assertTenant(tenantId);
    return this.prisma.notification.findMany({
      where: {
        userId,
        tenantId,
        ...(unreadOnly && { readAt: null }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markRead(
    userId: string,
    tenantId: string | null,
    id: string,
    dto: MarkNotificationReadDto,
  ): Promise<Notification> {
    assertTenant(tenantId);
    const data: Prisma.NotificationUpdateManyMutationInput = {
      readAt: dto.read ? new Date() : null,
    };
    const updated = await this.prisma.notification.updateMany({
      where: { id, userId, tenantId },
      data,
    });
    if (updated.count === 0)
      throw new NotFoundException(`Notification with id ${id} not found`);
    return this.prisma.notification.findUniqueOrThrow({ where: { id } });
  }

  async markAllRead(
    userId: string,
    tenantId: string | null,
  ): Promise<{ count: number }> {
    assertTenant(tenantId);
    const result = await this.prisma.notification.updateMany({
      where: { userId, tenantId, readAt: null },
      data: { readAt: new Date() },
    });
    return { count: result.count };
  }
}
