import { Heart } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';

import { useToast } from '@/components/toast';
import { Button, Dialog, DialogHeader, Select } from '@/components/ui';
import {
  formatAmount,
  getApiErrorMessage,
  useAccountsQuery,
  usePurchaseWishlistItemMutation,
  type WishlistItem,
} from '@indenance/core';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function PurchaseWishlistItemModal({
  item,
  open,
  onClose,
}: {
  item: WishlistItem | null;
  open: boolean;
  onClose: () => void;
}) {
  const theme = useTheme();
  const toast = useToast();
  const { data: accounts = [] } = useAccountsQuery({ enabled: open });
  const purchase = usePurchaseWishlistItemMutation();
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const accountId = selectedAccountId || accounts[0]?.id || '';

  const close = () => {
    setSelectedAccountId('');
    onClose();
  };

  const onSubmit = async () => {
    if (!item || !accountId) return;
    setIsSubmitting(true);
    try {
      await purchase.mutateAsync({ id: item.id, payload: { accountId } });
      toast.success('Artículo marcado como comprado');
      close();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al comprar el artículo'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={close}>
      <DialogHeader
        icon={Heart}
        iconColor={theme.violet[600]}
        iconBg={theme.violet[100]}
        title="Comprar de wishlist"
        description={`${item?.name ?? ''} · $${formatAmount(item?.price ?? 0)}`}
        onClose={close}
      />
      <View style={{ gap: spacing.lg }}>
        <Select
          label="Cuenta"
          value={accountId}
          onValueChange={setSelectedAccountId}
          options={accounts.map((account) => ({
            label: account.name,
            value: account.id,
          }))}
        />
        <Button
          size="lg"
          loading={isSubmitting}
          onPress={onSubmit}
          disabled={!accountId || !item?.price}
        >
          Marcar como comprado
        </Button>
      </View>
    </Dialog>
  );
}
