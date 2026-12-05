import { BadRequestException } from '@nestjs/common';
import type { InterestType, Interval } from '../../generated/prisma/client';
import { advanceScheduledAt } from '../planned-transactions/planned-transactions.interval';

const DAYS_BY_INTERVAL: Record<Interval, number> = {
  DAILY: 1,
  WEEKLY: 7,
  MONTHLY: 30,
  YEARLY: 365,
};

export interface CreditInterestInput {
  principal: number;
  interestType: InterestType;
  interestRate?: number | null;
  compoundingInterval?: Interval | null;
  fixedTotal?: number | null;
  installments: number;
  interval: Interval;
}

export interface CreditInterest {
  interestType: InterestType;
  interestRate: number | null;
  compoundingInterval: Interval | null;
  interestPeriods: number | null;
  interestAmount: number;
  totalRepayment: number;
}

export interface CreditInstallmentInput {
  number: number;
  dueAt: Date;
  amount: number;
}

export interface InstallmentScheduleInput {
  totalRepayment: number;
  installments: number;
  interval: Interval;
  firstDueDate: Date;
  paymentDueDay?: number | null;
}

function assertRate(rate: number): void {
  if (!Number.isFinite(rate) || rate < 0 || rate > 1000)
    throw new BadRequestException('interestRate must be between 0 and 1000');
}

function compoundingPeriods(
  installments: number,
  interval: Interval,
  compoundingInterval: Interval,
): number {
  const totalDays = installments * DAYS_BY_INTERVAL[interval];
  const compoundDays = DAYS_BY_INTERVAL[compoundingInterval];
  return Math.max(1, Math.round(totalDays / compoundDays));
}

/**
 * Resolves the repayment total from the selected interest definition:
 * - SIMPLE: fixed percentage over the principal.
 * - COMPOUND: rate applied per compounding period over the whole term.
 * - FIXED_TOTAL: the total to repay is entered directly.
 * Every input needed to reproduce the calculation is persisted by the caller.
 */
export function resolveCreditInterest(
  input: CreditInterestInput,
): CreditInterest {
  const { principal, interestType } = input;

  if (!Number.isInteger(principal) || principal < 1)
    throw new BadRequestException(
      'principal must be an integer greater than 0',
    );
  if (!Number.isInteger(input.installments) || input.installments < 1)
    throw new BadRequestException(
      'installments must be an integer greater than 0',
    );

  if (interestType === 'FIXED_TOTAL') {
    const total = input.fixedTotal;
    if (!Number.isInteger(total) || (total as number) < principal)
      throw new BadRequestException(
        'fixedTotal must be an integer greater than or equal to the principal',
      );
    const totalRepayment = total as number;
    return {
      interestType,
      interestRate: null,
      compoundingInterval: null,
      interestPeriods: null,
      interestAmount: totalRepayment - principal,
      totalRepayment,
    };
  }

  const rate = input.interestRate;
  if (rate === undefined || rate === null)
    throw new BadRequestException(
      'interestRate is required for simple or compound interest',
    );
  assertRate(rate);

  if (interestType === 'SIMPLE') {
    const interestAmount = Math.round((principal * rate) / 100);
    return {
      interestType,
      interestRate: rate,
      compoundingInterval: null,
      interestPeriods: null,
      interestAmount,
      totalRepayment: principal + interestAmount,
    };
  }

  if (interestType === 'COMPOUND') {
    const compounding = input.compoundingInterval ?? input.interval;
    const periods = compoundingPeriods(
      input.installments,
      input.interval,
      compounding,
    );
    const growth = Math.pow(1 + rate / 100, periods);
    const totalRepayment = Math.max(principal, Math.round(principal * growth));
    return {
      interestType,
      interestRate: rate,
      compoundingInterval: compounding,
      interestPeriods: periods,
      interestAmount: totalRepayment - principal,
      totalRepayment,
    };
  }

  throw new BadRequestException(
    `Unsupported interest type ${String(interestType)}`,
  );
}

/** Clamps a due date to the requested day of its month (1-31). */
export function alignDueDay(date: Date, day?: number | null): Date {
  if (!day) return date;
  if (!Number.isInteger(day) || day < 1 || day > 31)
    throw new BadRequestException('paymentDueDay must be between 1 and 31');
  const aligned = new Date(date);
  const lastDay = new Date(
    aligned.getFullYear(),
    aligned.getMonth() + 1,
    0,
  ).getDate();
  aligned.setDate(Math.min(day, lastDay));
  return aligned;
}

/**
 * Even split of the total across the installments: every installment gets the
 * rounded down share and the last one absorbs the rounding difference so the
 * sum matches the total exactly.
 */
export function buildInstallmentSchedule(
  input: InstallmentScheduleInput,
): CreditInstallmentInput[] {
  const { totalRepayment, installments, interval, firstDueDate } = input;

  if (!Number.isInteger(installments) || installments < 1)
    throw new BadRequestException(
      'installments must be an integer greater than 0',
    );
  if (totalRepayment < installments)
    throw new BadRequestException(
      'totalRepayment is too low to pay one unit per installment',
    );

  const base = Math.floor(totalRepayment / installments);
  const remainder = totalRepayment - base * installments;

  const schedule: CreditInstallmentInput[] = [];
  let dueAt = alignDueDay(firstDueDate, input.paymentDueDay);
  for (let index = 0; index < installments; index += 1) {
    if (index > 0) {
      dueAt = advanceScheduledAt(dueAt, interval);
      if (interval === 'MONTHLY' || interval === 'YEARLY')
        dueAt = alignDueDay(dueAt, input.paymentDueDay);
    }
    schedule.push({
      number: index + 1,
      dueAt,
      amount: base + (index === installments - 1 ? remainder : 0),
    });
  }
  return schedule;
}
