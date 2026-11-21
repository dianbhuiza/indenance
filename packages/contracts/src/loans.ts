import type { AccountResponse } from './accounts';
import type { CategoryResponse } from './categories';
import type {
  Interval,
  IsoDate,
  LoanInstallmentStatus,
  LoanStatus,
} from './common';
import type {
  PlannedTransactionResponse,
} from './planned-transactions';

export interface LoanInstallmentResponse {
  id: string;
  loanId: string;
  number: number;
  dueAt: IsoDate;
  amount: number;
  status: LoanInstallmentStatus;
  paidAt: IsoDate | null;
  transactionId: string | null;
}

export interface LoanResponse {
  id: string;
  name: string | null;
  accountId: string;
  tenantId: string;
  principal: number;
  interestPercent: number | null;
  totalRepayment: number;
  interestAmount: number;
  installments: number;
  installmentAmount: number;
  interval: Interval;
  startDate: IsoDate;
  status: LoanStatus;
  deletedAt: IsoDate | null;
  createdAt: IsoDate;
  categoryId: string | null;
}

export interface LoanWithRelationsResponse extends LoanResponse {
  account: AccountResponse;
  category: CategoryResponse | null;
  installmentRecords: LoanInstallmentResponse[];
  plannedTransaction: PlannedTransactionResponse | null;
}

export interface RecurringLoanPayload {
  interval?: Interval;
  requiresApproval?: boolean;
  scheduledAt?: IsoDate;
  categoryId?: string;
}

export interface CreateLoanPayload {
  name?: string;
  accountId: string;
  principal: number;
  interestPercent?: number;
  totalRepayment?: number;
  installments: number;
  interval: Interval;
  startDate?: IsoDate;
  disburseNow?: boolean;
  categoryId?: string;
  recurring?: RecurringLoanPayload;
}

export interface UpdateLoanPayload {
  name?: string;
}
