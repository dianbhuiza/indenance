import { zodResolver } from '@hookform/resolvers/zod';
import { Wallet } from 'lucide-react-native';
import React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { useToast } from '@/components/toast';
import { useTheme } from '@/theme/use-theme';
import {
  Button,
  Dialog,
  DialogHeader,
  Input,
  SegmentedControl,
  Select,
} from '@/components/ui';
import {
  CURRENCIES,
  accountSchema,
  getApiErrorMessage,
  useCreateAccountMutation,
  type AccountFormData,
} from '@indenance/core';

export function CreateAccountDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const theme = useTheme();
  const createAccount = useCreateAccountMutation();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: '',
      currency: '',
      balance: 0,
      kind: 'DEBIT',
      creditLimit: undefined,
      statementCutoffDay: undefined,
      paymentDueDay: undefined,
    },
  });

  const selectedCurrency = useWatch({ control, name: 'currency' });
  const kind = useWatch({ control, name: 'kind' }) ?? 'DEBIT';
  const isCard = kind === 'CREDIT';

  const close = () => {
    reset();
    createAccount.reset();
    onClose();
  };

  const onSubmit = async (data: AccountFormData) => {
    try {
      await createAccount.mutateAsync({
        name: data.name,
        currency: data.currency,
        balance: data.balance ?? 0,
        kind: data.kind,
        ...(data.kind === 'CREDIT' && {
          creditLimit: data.creditLimit,
          statementCutoffDay: data.statementCutoffDay,
          paymentDueDay: data.paymentDueDay,
        }),
      });
      toast.success('Cuenta creada exitosamente');
      close();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al crear la cuenta'));
    }
  };

  return (
    <Dialog open={open} onClose={close}>
      <DialogHeader
        icon={Wallet}
        iconColor={theme.primary[600]}
        iconBg={theme.primary[100]}
        title="Crear cuenta"
        description="Agrega una cuenta para comenzar"
        onClose={close}
      />

      <View style={{ gap: 16 }}>
        <SegmentedControl
          options={[
            { label: 'Débito', value: 'DEBIT' },
            { label: 'Crédito', value: 'CREDIT' },
          ]}
          value={kind}
          onValueChange={(value) =>
            setValue('kind', value, { shouldValidate: true })
          }
        />

        <Input
          label="Nombre de la cuenta"
          placeholder={
            isCard ? 'Ej. Tarjeta de crédito' : 'Ej. Cuenta de nómina'
          }
          error={errors.name?.message}
          {...register('name')}
        />

        <Select
          label="Moneda"
          placeholder="Seleccionar moneda..."
          value={selectedCurrency ?? ''}
          error={errors.currency?.message}
          onValueChange={(value) =>
            setValue('currency', value, { shouldValidate: true })
          }
          options={CURRENCIES.map((currency) => ({
            label: currency.label,
            value: currency.code,
          }))}
        />

        <Input
          label={isCard ? 'Deuda inicial' : 'Balance inicial'}
          hint={
            isCard
              ? 'Opcional. Un valor positivo representa deuda.'
              : 'Opcional. Puedes editarlo después.'
          }
          prefix="$"
          keyboardType="numeric"
          placeholder="0"
          error={errors.balance?.message}
          {...register('balance')}
        />

        {isCard && (
          <>
            <Input
              label="Límite de crédito"
              prefix="$"
              keyboardType="numeric"
              placeholder="0"
              error={errors.creditLimit?.message}
              {...register('creditLimit')}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Día de corte"
                  keyboardType="numeric"
                  placeholder="15"
                  error={errors.statementCutoffDay?.message}
                  {...register('statementCutoffDay')}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Día de pago"
                  keyboardType="numeric"
                  placeholder="20"
                  error={errors.paymentDueDay?.message}
                  {...register('paymentDueDay')}
                />
              </View>
            </View>
          </>
        )}

        <Button
          size="lg"
          loading={createAccount.isPending}
          onPress={() => void handleSubmit(onSubmit)()}
        >
          Crear cuenta
        </Button>
      </View>
    </Dialog>
  );
}
