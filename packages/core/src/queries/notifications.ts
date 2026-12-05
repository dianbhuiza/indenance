import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { useIsAuthenticated } from '../auth/session';
import type { AppNotification } from '../types';
import { queryKeys } from './keys';
import type { QueryToggle } from './options';

async function fetchNotifications(): Promise<AppNotification[]> {
  const { data } = await api.get<AppNotification[]>('/notifications');
  return data;
}

async function markRead(args: {
  id: string;
  read: boolean;
}): Promise<AppNotification> {
  const { data } = await api.patch<AppNotification>(
    `/notifications/${args.id}`,
    { read: args.read },
  );
  return data;
}

async function markAllRead(): Promise<{ count: number }> {
  const { data } = await api.post<{ count: number }>(
    '/notifications/read-all',
  );
  return data;
}

export function useNotificationsQuery(toggle?: QueryToggle) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: fetchNotifications,
    enabled: isAuthenticated && (toggle?.enabled ?? true),
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications,
      });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications,
      });
    },
  });
}
