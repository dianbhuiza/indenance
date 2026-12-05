import { useState } from 'react';
import {
  CreditCard,
  HandCoins,
  Plus,
  Check,
  Trash2,
  CalendarClock,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  useCreditsQuery,
  useDeleteCreditMutation,
  usePayCreditInstallmentMutation,
  formatAmount,
  formatDayMonth,
  getApiErrorMessage,
  type Credit,
} from '@indenance/core';
import { Badge, Button } from '@/components/ui';
import { NewCreditModal } from '@/components/modals';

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

function CreditCardItem({
  credit,
  onPay,
  onDelete,
  paying,
  deleting,
}: {
  credit: Credit;
  onPay: (credit: Credit) => void;
  onDelete: (credit: Credit) => void;
  paying: boolean;
  deleting: boolean;
}) {
  const installments = credit.installmentRecords;
  const paidCount = installments.filter(
    (installment) => installment.status === 'PAID',
  ).length;
  const pending = installments.find(
    (installment) => installment.status === 'PENDING',
  );
  const progress =
    installments.length > 0 ? (paidCount / installments.length) * 100 : 0;
  const isCard = credit.type === 'CARD';

  return (
    <article className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-info-100 dark:bg-info-900/30">
            {isCard ? (
              <CreditCard className="h-5 w-5 text-info-600" />
            ) : (
              <HandCoins className="h-5 w-5 text-info-600" />
            )}
          </div>
          <div>
            <h3 className="font-medium text-text">
              {credit.name ?? (isCard ? 'Tarjeta de crédito' : 'Crédito')}
            </h3>
            <p className="text-xs text-text-muted">
              {credit.account.name}
              {credit.paymentAccount
                ? ` · paga desde ${credit.paymentAccount.name}`
                : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant[credit.status]}>
            {statusLabel[credit.status]}
          </Badge>
          <span className="text-xs text-text-muted">
            {isCard ? 'Tarjeta' : 'Personal'}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div>
          <p className="text-xs text-text-muted">Deuda</p>
          <p className="font-display text-text">
            ${formatAmount(credit.totalRepayment)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Cuota</p>
          <p className="font-display text-text">
            ${formatAmount(credit.installmentAmount)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Interés</p>
          <p className="font-display text-text">
            ${formatAmount(credit.interestAmount)}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {paidCount} de {installments.length} cuotas pagadas
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-raised">
          <div
            className="h-full rounded-full bg-info-500 transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {pending && (
        <div className="mt-3 flex items-center gap-2 text-sm text-text-secondary">
          <CalendarClock className="h-4 w-4 text-text-muted" />
          Próxima cuota #{pending.number}: ${formatAmount(pending.amount)} el{' '}
          {formatDayMonth(pending.dueAt)}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(credit)}
          loading={deleting}
          className="text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20"
        >
          <Trash2 className="h-4 w-4" />
          Cancelar
        </Button>
        {pending && credit.status === 'ACTIVE' && (
          <Button
            size="sm"
            onClick={() => onPay(credit)}
            loading={paying}
          >
            <Check className="h-4 w-4" />
            Pagar cuota
          </Button>
        )}
      </div>
    </article>
  );
}

export function CreditsPage() {
  const [open, setOpen] = useState(false);
  const { data: credits = [], isLoading } = useCreditsQuery();
  const payInstallment = usePayCreditInstallmentMutation();
  const deleteCredit = useDeleteCreditMutation();

  const activeDebt = credits
    .filter((credit) => credit.status === 'ACTIVE')
    .reduce((sum, credit) => {
      const pending = credit.installmentRecords
        .filter((installment) => installment.status === 'PENDING')
        .reduce((total, installment) => total + installment.amount, 0);
      return sum + pending;
    }, 0);

  const handlePay = async (credit: Credit) => {
    const pending = credit.installmentRecords.find(
      (installment) => installment.status === 'PENDING',
    );
    if (!pending) return;
    try {
      await payInstallment.mutateAsync({
        creditId: credit.id,
        installmentId: pending.id,
      });
      toast.success(`Cuota #${pending.number} pagada`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'No se pudo registrar el pago'));
    }
  };

  const handleDelete = async (credit: Credit) => {
    if (!window.confirm('¿Cancelar este crédito? Esta acción no se puede deshacer.'))
      return;
    try {
      await deleteCredit.mutateAsync(credit.id);
      toast.success('Crédito cancelado');
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'No se pudo cancelar el crédito'));
    }
  };

  return (
    <div className="pb-24 lg:pb-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-text-muted">Créditos y tarjetas</p>
          <h1 className="font-display text-2xl text-text">Tus créditos</h1>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Nuevo crédito
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-text-muted">Deuda pendiente</p>
          <p className="mt-2 font-display text-xl text-text">
            ${formatAmount(activeDebt)}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-text-muted">
            cuotas por pagar
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-text-muted">
            Créditos activos
          </p>
          <p className="mt-2 font-display text-xl text-text">
            {credits.filter((credit) => credit.status === 'ACTIVE').length}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-text-muted">
            de {credits.length} en total
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-text-muted">Cargando créditos...</p>
      ) : credits.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
          <HandCoins className="mx-auto h-8 w-8 text-text-muted" />
          <h2 className="mt-3 font-medium text-text">Sin créditos todavía</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Registra un crédito o una tarjeta para dar seguimiento a sus cuotas.
          </p>
          <Button className="mt-4" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Crear el primero
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {credits.map((credit) => (
            <CreditCardItem
              key={credit.id}
              credit={credit}
              onPay={handlePay}
              onDelete={handleDelete}
              paying={
                payInstallment.isPending &&
                payInstallment.variables?.creditId === credit.id
              }
              deleting={
                deleteCredit.isPending &&
                deleteCredit.variables === credit.id
              }
            />
          ))}
        </div>
      )}

      <NewCreditModal open={open} onOpenChange={setOpen} />
    </div>
  );
}
