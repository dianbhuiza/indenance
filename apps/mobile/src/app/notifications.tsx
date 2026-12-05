import {
  formatDayMonth,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
  type AppNotification,
} from '@indenance/core';
import { router, type Href } from 'expo-router';
import { ArrowLeft, Bell, CheckCheck } from 'lucide-react-native';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { Card, EmptyState, Spinner } from '@/components/ui';
import { useAuthGuard } from '@/lib/guards';
import { fonts, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function NotificationRow({
  item,
  onPress,
}: {
  item: AppNotification;
  onPress: () => void;
}) {
  const theme = useTheme();
  const unread = !item.readAt;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
    >
      <Card
        style={[
          styles.card,
          unread && { borderColor: theme.primary[300] },
        ]}
      >
        <View style={styles.cardTop}>
          <View style={styles.cardTitleRow}>
            {unread && (
              <View
                style={[styles.dot, { backgroundColor: theme.primary[500] }]}
              />
            )}
            <Text
              style={[
                styles.title,
                {
                  color: theme.text,
                  fontFamily: unread ? fonts.semibold : fonts.medium,
                },
              ]}
            >
              {item.title}
            </Text>
          </View>
          <Text style={[styles.date, { color: theme.textMuted }]}>
            {formatDayMonth(item.createdAt)}
          </Text>
        </View>
        <Text style={[styles.body, { color: theme.textSecondary }]}>
          {item.body}
        </Text>
      </Card>
    </Pressable>
  );
}

export default function NotificationsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const ready = useAuthGuard();
  const { data: notifications = [], isLoading } = useNotificationsQuery();
  const markRead = useMarkNotificationReadMutation();
  const markAll = useMarkAllNotificationsReadMutation();

  const unreadCount = notifications.filter((item) => !item.readAt).length;

  if (!ready) {
    return <View style={[styles.screen, { backgroundColor: theme.bg }]} />;
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.sm,
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Pressable
          hitSlop={10}
          onPress={() => router.back()}
          accessibilityLabel="Volver"
        >
          <ArrowLeft size={20} color={theme.textSecondary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          Notificaciones
        </Text>
        <Pressable
          hitSlop={10}
          disabled={unreadCount === 0 || markAll.isPending}
          onPress={() =>
            markAll.mutate(undefined, {
              onError: () =>
                toast.error('No se pudieron marcar como leídas'),
            })
          }
          accessibilityLabel="Marcar todas como leídas"
          style={{ opacity: unreadCount === 0 ? 0.35 : 1 }}
        >
          <CheckCheck size={20} color={theme.primary[600]} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <Spinner />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Bell size={32} color={theme.textMuted} />}
            title="Sin notificaciones"
            description="Aquí verás los recordatorios de vencimiento de tus cuotas."
          />
        ) : (
          notifications.map((item) => (
            <NotificationRow
              key={item.id}
              item={item}
              onPress={() => {
                if (!item.readAt) {
                  markRead.mutate({ id: item.id, read: true });
                }
                if (item.creditId) {
                  router.push(`/credit/${item.creditId}` as Href);
                }
              }}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontFamily: fonts.semibold,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing['3xl'],
  },
  card: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
  },
  title: {
    flex: 1,
    fontSize: 14,
  },
  date: {
    fontSize: 11,
    fontFamily: fonts.regular,
  },
  body: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.regular,
  },
});
