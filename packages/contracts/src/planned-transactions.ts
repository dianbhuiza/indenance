import type { AccountResponse } from './accounts';
import type { CategoryResponse } from './categories';
import type {
  IsoDate,
  Interval,
  PlannedTransactionAlertStatus,
  PlannedTransactionStatus,
  TransactionType,
} from './common';
import type { TransactionResponse } from './transactions';

export interface PlannedTransactionResponse {
  id: string;
  accountId: string;
  amount: number;
  isRecurring: boolean;
  interval: Interval | null;
  type: TransactionType;
  scheduledAt: IsoDate;
  categoryId: string | null;
  tenantId: string;
  deletedAt: IsoDate | null;
  status: PlannedTransactionStatus;
  requiresApproval: boolean;
  occurrences: number | null;
  completedOccurrences: number;
  creditId: string | null;
}

export interface PlannedTransactionWithRelationsResponse
  extends PlannedTransactionResponse {
  account: AccountResponse;
  category: CategoryResponse | null;
}

export interface PlannedTransactionAlertResponse {
  id: string;
  plannedTransactionId: string;
  tenantId: string;
  accountId: string;
  amount: number;
  type: TransactionType;
  categoryId: string | null;
  dueAt: IsoDate;
  status: PlannedTransactionAlertStatus;
  transactionId: string | null;
  creditInstallmentId: string | null;
  createdAt: IsoDate;
  resolvedAt: IsoDate | null;
}

export interface PlannedTransactionAlertWithRelationsResponse
  extends PlannedTransactionAlertResponse {
  account: AccountResponse;
  category: CategoryResponse | null;
  plannedTransaction: PlannedTransactionResponse;
  transaction: TransactionResponse | null;
}

export interface CreatePlannedTransactionPayload {
  accountId: string;
  amount: number;
  type: TransactionType;
  scheduledAt?: IsoDate;
  isRecurring?: boolean;
  interval?: Interval;
  requiresApproval?: boolean;
  occurrences?: number;
  categoryId?: string;
}

export type UpdatePlannedTransactionPayload =
  Partial<CreatePlannedTransactionPayload>;
