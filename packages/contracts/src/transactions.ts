import type { AccountResponse } from './accounts';
import type { CategoryResponse } from './categories';
import type { IsoDate, TransactionType } from './common';

export interface TransactionResponse {
  id: string;
  accountId: string;
  amount: number;
  type: TransactionType;
  createdAt: IsoDate;
  categoryId: string | null;
  tenantId: string;
}

export interface TransactionWithRelationsResponse extends TransactionResponse {
  account: AccountResponse;
  category: CategoryResponse | null;
}

export interface CreateTransactionPayload {
  accountId: string;
  amount: number;
  type: TransactionType;
  categoryId?: string;
}
