export type {
  AccountResponse as Account,
  AuthUserResponse as User,
  BudgetWithUsageResponse as Budget,
  CategoryIconKey,
  CategoryResponse as Category,
  SessionResponse as Session,
  TenantResponse as Tenant,
  TransactionWithRelationsResponse as Transaction,
} from '@indenance/contracts';

export interface MonthlySpending {
  month: string;
  amount: number;
}

export interface CategorySpending {
  category: string;
  amount: number;
  color: string;
  percentage: number;
}
