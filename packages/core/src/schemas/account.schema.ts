import { z } from 'zod';

export const ACCOUNT_KINDS = ['DEBIT', 'CREDIT'] as const;

export const accountSchema = z
  .object({
    name: z.string().min(1, 'El nombre es requerido').max(120, 'Muy largo'),
    currency: z.string().min(1, 'Selecciona una moneda'),
    balance: z.coerce.number().int('Debe ser un número entero').optional(),
    kind: z.enum(ACCOUNT_KINDS),
    creditLimit: z.coerce.number().int().min(1).optional(),
    statementCutoffDay: z.coerce.number().int().min(1).max(31).optional(),
    paymentDueDay: z.coerce.number().int().min(1).max(31).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.kind !== 'CREDIT') return;
    if (!data.creditLimit) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['creditLimit'],
        message: 'Ingresa el límite de crédito',
      });
    }
  });

export type AccountFormData = z.infer<typeof accountSchema>;
