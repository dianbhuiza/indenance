import type { IsoDate, NotificationType } from './common';

export interface NotificationResponse {
  id: string;
  userId: string;
  tenantId: string;
  type: NotificationType;
  title: string;
  body: string;
  creditId: string | null;
  creditInstallmentId: string | null;
  dueAt: IsoDate | null;
  readAt: IsoDate | null;
  createdAt: IsoDate;
}

export interface MarkNotificationReadPayload {
  read: boolean;
}
