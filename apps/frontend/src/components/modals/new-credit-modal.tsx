import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, Button, Input, Select, Switch, Field } from '@/components/ui';
import { CreditCard, HandCoins, X } from 'lucide-react';
import {
  buildCreditPayload,
  computeCreditSummary,
  formatNumber,
  getApiErrorMessage,
  INTERVALS,
  creditSchema,
  toDateString,
  useAccountsQuery,
  useCategoriesQuery,
  useCreateCreditMutation,
  type CreditFormData,
} from '@indenance/core';
import { toast } from 'sonner';
import clsx from 'clsx';

interface NewCreditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const interestTypes = [
  { value: 'SIMPLE', label: 'Simple' },
  { value: 'COMPOUND', label: 'Compuesto' },
  { value: 'FIXED_TOTAL', label: 'Total fijo' },
] as const;

export function NewCreditModal({ open, onOpenChange }: NewCreditModalProps) {
  const { data: accounts = [] } = useAccountsQuery({ enabled: open });
  const { data: categories = [] } = useCategoriesQuery({ enabled: open });
  const createCredit = useCreateCreditMutation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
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

  const accountId = watch('accountId');
  const interestType = watch('interestType');
  const interval = watch('interval');
  const installments = Number(watch('installments')) || 0;
  const recurring = watch('recurring');
  const categoryId = watch('categoryId');

  const selectedAccount = accounts.find(
    (account) => account.id === accountId,
  );
  const isCard = selectedAccount?.kind === 'CREDIT';
  const debitAccounts = accounts.filter((account) => account.kind === 'DEBIT');
  const creditAccounts = accounts.filter(
    (account) => account.kind === 'CREDIT',
  );

  useEffect(() => {
    if (!selectedAccount) return;
    if (selectedAccount.kind === 'CREDIT') {
      setValue('paymentAccountId', '');
      setValue('statementCutoffDay', selectedAccount.statementCutoffDay ?? undefined);
      setValue('paymentDueDay', selectedAccount.paymentDueDay ?? undefined);
      setValue('disburseNow', false);
      setValue('recurring', false);
      return;
    }
    setValue('statementCutoffDay', undefined);
    setValue('paymentDueDay', undefined);
    setValue('paymentAccountId', '');
    setValue('disburseNow', true);
    setValue('recurring', true);
  }, [selectedAccount, setValue]);

  const principal = Number(watch('principal')) || 0;
  const interestRate = Number(watch('interestRate')) || 0;
  const fixedTotal = Number(watch('fixedTotal')) || 0;
  const compoundingInterval = watch('compoundingInterval') ?? interval;

  const summary = computeCreditSummary({
    interestType,
    principal,
    interestRate,
    fixedTotal,
    installments,
    interval,
    compoundingInterval,
  });

  const showSummary =
    principal > 0 && installments >= 1 && summary.total >= principal;

  const onSubmit = async (data: CreditFormData) => {
    try {
      await createCredit.mutateAsync(buildCreditPayload(data));
      toast.success('Crédito creado');
      reset();
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al crear el crédito'));
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup className="max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-info-100 dark:bg-info-900/30">
                <HandCoins className="h-5 w-5 text-info-600" />
              </div>
              <div>
                <Dialog.Title>Nuevo crédito</Dialog.Title>
                <Dialog.Description>
                  Registra un crédito o una tarjeta con su cronograma de cuotas
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-surface-raised hover:text-text transition-colors">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <Field label="Nombre" hint="Opcional. Ej. Crédito personal">
              <Input placeholder="Ej. Crédito personal" {...register('name')} />
            </Field>

            <Field
              label={isCard ? 'Tarjeta de crédito' : 'Cuenta que recibe el dinero'}
              required
              error={errors.accountId?.message}
            >
              <Select
                value={accountId}
                onValueChange={(val) =>
                  setValue('accountId', val, { shouldValidate: true })
                }
              >
                <Select.Trigger className="w-full">
                  <Select.Value placeholder="Seleccionar cuenta..." />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Popup>
                      {[...creditAccounts, ...accounts.filter((a) => a.kind === 'DEBIT')].map(
                        (account) => (
                          <Select.Item key={account.id} value={account.id}>
                            {account.name} ({account.currency})
                          </Select.Item>
                        ),
                      )}
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select>
            </Field>

            {isCard && (
              <Field
                label="Cuenta de débito para pagar"
                required
                error={errors.paymentAccountId?.message}
              >
                <Select
                  value={watch('paymentAccountId') ?? ''}
                  onValueChange={(val) =>
                    setValue('paymentAccountId', val, {
                      shouldValidate: true,
                    })
                  }
                >
                  <Select.Trigger className="w-full">
                    <Select.Value placeholder="Seleccionar cuenta..." />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner>
                      <Select.Popup>
                        {debitAccounts.map((account) => (
                          <Select.Item key={account.id} value={account.id}>
                            {account.name} ({account.currency})
                          </Select.Item>
                        ))}
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select>
              </Field>
            )}

            <Field
              label={isCard ? 'Deuda a financiar' : 'Capital recibido'}
              required
              error={errors.principal?.message}
            >
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-medium text-text-muted">
                  $
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  placeholder="0"
                  {...register('principal')}
                  className="w-full rounded-lg border border-border bg-surface py-2 pl-8 pr-4 text-xl font-display text-text shadow-xs placeholder:text-text-muted focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
                />
              </div>
            </Field>

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">
                Interés
              </label>
              <div className="grid grid-cols-3 gap-2">
                {interestTypes.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setValue('interestType', option.value, {
                        shouldValidate: true,
                      })
                    }
                    className={clsx(
                      'rounded-xl border-2 px-3 py-2.5 text-sm font-medium transition-colors',
                      interestType === option.value
                        ? 'border-info-500 bg-info-50 text-info-700 dark:bg-info-900/20 dark:text-info-300'
                        : 'border-border bg-surface-raised text-text-secondary hover:bg-surface',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {interestType === 'FIXED_TOTAL' ? (
              <Field
                label="Total a devolver"
                required
                error={errors.fixedTotal?.message}
                hint="Capital + interés"
              >
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-muted">
                    $
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    placeholder="0"
                    {...register('fixedTotal')}
                    className="w-full rounded-lg border border-border bg-surface py-2 pl-7 pr-4 text-sm text-text shadow-xs placeholder:text-text-muted focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
                  />
                </div>
              </Field>
            ) : (
              <Field
                label={
                  interestType === 'COMPOUND'
                    ? 'Tasa por periodo de capitalización'
                    : 'Porcentaje de interés'
                }
                required
                error={errors.interestRate?.message}
                hint="Usa 0 si no hay interés"
              >
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    step={0.01}
                    placeholder="0"
                    {...register('interestRate')}
                    className="w-full rounded-lg border border-border bg-surface py-2 pl-3 pr-8 text-sm text-text shadow-xs placeholder:text-text-muted focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-colors"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-text-muted">
                    %
                  </span>
                </div>
              </Field>
            )}

            {interestType === 'COMPOUND' && (
              <Field
                label="Capitalización"
                hint="Frecuencia con la que se aplica el interés"
              >
                <Select
                  value={watch('compoundingInterval') ?? interval}
                  onValueChange={(val) =>
                    setValue('compoundingInterval', val as CreditFormData['compoundingInterval'], {
                      shouldValidate: true,
                    })
                  }
                >
                  <Select.Trigger className="w-full">
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner>
                      <Select.Popup>
                        {INTERVALS.map((item) => (
                          <Select.Item key={item.value} value={item.value}>
                            {item.label}
                          </Select.Item>
                        ))}
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select>
              </Field>
            )}

            {showSummary && (
              <div className="rounded-xl border border-info-200 bg-info-50 p-3 text-sm dark:border-info-800 dark:bg-info-900/20">
                <div className="flex items-center justify-between text-text-secondary">
                  <span>Total a devolver</span>
                  <span className="font-medium text-text">
                    ${formatNumber(summary.total)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-text-secondary">
                  <span>Interés</span>
                  <span className="font-medium text-text">
                    ${formatNumber(summary.interest)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-text-secondary">
                  <span>Cuota aprox.</span>
                  <span className="font-medium text-text">
                    ${formatNumber(Math.floor(summary.total / installments))}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Cuotas"
                required
                error={errors.installments?.message}
              >
                <Input
                  type="number"
                  min={1}
                  step={1}
                  placeholder="12"
                  {...register('installments')}
                />
              </Field>
              <Field
                label="Frecuencia"
                required
                error={errors.interval?.message}
              >
                <Select
                  value={interval}
                  onValueChange={(val) =>
                    setValue('interval', val as CreditFormData['interval'], {
                      shouldValidate: true,
                    })
                  }
                >
                  <Select.Trigger className="w-full">
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner>
                      <Select.Popup>
                        {INTERVALS.map((item) => (
                          <Select.Item key={item.value} value={item.value}>
                            {item.label}
                          </Select.Item>
                        ))}
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select>
              </Field>
            </div>

            <Field
              label="Primera fecha de pago"
              error={errors.firstDueDate?.message}
            >
              <Input type="date" {...register('firstDueDate')} />
            </Field>

            {isCard && (
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Día de corte"
                  error={errors.statementCutoffDay?.message}
                >
                  <Input
                    type="number"
                    min={1}
                    max={31}
                    placeholder="15"
                    {...register('statementCutoffDay')}
                  />
                </Field>
                <Field
                  label="Día de pago"
                  error={errors.paymentDueDay?.message}
                >
                  <Input
                    type="number"
                    min={1}
                    max={31}
                    placeholder="20"
                    {...register('paymentDueDay')}
                  />
                </Field>
              </div>
            )}

            <Field
              label="Avisar antes del pago"
              hint="Días de anticipación para el recordatorio"
              error={errors.reminderDaysBefore?.message}
            >
              <Input
                type="number"
                min={0}
                max={60}
                step={1}
                {...register('reminderDaysBefore')}
              />
            </Field>

            <Field label="Categoría de las cuotas" hint="Opcional">
              <Select
                value={categoryId ?? ''}
                onValueChange={(val) =>
                  setValue('categoryId', val, { shouldValidate: true })
                }
              >
                <Select.Trigger className="w-full">
                  <Select.Value placeholder="Seleccionar categoría..." />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Popup>
                      <Select.Item value="">Sin categoría</Select.Item>
                      {categories.map((cat) => (
                        <Select.Item key={cat.id} value={cat.id}>
                          {cat.name}
                        </Select.Item>
                      ))}
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select>
            </Field>

            {!isCard && (
              <div className="space-y-3 rounded-xl border border-border bg-surface-raised p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-text">
                      Registrar ingreso del capital
                    </p>
                    <p className="text-xs text-text-muted">
                      Crea un ingreso por el dinero recibido
                    </p>
                  </div>
                  <Switch
                    checked={watch('disburseNow')}
                    onCheckedChange={(checked) =>
                      setValue('disburseNow', checked)
                    }
                  >
                    <Switch.Thumb />
                  </Switch>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-text">
                      Pago recurrente de cuotas
                    </p>
                    <p className="text-xs text-text-muted">
                      Programa cada cuota automáticamente
                    </p>
                  </div>
                  <Switch
                    checked={recurring}
                    onCheckedChange={(checked) =>
                      setValue('recurring', checked)
                    }
                  >
                    <Switch.Thumb />
                  </Switch>
                </div>

                {recurring && (
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                    <div>
                      <p className="text-sm font-medium text-text">
                        Requiere aprobación
                      </p>
                      <p className="text-xs text-text-muted">
                        Recibe una alerta antes de ejecutar cada cuota
                      </p>
                    </div>
                    <Switch
                      checked={watch('requiresApproval')}
                      onCheckedChange={(checked) =>
                        setValue('requiresApproval', checked)
                      }
                    >
                      <Switch.Thumb />
                    </Switch>
                  </div>
                )}
              </div>
            )}

            {isCard && (
              <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-raised p-3 text-sm text-text-secondary">
                <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-info-600" />
                <p>
                  El pago de cada cuota descuenta de la cuenta de débito
                  seleccionada y reduce la deuda de la tarjeta.
                </p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isSubmitting || createCredit.isPending}
            >
              Crear crédito
            </Button>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog>
  );
}
