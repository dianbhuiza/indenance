export type {
  AccountResponse as Account,
  AuthUserResponse as User,
  BudgetWithUsageResponse as Budget,
  CategoryIconKey,
  CategoryResponse as Category,
  CreditInstallmentResponse as CreditInstallment,
  CreditWithRelationsResponse as Credit,
  NotificationResponse as AppNotification,
  SessionResponse as Session,
  ShoppingListResponse as ShoppingListSummary,
  ShoppingListItemResponse as ShoppingListItem,
  ShoppingListWithItemsResponse as ShoppingList,
  TenantResponse as Tenant,
  TransactionWithRelationsResponse as Transaction,
  WishlistItemResponse as WishlistItem,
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
