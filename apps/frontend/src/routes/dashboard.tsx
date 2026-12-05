import { useState, useCallback } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { BalanceCard } from '@/components/dashboard/balance-card';
import { SpendingChart } from '@/components/dashboard/spending-chart';
import { CategoryBreakdown } from '@/components/dashboard/category-breakdown';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { BudgetProgress } from '@/components/dashboard/budget-progress';
import { ShoppingListsSection } from '@/components/dashboard/shopping-lists-section';
import { WishlistSection } from '@/components/dashboard/wishlist-section';
import { FloatingActionButton } from '@/components/fab/floating-action-button';
import {
  useTransactionsQuery,
  useBudgetsQuery,
  formatAmount,
  type ShoppingList,
  type WishlistItem,
} from '@indenance/core';
import {
  NewTransactionModal,
  NewCreditModal,
  NewShoppingListModal,
  NewBudgetModal,
  NewPlannedTransactionModal,
  NewWishlistItemModal,
  PurchaseListModal,
  PurchaseWishlistItemModal,
} from '@/components/modals';

export function DashboardPage() {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [listTemplate, setListTemplate] = useState<ShoppingList | null>(null);
  const [purchaseList, setPurchaseList] = useState<ShoppingList | null>(null);
  const [purchaseItem, setPurchaseItem] = useState<WishlistItem | null>(null);
  const { income, expenses } = useTransactionsQuery();
  useBudgetsQuery();

  const handleFabAction = useCallback((actionId: string) => {
    setListTemplate(null);
    setActiveModal(actionId);
  }, []);

  const handleCreateFromList = useCallback((list: ShoppingList) => {
    setListTemplate(list);
    setActiveModal('shopping');
  }, []);

  const handleApproveList = useCallback((list: ShoppingList) => {
    setPurchaseList(list);
    setActiveModal('purchaseList');
  }, []);

  const handlePurchaseItem = useCallback((item: WishlistItem) => {
    setPurchaseItem(item);
    setActiveModal('purchaseWishlistItem');
  }, []);

  const handleModalChange = useCallback((open: boolean) => {
    if (!open) setActiveModal(null);
  }, []);

  return (
    <div className="pb-24 lg:pb-6">
      {/* Header greeting */}
      <div className="mb-6">
        <p className="text-sm text-text-muted">Buenas tardes</p>
        <h1 className="font-display text-2xl text-text">Tu dashboard</h1>
      </div>

      {/* Balance */}
      <div className="mb-6 animate-fade-in">
        <BalanceCard />
      </div>

      {/* Quick stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 animate-fade-in stagger-1">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-success-100 dark:bg-success-900/30">
              <TrendingUp className="h-3.5 w-3.5 text-success-600" />
            </div>
            <p className="text-xs font-medium text-text-muted">Ingresos</p>
          </div>
          <p className="mt-2 font-display text-xl text-text">
            ${formatAmount(income)}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-text-muted">este mes</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-danger-100 dark:bg-danger-900/30">
              <TrendingDown className="h-3.5 w-3.5 text-danger-600" />
            </div>
            <p className="text-xs font-medium text-text-muted">Gastos</p>
          </div>
          <p className="mt-2 font-display text-xl text-text">
            ${formatAmount(expenses)}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-text-muted">este mes</p>
        </div>
      </div>

      {/* Charts */}
      <div className="mb-6 space-y-4">
        <SpendingChart />
        <CategoryBreakdown />
      </div>

      {/* Budgets */}
      <div className="mb-6 animate-fade-in stagger-3">
        <BudgetProgress onCreateBudget={() => setActiveModal('budget')} />
      </div>

      {/* Shopping lists and wishlist */}
      <div className="mb-6 space-y-4 animate-fade-in stagger-3">
        <ShoppingListsSection
          onCreate={() => {
            setListTemplate(null);
            setActiveModal('shopping');
          }}
          onCreateFromList={handleCreateFromList}
          onApprove={handleApproveList}
        />
        <WishlistSection onPurchase={handlePurchaseItem} />
      </div>

      {/* Recent transactions */}
      <div className="animate-fade-in stagger-4">
        <RecentTransactions />
      </div>

      {/* FAB */}
      <FloatingActionButton onAction={handleFabAction} />

      {/* Modals */}
      <NewTransactionModal
        open={activeModal === 'transaction'}
        onOpenChange={handleModalChange}
      />
      <NewCreditModal
        open={activeModal === 'credit'}
        onOpenChange={handleModalChange}
      />
      <NewShoppingListModal
        key={listTemplate?.id ?? 'new'}
        open={activeModal === 'shopping'}
        onOpenChange={handleModalChange}
        template={listTemplate}
      />
      <NewWishlistItemModal
        open={activeModal === 'wishlist'}
        onOpenChange={handleModalChange}
      />
      <PurchaseListModal
        key={purchaseList?.id ?? 'none'}
        list={purchaseList}
        open={activeModal === 'purchaseList'}
        onOpenChange={handleModalChange}
      />
      <PurchaseWishlistItemModal
        key={purchaseItem?.id ?? 'none'}
        item={purchaseItem}
        open={activeModal === 'purchaseWishlistItem'}
        onOpenChange={handleModalChange}
      />
      <NewBudgetModal
        open={activeModal === 'budget'}
        onOpenChange={handleModalChange}
      />
      <NewPlannedTransactionModal
        open={activeModal === 'planned'}
        onOpenChange={handleModalChange}
      />
    </div>
  );
}
