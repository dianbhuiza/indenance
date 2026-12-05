import { Bell, CheckCheck, CreditCard } from 'lucide-react';
import clsx from 'clsx';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '@indenance/core';
import { Popover } from '@/components/ui';

export function NotificationsBell() {
  const { data: notifications = [] } = useNotificationsQuery();
  const markRead = useMarkNotificationReadMutation();
  const markAll = useMarkAllNotificationsReadMutation();
  const unread = notifications.filter(
    (notification) => notification.readAt === null,
  );

  return (
    <Popover>
      <Popover.Trigger
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-raised hover:text-text"
        aria-label="Notificaciones"
      >
        <Bell className="h-5 w-5" />
        {unread.length > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-600 px-1 text-[10px] font-semibold text-white">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Popup className="w-80 p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <Popover.Title>Notificaciones</Popover.Title>
            {unread.length > 0 && (
              <button
                type="button"
                onClick={() => markAll.mutate()}
                disabled={markAll.isPending}
                className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Marcar todas
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-text-muted">
                Sin notificaciones por ahora.
              </p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() =>
                    markRead.mutate({
                      id: notification.id,
                      read: notification.readAt === null,
                    })
                  }
                  className={clsx(
                    'flex w-full gap-3 border-b border-border px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-surface-raised',
                    notification.readAt === null && 'bg-info-50/60 dark:bg-info-900/10',
                  )}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-info-100 dark:bg-info-900/30">
                    <CreditCard className="h-4 w-4 text-info-600" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-text">
                      {notification.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-text-secondary">
                      {notification.body}
                    </span>
                  </span>
                  {notification.readAt === null && (
                    <span className="ml-auto mt-1 h-2 w-2 shrink-0 rounded-full bg-info-500" />
                  )}
                </button>
              ))
            )}
          </div>
        </Popover.Popup>
      </Popover.Portal>
    </Popover>
  );
}
