/**
 * Jest mock for the generated Prisma client.
 *
 * The real generated client (`generated/prisma/client`) uses ESM syntax that
 * Jest's CommonJS transform cannot parse. This stub lets unit tests import
 * `PrismaService` without loading the real client, mirroring the shape needed
 * for type references. All DB interactions are mocked per-test via `useValue`.
 */
export class PrismaClient {}

export const TransactionType = {
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
} as const;
export type TransactionType =
  (typeof TransactionType)[keyof typeof TransactionType];

export const Interval = {
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY',
  YEARLY: 'YEARLY',
} as const;
export type Interval = (typeof Interval)[keyof typeof Interval];

export const PlannedTransactionStatus = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
} as const;
export type PlannedTransactionStatus =
  (typeof PlannedTransactionStatus)[keyof typeof PlannedTransactionStatus];

export const PlannedTransactionAlertStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;
export type PlannedTransactionAlertStatus =
  (typeof PlannedTransactionAlertStatus)[keyof typeof PlannedTransactionAlertStatus];

export const AccountKind = {
  DEBIT: 'DEBIT',
  CREDIT: 'CREDIT',
} as const;
export type AccountKind = (typeof AccountKind)[keyof typeof AccountKind];

export const CreditType = {
  PERSONAL: 'PERSONAL',
  CARD: 'CARD',
} as const;
export type CreditType = (typeof CreditType)[keyof typeof CreditType];

export const InterestType = {
  SIMPLE: 'SIMPLE',
  COMPOUND: 'COMPOUND',
  FIXED_TOTAL: 'FIXED_TOTAL',
} as const;
export type InterestType = (typeof InterestType)[keyof typeof InterestType];

export const CreditStatus = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type CreditStatus = (typeof CreditStatus)[keyof typeof CreditStatus];

export const CreditInstallmentStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
} as const;
export type CreditInstallmentStatus =
  (typeof CreditInstallmentStatus)[keyof typeof CreditInstallmentStatus];

export const NotificationType = {
  CREDIT_INSTALLMENT_REMINDER: 'CREDIT_INSTALLMENT_REMINDER',
  CREDIT_INSTALLMENT_DUE: 'CREDIT_INSTALLMENT_DUE',
} as const;
export type NotificationType =
  (typeof NotificationType)[keyof typeof NotificationType];

export type User = Record<string, any>;
export type AuthMethod = Record<string, any>;
export type RefreshToken = Record<string, any>;
export type Account = Record<string, any>;
export type Category = Record<string, any>;
export type PlannedTransaction = Record<string, any>;
export type PlannedTransactionAlert = Record<string, any>;
export type ShoppingList = Record<string, any>;
export type ShoppingListItem = Record<string, any>;
export type Budget = Record<string, any>;
export type Credit = Record<string, any>;
export type CreditInstallment = Record<string, any>;
export type Notification = Record<string, any>;
export type Transaction = Record<string, any>;
export type Prisma = Record<string, any>;
