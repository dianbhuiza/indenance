import { z } from 'zod';
import { INTERVAL_VALUES } from '../constants/intervals';

export const CREDIT_INTEREST_TYPES = [
  'SIMPLE',
  'COMPOUND',
  'FIXED_TOTAL',
] as const;

const INTERVAL_DAYS: Record<(typeof INTERVAL_VALUES)[number], number> = {
  DAILY: 1,
  WEEKLY: 7,
  MONTHLY: 30,
  YEARLY: 365,
};

export const creditSchema = z
  .object({
    name: z.string().trim().max(80, 'Muy largo').optional(),
    accountId: z.string().uuid('Selecciona una cuenta'),
    paymentAccountId: z.string().optional(),
    principal: z
      .coerce.number()
      .int('Debe ser un número entero')
      .min(1, 'El capital debe ser mayor a 0'),
    interestType: z.enum(CREDIT_INTEREST_TYPES),
    interestRate: z.coerce.number().optional(),
    compoundingInterval: z.enum(INTERVAL_VALUES).optional(),
    fixedTotal: z.coerce.number().optional(),
    installments: z
      .coerce.number()
      .int('Debe ser un número entero')
      .min(1, 'Debe ser al menos 1 cuota'),
    interval: z.enum(INTERVAL_VALUES),
    startDate: z.string().optional(),
    firstDueDate: z.string().optional(),
    statementCutoffDay: z.coerce.number().optional(),
    paymentDueDay: z.coerce.number().optional(),
    reminderDaysBefore: z.coerce.number().int().min(0).max(60),
    categoryId: z.string().optional(),
    disburseNow: z.boolean(),
    recurring: z.boolean(),
    requiresApproval: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (
      data.interestType === 'SIMPLE' ||
      data.interestType === 'COMPOUND'
    ) {
      if (
        data.interestRate == null ||
        data.interestRate < 0 ||
        data.interestRate > 1000
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['interestRate'],
          message: 'Ingresa un porcentaje entre 0 y 1000',
        });
      }
      return;
    }

    if (!data.fixedTotal || !Number.isInteger(data.fixedTotal)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fixedTotal'],
        message: 'Ingresa el total a devolver',
      });
    } else if (data.fixedTotal < data.principal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fixedTotal'],
        message: 'Debe ser mayor o igual al capital recibido',
      });
    }
  });

export type CreditFormData = z.infer<typeof creditSchema>;

export function computeCreditPeriods(
  installments: number,
  interval: (typeof INTERVAL_VALUES)[number],
  compoundingInterval: (typeof INTERVAL_VALUES)[number],
): number {
  const totalDays = installments * INTERVAL_DAYS[interval];
  return Math.max(1, Math.round(totalDays / INTERVAL_DAYS[compoundingInterval]));
}
