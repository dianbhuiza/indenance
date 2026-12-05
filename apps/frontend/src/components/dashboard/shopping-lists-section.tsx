import { useState } from 'react';
import { ShoppingCart, Star, Check, ArrowRight } from 'lucide-react';
import {
  formatAmount,
  formatDayMonth,
  useShoppingListsQuery,
  type ShoppingList,
} from '@indenance/core';

interface ShoppingListsSectionProps {
  onCreate: () => void;
  onCreateFromList: (list: ShoppingList) => void;
  onApprove: (list: ShoppingList) => void;
}

type Tab = 'OPEN' | 'PURCHASED';

export function ShoppingListsSection({
  onCreate,
  onCreateFromList,
  onApprove,
}: ShoppingListsSectionProps) {
  const [tab, setTab] = useState<Tab>('OPEN');
  const openLists = useShoppingListsQuery('OPEN');
  const purchasedLists = useShoppingListsQuery('PURCHASED');

  const lists = tab === 'OPEN' ? (openLists.data ?? []) : (purchasedLists.data ?? []);
  const favorites = [...(openLists.data ?? []), ...(purchasedLists.data ?? [])].filter(
    (list) => list.favorite,
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg text-text">Compras</h3>
          <button
            type="button"
            onClick={onCreate}
            className="text-xs font-medium text-primary-600 hover:text-primary-700"
          >
            Nueva lista
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          {([
            ['OPEN', 'Pendientes'],
            ['PURCHASED', 'Historial'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === value
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                  : 'bg-surface-raised text-text-muted hover:text-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {lists.length === 0 ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-100 dark:bg-accent-900/30">
              <ShoppingCart className="h-7 w-7 text-accent-600" />
            </div>
            <p className="text-sm font-medium text-text">
              {tab === 'OPEN' ? 'Sin listas pendientes' : 'Sin compras registradas'}
            </p>
            {tab === 'OPEN' && (
              <button
                type="button"
                onClick={onCreate}
                className="mt-2 text-xs font-medium text-primary-600 hover:text-primary-700"
              >
                Crear una lista
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {lists.map((list) => {
              const total = list.items.reduce(
                (sum, item) => sum + (item.price ?? 0) * item.quantity,
                0,
              );
              return (
                <div
                  key={list.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface-raised p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-text">{list.name}</p>
                      {list.favorite && (
                        <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {list.items.length} artículos · ${formatAmount(total)}
                      {list.purchasedAt && ` · ${formatDayMonth(list.purchasedAt)}`}
                    </p>
                  </div>
                  {tab === 'OPEN' && (
                    <button
                      type="button"
                      onClick={() => onApprove(list)}
                      className="flex shrink-0 items-center gap-1 rounded-lg bg-success-50 px-2.5 py-1.5 text-xs font-medium text-success-700 hover:bg-success-100"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Aprobar
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg text-text">Favoritas</h3>
          <Star className="h-4 w-4 text-amber-500" />
        </div>
        {favorites.length === 0 ? (
          <p className="py-4 text-center text-xs text-text-muted">
            Marca una lista como favorita para reutilizarla
          </p>
        ) : (
          <div className="space-y-2">
            {favorites.map((list) => (
              <button
                key={list.id}
                type="button"
                onClick={() => onCreateFromList(list)}
                className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-raised p-3 text-left hover:border-primary-300"
              >
                <div>
                  <p className="text-sm font-medium text-text">{list.name}</p>
                  <p className="text-xs text-text-muted">{list.items.length} artículos</p>
                </div>
                <ArrowRight className="h-4 w-4 text-primary-600" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
