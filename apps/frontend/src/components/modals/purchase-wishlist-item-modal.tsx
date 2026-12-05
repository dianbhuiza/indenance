import { useState } from 'react';
import { Dialog, Button, Select } from '@/components/ui';
import { X, Heart } from 'lucide-react';
import {
  formatAmount,
  getApiErrorMessage,
  useAccountsQuery,
  usePurchaseWishlistItemMutation,
  type WishlistItem,
} from '@indenance/core';

interface PurchaseWishlistItemModalProps {
  item: WishlistItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurchaseWishlistItemModal({
  item,
  open,
  onOpenChange,
}: PurchaseWishlistItemModalProps) {
  const { data: accounts = [] } = useAccountsQuery({ enabled: open });
  const purchase = usePurchaseWishlistItemMutation();
  const [selectedAccountId, setSelectedAccountId] = useState('');

  const accountId = selectedAccountId || accounts[0]?.id || '';

  const close = () => {
    setSelectedAccountId('');
    onOpenChange(false);
  };

  const submit = async () => {
    if (!item || !accountId) return;
    try {
      await purchase.mutateAsync({ id: item.id, payload: { accountId } });
      close();
    } catch (err: unknown) {
      alert(getApiErrorMessage(err, 'Error al comprar el artículo'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-100 dark:bg-pink-900/30">
                <Heart className="h-5 w-5 text-pink-600" />
              </div>
              <div>
                <Dialog.Title>Comprar de wishlist</Dialog.Title>
                <Dialog.Description>
                  {item?.name ?? ''} · ${formatAmount(item?.price ?? 0)}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-surface-raised hover:text-text transition-colors">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Cuenta</label>
              <Select value={accountId} onValueChange={setSelectedAccountId}>
                <Select.Trigger className="w-full">
                  <Select.Value placeholder="Selecciona una cuenta" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Popup>
                      {accounts.map((account) => (
                        <Select.Item key={account.id} value={account.id}>
                          {account.name}
                        </Select.Item>
                      ))}
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select>
            </div>
            <Button
              type="button"
              className="w-full"
              loading={purchase.isPending}
              disabled={!accountId || !item?.price}
              onClick={submit}
            >
              Marcar como comprado
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog>
  );
}

export default PurchaseWishlistItemModal;
