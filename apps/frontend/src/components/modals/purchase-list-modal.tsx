import { useState } from 'react';
import { Dialog, Button, Select, Checkbox } from '@/components/ui';
import { X, ShoppingCart } from 'lucide-react';
import {
  formatAmount,
  getApiErrorMessage,
  useAccountsQuery,
  usePurchaseShoppingListMutation,
  type ShoppingList,
} from '@indenance/core';

interface PurchaseListModalProps {
  list: ShoppingList | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurchaseListModal({ list, open, onOpenChange }: PurchaseListModalProps) {
  const { data: accounts = [] } = useAccountsQuery({ enabled: open });
  const purchase = usePurchaseShoppingListMutation();
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [favoriteOverride, setFavoriteOverride] = useState<boolean | null>(null);

  const accountId = selectedAccountId || accounts[0]?.id || '';
  const favorite = favoriteOverride ?? list?.favorite ?? false;

  const close = () => {
    setSelectedAccountId('');
    setFavoriteOverride(null);
    onOpenChange(false);
  };

  const total =
    list?.items.reduce(
      (sum, item) => sum + (item.isPurchased ? (item.price ?? 0) * item.quantity : 0),
      0,
    ) ?? 0;

  const submit = async () => {
    if (!list || !accountId) return;
    try {
      await purchase.mutateAsync({ id: list.id, payload: { accountId, favorite } });
      close();
    } catch (err: unknown) {
      alert(getApiErrorMessage(err, 'Error al aprobar la compra'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-100 dark:bg-success-900/30">
                <ShoppingCart className="h-5 w-5 text-success-600" />
              </div>
              <div>
                <Dialog.Title>Aprobar compra</Dialog.Title>
                <Dialog.Description>
                  {list?.name ?? ''} · ${formatAmount(total)}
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

            <Checkbox checked={favorite} onCheckedChange={(value) => setFavoriteOverride(value === true)}>
              Guardar lista como favorita
            </Checkbox>

            <Button
              type="button"
              className="w-full"
              loading={purchase.isPending}
              disabled={!accountId}
              onClick={submit}
            >
              Aprobar compra
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog>
  );
}

export default PurchaseListModal;
