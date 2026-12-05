import type { AccountKind } from './common';

export interface AccountResponse {
  id: string;
  userId: string;
  tenantId: string;
  name: string;
  currency: string;
  balance: number;
  kind: AccountKind;
  creditLimit: number | null;
  statementCutoffDay: number | null;
  paymentDueDay: number | null;
}

export interface CreateAccountPayload {
  name: string;
  currency: string;
  balance?: number;
  kind?: AccountKind;
  creditLimit?: number;
  statementCutoffDay?: number;
  paymentDueDay?: number;
}

export interface UpdateAccountPayload {
  name?: string;
  currency?: string;
  kind?: AccountKind;
  creditLimit?: number;
  statementCutoffDay?: number;
  paymentDueDay?: number;
}
