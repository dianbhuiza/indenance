import {
  formatAmount,
  formatDayMonth,
  useCreditsQuery,
  type Credit,
} from '@indenance/core';
import { router, type Href } from 'expo-router';
import { ArrowLeft, CreditCard, HandCoins, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NewCreditModal } from '@/components/modals';
import { Badge, Button, Card, EmptyState, Spinner } from '@/components/ui';
import { useAuthGuard } from '@/lib/guards';
import { fonts, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const statusVariant = {
  ACTIVE: 'info',
  COMPLETED: 'success',
  CANCELLED: 'danger',
} as const;

const statusLabel = {
  ACTIVE: 'Activo',
  COMPLETED: 'Completado',
  CANCELLED: 'Cancelado',
} as const;

function CreditRow({ credit }: { credit: Credit }) {
  const theme = useTheme();
  const paid = credit.installmentRecords.filter(
    (installment) => installment.status === 'PAID',
  ).length;
  const total = credit.installmentRecords.length;
  const pending = credit.installmentRecords.find(
    (installment) => installment.status === 'PENDING',
  );
  const progress = total > 0 ? (paid / total) * 100 : 0;
  const isCard = credit.type === 'CARD';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/credit/${credit.id}` as Href)}
      style={({ pressed }) => [
        styles.cardPress,
        { opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <View
              style={[
                styles.icon,
                { backgroundColor: theme.info[100] },
              ]}
            >
              {isCard ? (
                <CreditCard size={18} color={theme.info[600]} />
              ) : (
                <HandCoins size={18} color={theme.info[600]} />
              )}
            </View>
            <View style={styles.cardTitleText}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                {credit.name ?? (isCard ? 'Tarjeta de crédito' : 'Crédito')}
              </Text>
              <Text style={[styles.cardSubtitle, { color: theme.textMuted }]}>
                {credit.account.name}
              </Text>
            </View>
          </View>
          <Badge variant={statusVariant[credit.status]}>
            {statusLabel[credit.status]}
          </Badge>
        </View>

        <View style={styles.amounts}>
          <View style={styles.amountItem}>
            <Text style={[styles.amountLabel, { color: theme.textMuted }]}>
              Total
            </Text>
            <Text style={[styles.amountValue, { color: theme.text }]}>
              ${formatAmount(credit.totalRepayment)}
            </Text>
          </View>
          <View style={styles.amountItem}>
            <Text style={[styles.amountLabel, { color: theme.textMuted }]}>
              Cuota
            </Text>
            <Text style={[styles.amountValue, { color: theme.text }]}>
              ${formatAmount(credit.installmentAmount)}
            </Text>
          </View>
          <View style={styles.amountItem}>
            <Text style={[styles.amountLabel, { color: theme.textMuted }]}>
              Progreso
            </Text>
            <Text style={[styles.amountValue, { color: theme.text }]}>
              {paid}/{total}
            </Text>
          </View>
        </View>

        <View style={[styles.track, { backgroundColor: theme.surfaceRaised }]}>
          <View
            style={[
              styles.fill,
              { width: `${progress}%`, backgroundColor: theme.info[500] },
            ]}
          />
        </View>

        {pending && (
          <Text style={[styles.next, { color: theme.textSecondary }]}>
            Próxima cuota #{pending.number}: ${formatAmount(pending.amount)} el{' '}
            {formatDayMonth(pending.dueAt)}
          </Text>
        )}
      </Card>
    </Pressable>
  );
}

export default function CreditsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const ready = useAuthGuard();
  const { data: credits = [], isLoading } = useCreditsQuery();
  const [open, setOpen] = useState(false);

  const active = credits.filter((credit) => credit.status === 'ACTIVE');
  const activeDebt = active.reduce(
    (sum, credit) =>
      sum +
      credit.installmentRecords
        .filter((installment) => installment.status === 'PENDING')
        .reduce((total, installment) => total + installment.amount, 0),
    0,
  );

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
          Créditos
        </Text>
        <Pressable
          hitSlop={10}
          onPress={() => setOpen(true)}
          accessibilityLabel="Nuevo crédito"
        >
          <Plus size={22} color={theme.primary[600]} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.stats}>
          <Card style={styles.stat}>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
              Deuda pendiente
            </Text>
            <Text style={[styles.statValue, { color: theme.text }]}>
              ${formatAmount(activeDebt)}
            </Text>
          </Card>
          <Card style={styles.stat}>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
              Créditos activos
            </Text>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {active.length}
            </Text>
          </Card>
        </View>

        {isLoading ? (
          <Spinner />
        ) : credits.length === 0 ? (
          <EmptyState
            icon={<HandCoins size={32} color={theme.textMuted} />}
            title="Sin créditos todavía"
            description="Registra un crédito o una tarjeta para dar seguimiento a sus cuotas."
            action={
              <Button onPress={() => setOpen(true)}>Crear el primero</Button>
            }
          />
        ) : (
          credits.map((credit) => (
            <CreditRow key={credit.id} credit={credit} />
          ))
        )}
      </ScrollView>

      <NewCreditModal open={open} onClose={() => setOpen(false)} />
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
    fontSize: 18,
    fontFamily: fonts.semibold,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing['3xl'],
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stat: {
    flex: 1,
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  statValue: {
    fontSize: 22,
    fontFamily: fonts.display,
  },
  cardPress: {
    borderRadius: radius.xl,
  },
  card: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleText: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: fonts.semibold,
  },
  cardSubtitle: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  amounts: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  amountItem: {
    flex: 1,
    gap: 2,
  },
  amountLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
  amountValue: {
    fontSize: 15,
    fontFamily: fonts.semibold,
  },
  track: {
    height: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
  next: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: fonts.regular,
  },
});
