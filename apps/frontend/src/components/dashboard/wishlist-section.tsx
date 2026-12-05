import { Heart, ExternalLink, Check, Trash2 } from 'lucide-react';
import {
  formatAmount,
  formatDayMonth,
  useDeleteWishlistItemMutation,
  useWishlistQuery,
  type WishlistItem,
} from '@indenance/core';

interface WishlistSectionProps {
  onPurchase: (item: WishlistItem) => void;
}

export function WishlistSection({ onPurchase }: WishlistSectionProps) {
  const { data: items = [] } = useWishlistQuery();
  const removeItem = useDeleteWishlistItemMutation();

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg text-text">Wishlist</h3>
        <span className="text-xs text-text-muted">{items.length} artículos</span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-100 dark:bg-pink-900/30">
            <Heart className="h-7 w-7 text-pink-600" />
          </div>
          <p className="text-sm font-medium text-text">Tu wishlist está vacía</p>
          <p className="mt-1 text-xs text-text-muted">
            Usa el botón + para agregar algo que quieras comprar
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-raised p-3"
            >
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-medium ${
                    item.isPurchased
                      ? 'text-text-muted line-through'
                      : 'text-text'
                  }`}
                >
                  {item.name}
                </p>
                <div className="mt-1 flex items-center gap-3 text-xs text-text-muted">
                  {item.price !== null && <span>${formatAmount(item.price)}</span>}
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700"
                    >
                      Ver link <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {item.isPurchased && item.purchasedAt && (
                    <span className="inline-flex items-center gap-1 text-success-600">
                      <Check className="h-3 w-3" />
                      Comprado {formatDayMonth(item.purchasedAt)}
                    </span>
                  )}
                </div>
              </div>
              {!item.isPurchased && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onPurchase(item)}
                    disabled={item.price === null}
                    className="rounded-lg bg-pink-50 px-2.5 py-1.5 text-xs font-medium text-pink-700 hover:bg-pink-100 disabled:opacity-50"
                  >
                    Comprar
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem.mutate(item.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-danger-50 hover:text-danger-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
