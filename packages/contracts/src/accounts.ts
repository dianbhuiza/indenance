export interface AccountResponse {
  id: string;
  userId: string;
  tenantId: string;
  name: string;
  currency: string;
  balance: number;
}

export interface CreateAccountPayload {
  name: string;
  currency: string;
  balance?: number;
}

export interface UpdateAccountPayload {
  name?: string;
  currency?: string;
}
