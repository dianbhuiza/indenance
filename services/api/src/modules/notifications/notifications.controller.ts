import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import type {
  NotificationResponse,
  ServiceResponse,
} from '@indenance/contracts';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { MarkNotificationReadDto } from './dto/mark-notification-read.dto';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
    @Query('unread') unread?: string,
  ): Promise<ServiceResponse<NotificationResponse[]>> {
    return this.notificationsService.findAll(
      request.user.userId,
      request.user.tenantId,
      unread === 'true' || unread === '1',
    );
  }

  @Patch(':id')
  markRead(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MarkNotificationReadDto,
  ): Promise<ServiceResponse<NotificationResponse>> {
    return this.notificationsService.markRead(
      request.user.userId,
      request.user.tenantId,
      id,
      dto,
    );
  }

  @Post('read-all')
  markAllRead(
    @Request() request: AuthenticatedRequest,
  ): Promise<{ count: number }> {
    return this.notificationsService.markAllRead(
      request.user.userId,
      request.user.tenantId,
    );
  }
}
