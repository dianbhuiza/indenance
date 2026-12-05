import { zodResolver } from '@hookform/resolvers/zod';
import { HandCoins } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import {
  Button,
  DateField,
  Dialog,
  DialogHeader,
  Input,
  SegmentedControl,
  Select,
  SwitchRow,
  type SegmentedOption,
} from '@/components/ui';
import {
  INTERVALS,
  buildCreditPayload,
  computeCreditSummary,
  creditSchema,
  formatNumber,
  getApiErrorMessage,
  toDateString,
  useAccountsQuery,
  useCategoriesQuery,
  useCreateCreditMutation,
  type CreditFormData,
} from '@indenance/core';
import { fonts, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const INTEREST_OPTIONS: SegmentedOption<CreditFormData['interestType']>[] = [
  { label: 'Simple', value: 'SIMPLE' },
  { label: 'Compuesto', value: 'COMPOUND' },
  { label: 'Total fijo', value: 'FIXED_TOTAL' },
];

export function NewCreditModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const theme = useTheme();
  const toast = useToast();
  const { data: accounts = [] } = useAccountsQuery({ enabled: open });
  const { data: categories = [] } = useCategoriesQuery({ enabled: open });
  const createCredit = useCreateCreditMutation();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreditFormData>({
    resolver: zodResolver(creditSchema),
    defaultValues: {
      name: '',
      accountId: '',
      paymentAccountId: '',
      principal: undefined,
      interestType: 'SIMPLE',
      interestRate: undefined,
      compoundingInterval: 'MONTHLY',
      fixedTotal: undefined,
      installments: 12,
      interval: 'MONTHLY',
      startDate: toDateString(new Date()),
      firstDueDate: toDateString(new Date()),
      statementCutoffDay: undefined,
      paymentDueDay: undefined,
      reminderDaysBefore: 3,
      categoryId: '',
      disburseNow: true,
      recurring: true,
      requiresApproval: true,
    },
  });

  const values = useWatch({ control });
  const selectedAccount = accounts.find(
    (account) => account.id === values.accountId,
  );
  const isCard = selectedAccount?.kind === 'CREDIT';
  const debitAccounts = accounts.filter((account) => account.kind === 'DEBIT');

  useEffect(() => {
    if (!selectedAccount) return;
    if (selectedAccount.kind === 'CREDIT') {
      setValue('paymentAccountId', '');
      setValue(
        'statementCutoffDay',
        selectedAccount.statementCutoffDay ?? undefined,
      );
      setValue('paymentDueDay', selectedAccount.paymentDueDay ?? undefined);
      setValue('disburseNow', false);
      setValue('recurring', false);
      return;
    }
    setValue('paymentAccountId', '');
    setValue('statementCutoffDay', undefined);
    setValue('paymentDueDay', undefined);
    setValue('disburseNow', true);
    setValue('recurring', true);
  }, [selectedAccount, setValue]);

  const close = () => {
    reset();
    onClose();
  };

  const interestType = values.interestType ?? 'SIMPLE';
  const principal = Number(values.principal) || 0;
  const interestRate = Number(values.interestRate) || 0;
  const fixedTotal = Number(values.fixedTotal) || 0;
  const installments = Number(values.installments) || 0;
  const interval = values.interval ?? 'MONTHLY';
  const recurring = values.recurring ?? false;

  const summary = computeCreditSummary({
    interestType,
    principal,
    interestRate,
    fixedTotal,
    installments,
    interval,
    compoundingInterval: values.compoundingInterval ?? interval,
  });
  const showSummary =
    principal > 0 && installments >= 1 && summary.total >= principal;

  const onSubmit = async (data: CreditFormData) => {
    try {
      await createCredit.mutateAsync(buildCreditPayload(data));
      toast.success('Crédito creado');
      close();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al crear el crédito'));
    }
  };

  return (
    <Dialog open={open} onClose={close}>
      <DialogHeader
        icon={HandCoins}
        iconColor={theme.info[600]}
        iconBg={theme.info[100]}
        title="Nuevo crédito"
        description="Registra un crédito o una tarjeta con su cronograma de cuotas"
        onClose={close}
      />

      <View style={styles.form}>
        <Input
          label="Nombre"
          hint="Opcional. Ej. Crédito personal"
          placeholder="Ej. Crédito personal"
          error={errors.name?.message}
          {...register('name')}
        />

        <Select
          label={isCard ? 'Tarjeta de crédito' : 'Cuenta que recibe el dinero'}
          placeholder="Seleccionar cuenta..."
          error={errors.accountId?.message}
          value={values.accountId ?? ''}
          onValueChange={(value) =>
            setValue('accountId', value, { shouldValidate: true })
          }
          options={accounts.map((account) => ({
            label: `${account.name} (${account.currency})`,
            value: account.id,
          }))}
        />

        {isCard && (
          <Select
            label="Cuenta de débito para pagar"
            placeholder="Seleccionar cuenta..."
            error={errors.paymentAccountId?.message}
            value={values.paymentAccountId ?? ''}
            onValueChange={(value) =>
              setValue('paymentAccountId', value, { shouldValidate: true })
            }
            options={debitAccounts.map((account) => ({
              label: `${account.name} (${account.currency})`,
              value: account.id,
            }))}
          />
        )}

        <Input
          label={isCard ? 'Deuda a financiar' : 'Capital recibido'}
          prefix="$"
          keyboardType="numeric"
          placeholder="0"
          error={errors.principal?.message}
          {...register('principal')}
        />

        <View style={styles.group}>
          <Text style={[styles.groupLabel, { color: theme.text }]}>Interés</Text>
          <SegmentedControl
            value={interestType}
            activeColor={theme.info[600]}
            onValueChange={(value) =>
              setValue('interestType', value, { shouldValidate: true })
            }
            options={INTEREST_OPTIONS}
          />
        </View>

        {interestType === 'FIXED_TOTAL' ? (
          <Input
            label="Total a devolver"
            hint="Capital + interés"
            prefix="$"
            keyboardType="numeric"
            placeholder="0"
            error={errors.fixedTotal?.message}
            {...register('fixedTotal')}
          />
        ) : (
          <Input
            label={
              interestType === 'COMPOUND'
                ? 'Tasa por periodo de capitalización'
                : 'Porcentaje de interés'
            }
            hint="Usa 0 si no hay interés"
            suffix="%"
            keyboardType="numeric"
            placeholder="0"
            error={errors.interestRate?.message}
            {...register('interestRate')}
          />
        )}

        {interestType === 'COMPOUND' && (
          <Select
            label="Capitalización"
            hint="Frecuencia con la que se aplica el interés"
            value={values.compoundingInterval ?? interval}
            onValueChange={(value) =>
              setValue(
                'compoundingInterval',
                value as CreditFormData['compoundingInterval'],
                { shouldValidate: true },
              )
            }
            options={INTERVALS.map((entry) => ({
              label: entry.label,
              value: entry.value,
            }))}
          />
        )}

        {showSummary && (
          <View
            style={[
              styles.summary,
              {
                backgroundColor: theme.info[50],
                borderColor: theme.info[200],
              },
            ]}
          >
            <SummaryRow
              label="Total a devolver"
              value={`$${formatNumber(summary.total)}`}
            />
            <SummaryRow
              label="Interés"
              value={`$${formatNumber(summary.interest)}`}
            />
            <SummaryRow
              label="Cuota aprox."
              value={`$${formatNumber(
                Math.floor(summary.total / installments),
              )}`}
            />
          </View>
        )}

        <View style={styles.row}>
          <View style={styles.rowItem}>
            <Input
              label="Cuotas"
              keyboardType="numeric"
              placeholder="12"
              error={errors.installments?.message}
              {...register('installments')}
            />
          </View>
          <View style={styles.rowItem}>
            <Select
              label="Frecuencia"
              value={interval}
              onValueChange={(value) =>
                setValue('interval', value as CreditFormData['interval'], {
                  shouldValidate: true,
                })
              }
              options={INTERVALS.map((entry) => ({
                label: entry.label,
                value: entry.value,
              }))}
            />
          </View>
        </View>

        <DateField
          label="Primera fecha de pago"
          value={values.firstDueDate ?? ''}
          error={errors.firstDueDate?.message}
          onValueChange={(value) =>
            setValue('firstDueDate', value, { shouldValidate: true })
          }
        />

        {isCard && (
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Input
                label="Día de corte"
                keyboardType="numeric"
                placeholder="15"
                error={errors.statementCutoffDay?.message}
                {...register('statementCutoffDay')}
              />
            </View>
            <View style={styles.rowItem}>
              <Input
                label="Día de pago"
                keyboardType="numeric"
                placeholder="20"
                error={errors.paymentDueDay?.message}
                {...register('paymentDueDay')}
              />
            </View>
          </View>
        )}

        <Input
          label="Avisar antes del pago"
          hint="Días de anticipación para el recordatorio"
          keyboardType="numeric"
          error={errors.reminderDaysBefore?.message}
          {...register('reminderDaysBefore')}
        />

        <Select
          label="Categoría de las cuotas"
          hint="Opcional"
          placeholder="Seleccionar categoría..."
          value={values.categoryId ?? ''}
          onValueChange={(value) =>
            setValue('categoryId', value || undefined, {
              shouldValidate: true,
            })
          }
          options={[
            { label: 'Sin categoría', value: '' },
            ...categories.map((category) => ({
              label: category.name,
              value: category.id,
            })),
          ]}
        />

        {!isCard && (
          <View
            style={[
              styles.options,
              { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
            ]}
          >
            <SwitchRow
              label="Registrar ingreso del capital"
              description="Crea un ingreso por el dinero recibido"
              checked={values.disburseNow ?? false}
              onCheckedChange={(checked) =>
                setValue('disburseNow', checked, { shouldValidate: true })
              }
            />
            <SwitchRow
              label="Pago recurrente de cuotas"
              description="Programa cada cuota automáticamente"
              checked={recurring}
              onCheckedChange={(checked) =>
                setValue('recurring', checked, { shouldValidate: true })
              }
            />
            {recurring && (
              <SwitchRow
                label="Requiere aprobación"
                description="Recibe una alerta antes de ejecutar cada cuota"
                checked={values.requiresApproval ?? false}
                onCheckedChange={(checked) =>
                  setValue('requiresApproval', checked, {
                    shouldValidate: true,
                  })
                }
              />
            )}
          </View>
        )}

        {isCard && (
          <View
            style={[
              styles.note,
              { backgroundColor: theme.info[50], borderColor: theme.info[200] },
            ]}
          >
            <Text style={[styles.noteText, { color: theme.info[800] }]}>
              Cada pago descuenta de la cuenta de débito y reduce la deuda de
              la tarjeta.
            </Text>
          </View>
        )}

        <Button
          size="lg"
          loading={isSubmitting || createCredit.isPending}
          onPress={() => void handleSubmit(onSubmit)()}
        >
          Crear crédito
        </Button>
      </View>
    </Dialog>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
        {label}
      </Text>
      <Text style={[styles.summaryValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  group: {
    gap: spacing.sm,
  },
  groupLabel: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rowItem: {
    flex: 1,
  },
  summary: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    gap: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  options: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    gap: spacing.md,
  },
  note: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.regular,
  },
});
