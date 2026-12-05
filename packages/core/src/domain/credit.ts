import type { CreateCreditPayload } from '@indenance/contracts';
import type { CreditFormData } from '../schemas/credit.schema';
import { computeCreditPeriods } from '../schemas/credit.schema';

export interface CreditSummary {
  total: number;
  interest: number;
  periods: number | null;
}

export function computeCreditSummary(
  data: Pick<
    CreditFormData,
    | 'interestType'
    | 'principal'
    | 'interestRate'
    | 'compoundingInterval'
    | 'fixedTotal'
    | 'installments'
    | 'interval'
  >,
): CreditSummary {
  const principal = Number(data.principal) || 0;
  const rate = Number(data.interestRate) || 0;
  const fixedTotal = Number(data.fixedTotal) || 0;

  if (data.interestType === 'FIXED_TOTAL')
    return {
      total: fixedTotal,
      interest: Math.max(fixedTotal - principal, 0),
      periods: null,
    };

  if (data.interestType === 'COMPOUND') {
    const compoundingInterval = data.compoundingInterval ?? data.interval;
    const periods = computeCreditPeriods(
      Number(data.installments) || 0,
      data.interval,
      compoundingInterval,
    );
    const total = Math.round(principal * Math.pow(1 + rate / 100, periods));
    return {
      total,
      interest: Math.max(total - principal, 0),
      periods,
    };
  }

  const total = principal + Math.round((principal * rate) / 100);
  return { total, interest: total - principal, periods: null };
}

export function buildCreditPayload(
  data: CreditFormData,
): CreateCreditPayload {
  const payload: Record<string, unknown> = {
    accountId: data.accountId,
    principal: data.principal,
    interestType: data.interestType,
    installments: data.installments,
    interval: data.interval,
    reminderDaysBefore: data.reminderDaysBefore,
    disburseNow: data.disburseNow,
  };

  if (data.name) payload.name = data.name;
  if (data.paymentAccountId) payload.paymentAccountId = data.paymentAccountId;
  if (data.interestType === 'FIXED_TOTAL') {
    payload.fixedTotal = data.fixedTotal;
  } else {
    payload.interestRate = data.interestRate ?? 0;
    if (data.interestType === 'COMPOUND' && data.compoundingInterval)
      payload.compoundingInterval = data.compoundingInterval;
  }
  if (data.startDate)
    payload.startDate = new Date(`${data.startDate}T12:00:00`).toISOString();
  if (data.firstDueDate)
    payload.firstDueDate = new Date(
      `${data.firstDueDate}T12:00:00`,
    ).toISOString();
  if (data.statementCutoffDay)
    payload.statementCutoffDay = data.statementCutoffDay;
  if (data.paymentDueDay) payload.paymentDueDay = data.paymentDueDay;
  if (data.categoryId) payload.categoryId = data.categoryId;
  if (data.recurring)
    payload.recurring = { requiresApproval: data.requiresApproval };

  return payload as unknown as CreateCreditPayload;
}
