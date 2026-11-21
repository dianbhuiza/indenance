import type { IsoDate, Interval } from './common';

export interface BudgetResponse {
  id: string;
  name: string;
  amount: number;
  startDate: IsoDate;
  endDate: IsoDate | null;
  isRecurring: boolean;
  interval: Interval | null;
  exceededAt: IsoDate | null;
  tenantId: string;
  categoryId: string | null;
}

export interface BudgetWithUsageResponse extends BudgetResponse {
  spent: number;
  remaining: number;
  isExceeded: boolean;
  isActive: boolean;
}

export interface CreateBudgetPayload {
  name: string;
  amount: number;
  categoryId?: string;
  startDate?: IsoDate;
  endDate?: IsoDate;
  isRecurring?: boolean;
  interval?: Interval;
}

export type UpdateBudgetPayload = Partial<CreateBudgetPayload>;
