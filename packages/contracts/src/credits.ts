import type { AccountResponse } from './accounts';
import type { CategoryResponse } from './categories';
import type {
  CreditInstallmentStatus,
  CreditStatus,
  CreditType,
  InterestType,
  Interval,
  IsoDate,
} from './common';
import type { PlannedTransactionResponse } from './planned-transactions';

export interface CreditInstallmentResponse {
  id: string;
  creditId: string;
  number: number;
  dueAt: IsoDate;
  amount: number;
  status: CreditInstallmentStatus;
  paidAt: IsoDate | null;
  transactionId: string | null;
}

export interface CreditResponse {
  id: string;
  name: string | null;
  type: CreditType;
  accountId: string;
  paymentAccountId: string | null;
  tenantId: string;
  principal: number;
  interestType: InterestType;
  interestRate: number | null;
  compoundingInterval: Interval | null;
  interestPeriods: number | null;
  totalRepayment: number;
  interestAmount: number;
  installments: number;
  installmentAmount: number;
  interval: Interval;
  startDate: IsoDate;
  firstDueDate: IsoDate;
  statementCutoffDay: number | null;
  paymentDueDay: number | null;
  reminderDaysBefore: number;
  status: CreditStatus;
  deletedAt: IsoDate | null;
  createdAt: IsoDate;
  categoryId: string | null;
}

export interface CreditWithRelationsResponse extends CreditResponse {
  account: AccountResponse;
  paymentAccount: AccountResponse | null;
  category: CategoryResponse | null;
  installmentRecords: CreditInstallmentResponse[];
  plannedTransaction: PlannedTransactionResponse | null;
}

export interface RecurringCreditPayload {
  interval?: Interval;
  requiresApproval?: boolean;
  scheduledAt?: IsoDate;
  categoryId?: string;
}

export interface CreateCreditPayload {
  name?: string;
  type?: CreditType;
  accountId: string;
  paymentAccountId?: string;
  principal: number;
  interestType: InterestType;
  interestRate?: number;
  compoundingInterval?: Interval;
  fixedTotal?: number;
  installments: number;
  interval: Interval;
  startDate?: IsoDate;
  firstDueDate?: IsoDate;
  statementCutoffDay?: number;
  paymentDueDay?: number;
  reminderDaysBefore?: number;
  disburseNow?: boolean;
  categoryId?: string;
  recurring?: RecurringCreditPayload;
}

export interface UpdateCreditPayload {
  name?: string;
  paymentAccountId?: string;
  principal?: number;
  interestType?: InterestType;
  interestRate?: number;
  compoundingInterval?: Interval;
  fixedTotal?: number;
  installments?: number;
  interval?: Interval;
  startDate?: IsoDate;
  firstDueDate?: IsoDate;
  statementCutoffDay?: number;
  paymentDueDay?: number;
  reminderDaysBefore?: number;
  categoryId?: string;
}
