import {
  formatAmount,
  formatDayMonth,
  getApiErrorMessage,
  useCreditQuery,
  useDeleteCreditMutation,
  usePayCreditInstallmentMutation,
  type CreditInstallment,
} from '@indenance/core';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CreditCard, HandCoins, Trash2 } from 'lucide-react-native';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { Badge, Button, Card, Spinner } from '@/components/ui';
import { useAuthGuard } from '@/lib/guards';
import { fonts, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const installmentVariant = {
  PENDING: 'warning',
  PAID: 'success',
} as const;

const installmentLabel = {
  PENDING: 'Pendiente',
  PAID: 'Pagada',
} as const;

function InstallmentRow({
  installment,
  onPay,
  paying,
}: {
  installment: CreditInstallment;
  onPay: () => void;
  paying: boolean;
}) {
  const theme = useTheme();
  const payable = installment.status === 'PENDING';

  return (
    <View style={[styles.installment, { borderColor: theme.border }]}>
      <View style={styles.installmentLeft}>
        <Text style={[styles.installmentNumber, { color: theme.textMuted }]}>
          Cuota {installment.number}
        </Text>
        <Text style={[styles.installmentAmount, { color: theme.text }]}>
          ${formatAmount(installment.amount)}
        </Text>
        <Text style={[styles.installmentDate, { color: theme.textSecondary }]}>
          Vence {formatDayMonth(installment.dueAt)}
        </Text>
      </View>
      <View style={styles.installmentRight}>
        <Badge variant={installmentVariant[installment.status]}>
          {installmentLabel[installment.status]}
        </Badge>
        {payable && (
          <Button size="sm" loading={paying} onPress={onPay}>
            Pagar
          </Button>
        )}
      </View>
    </View>
  );
}

export default function CreditDetailScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const ready = useAuthGuard();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: credit, isLoading } = useCreditQuery(id ?? null);
  const payInstallment = usePayCreditInstallmentMutation();
  const deleteCredit = useDeleteCreditMutation();

  const confirmDelete = () => {
    Alert.alert(
      'Eliminar crédito',
      'Se eliminarán el crédito y sus cuotas pendientes. Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            if (!id) return;
            deleteCredit.mutate(id, {
              onSuccess: () => {
                toast.success('Crédito eliminado');
                router.back();
              },
              onError: (err) =>
                toast.error(getApiErrorMessage(err, 'No se pudo eliminar')),
            });
          },
        },
      ],
    );
  };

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
          {credit?.name ?? 'Crédito'}
        </Text>
        <Pressable
          hitSlop={10}
          disabled={!credit || deleteCredit.isPending}
          onPress={confirmDelete}
          accessibilityLabel="Eliminar crédito"
        >
          <Trash2 size={19} color={theme.danger[600]} />
        </Pressable>
      </View>

      {isLoading || !credit ? (
        <Spinner />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Card style={styles.hero}>
            <View style={styles.heroTop}>
              <View
                style={[styles.heroIcon, { backgroundColor: theme.info[100] }]}
              >
                {credit.type === 'CARD' ? (
                  <CreditCard size={20} color={theme.info[600]} />
                ) : (
                  <HandCoins size={20} color={theme.info[600]} />
                )}
              </View>
              <View style={styles.heroText}>
                <Text style={[styles.heroSubtitle, { color: theme.textMuted }]}>
                  {credit.type === 'CARD'
                    ? 'Tarjeta de crédito'
                    : 'Crédito personal'}
                </Text>
                <Text style={[styles.heroAmount, { color: theme.text }]}>
                  ${formatAmount(credit.totalRepayment)}
                </Text>
              </View>
            </View>
            <View style={styles.heroMeta}>
              <Meta
                label="Capital"
                value={`$${formatAmount(credit.principal)}`}
              />
              <Meta
                label="Interés"
                value={`$${formatAmount(credit.interestAmount)}`}
              />
              <Meta
                label="Cuota"
                value={`$${formatAmount(credit.installmentAmount)}`}
              />
            </View>
            <Text style={[styles.heroFooter, { color: theme.textSecondary }]}>
              {credit.account.name}
              {credit.paymentAccount
                ? ` · paga desde ${credit.paymentAccount.name}`
                : ''}
            </Text>
          </Card>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Cuotas
          </Text>

          <View style={styles.list}>
            {credit.installmentRecords.map((installment) => (
              <InstallmentRow
                key={installment.id}
                installment={installment}
                paying={
                  payInstallment.isPending &&
                  payInstallment.variables?.installmentId === installment.id
                }
                onPay={() => {
                  payInstallment.mutate(
                    { creditId: credit.id, installmentId: installment.id },
                    {
                      onSuccess: () => toast.success('Cuota pagada'),
                      onError: (err) =>
                        toast.error(
                          getApiErrorMessage(err, 'No se pudo pagar la cuota'),
                        ),
                    },
                  );
                }}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.meta}>
      <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
        {label}
      </Text>
      <Text style={[styles.metaValue, { color: theme.text }]}>{value}</Text>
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
    gap: spacing.md,
    paddingBottom: spacing['3xl'],
  },
  hero: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {
    flex: 1,
    gap: 2,
  },
  heroSubtitle: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  heroAmount: {
    fontSize: 26,
    fontFamily: fonts.display,
  },
  heroMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  metaLabel: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
  metaValue: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  heroFooter: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fonts.semibold,
    marginTop: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  installment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  installmentLeft: {
    flex: 1,
    gap: 2,
  },
  installmentNumber: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
  installmentAmount: {
    fontSize: 16,
    fontFamily: fonts.semibold,
  },
  installmentDate: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  installmentRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
});
