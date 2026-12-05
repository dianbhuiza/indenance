export * from './types';

export { CURRENCIES } from './constants/currencies';
export { INTERVALS, INTERVAL_VALUES, type IntervalValue } from './constants/intervals';
export {
  CLIENT_PLATFORM_HEADER,
  CLIENT_PLATFORM_NATIVE,
  CLIENT_PLATFORM_WEB,
} from './constants/platform';

export {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  type LoginFormData,
  type RegisterFormData,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
} from './schemas/auth.schema';
export {
  ACCOUNT_KINDS,
  accountSchema,
  type AccountFormData,
} from './schemas/account.schema';
export {
  transactionSchema,
  type TransactionFormData,
} from './schemas/transaction.schema';
export {
  plannedTransactionSchema,
  type PlannedTransactionFormData,
} from './schemas/planned-transaction.schema';
export {
  CREDIT_INTEREST_TYPES,
  creditSchema,
  computeCreditPeriods,
  type CreditFormData,
} from './schemas/credit.schema';

export { getMonthKey, getMonthLabel, toDateString } from './domain/dates';
export {
  CATEGORY_FALLBACK_COLOR,
  CATEGORY_FALLBACK_ICON,
  UNASSIGNED_CATEGORY,
} from './domain/category-meta';
export { getContrastTextColor } from './lib/color';
export {
  computeCategorySpending,
  computeMonthTotals,
  computeMonthlySpending,
  type MonthTotals,
} from './domain/spending';
export { computeBudgetProgress, type BudgetProgress } from './domain/budgets';
export {
  buildCreditPayload,
  computeCreditSummary,
  type CreditSummary,
} from './domain/credit';
export { buildPlannedTransactionPayload } from './domain/planned-transaction';

export {
  formatAmount,
  formatCompactAmount,
  formatDayMonth,
  formatNumber,
} from './lib/format';
export { getApiError, getApiErrorMessage, type ApiErrorInfo } from './lib/errors';

export { api, configureApi, type ApiClientOptions } from './api/client';

export {
  isAuthenticated,
  setAuthenticated,
  useIsAuthenticated,
} from './auth/session';
export { createAuthStore, type AuthState } from './auth/auth-store';

export { queryKeys } from './queries/keys';
export type { QueryToggle } from './queries/options';
export {
  useAccountsQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
} from './queries/accounts';
export {
  useCreditsQuery,
  useCreditQuery,
  useCreateCreditMutation,
  useUpdateCreditMutation,
  useDeleteCreditMutation,
  usePayCreditInstallmentMutation,
} from './queries/credits';
export {
  useNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from './queries/notifications';
export { useTransactionsQuery } from './queries/transactions';
export { useCategoriesQuery } from './queries/categories';
export { useBudgetsQuery } from './queries/budgets';
export {
  useShoppingListsQuery,
  useCreateShoppingListMutation,
  useUpdateShoppingListMutation,
  usePurchaseShoppingListMutation,
  type ShoppingListStatus,
} from './queries/shopping-lists';
export {
  useWishlistQuery,
  useCreateWishlistItemMutation,
  useUpdateWishlistItemMutation,
  useDeleteWishlistItemMutation,
  usePurchaseWishlistItemMutation,
} from './queries/wishlist';
