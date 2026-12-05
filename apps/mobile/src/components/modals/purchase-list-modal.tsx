import { ShoppingCart } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import {
  Button,
  Dialog,
  DialogHeader,
  Select,
  SwitchRow,
} from '@/components/ui';
import {
  formatAmount,
  getApiErrorMessage,
  useAccountsQuery,
  usePurchaseShoppingListMutation,
  type ShoppingList,
} from '@indenance/core';
import { fonts, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function PurchaseListModal({
  list,
  open,
  onClose,
}: {
  list: ShoppingList | null;
  open: boolean;
  onClose: () => void;
}) {
  const theme = useTheme();
  const toast = useToast();
  const { data: accounts = [] } = useAccountsQuery({ enabled: open });
  const purchase = usePurchaseShoppingListMutation();
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [favoriteOverride, setFavoriteOverride] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const accountId = selectedAccountId || accounts[0]?.id || '';
  const favorite = favoriteOverride ?? list?.favorite ?? false;

  const close = () => {
    setSelectedAccountId('');
    setFavoriteOverride(null);
    onClose();
  };

  const total =
    list?.items.reduce(
      (sum, item) => sum + (item.isPurchased ? (item.price ?? 0) * item.quantity : 0),
      0,
    ) ?? 0;

  const onSubmit = async () => {
    if (!list || !accountId) return;
    setIsSubmitting(true);
    try {
      await purchase.mutateAsync({ id: list.id, payload: { accountId, favorite } });
      toast.success('Compra aprobada');
      close();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al aprobar la compra'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={close}>
      <DialogHeader
        icon={ShoppingCart}
        iconColor={theme.success[600]}
        iconBg={theme.success[100]}
        title="Aprobar compra"
        description={`${list?.name ?? ''} · $${formatAmount(total)}`}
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
        <SwitchRow
          label="Guardar lista como favorita"
          checked={favorite}
          onCheckedChange={setFavoriteOverride}
        />
        <Text style={{ color: theme.textMuted, fontSize: 12, fontFamily: fonts.regular }}>
          Se creará una transacción con los artículos marcados.
        </Text>
        <Button size="lg" loading={isSubmitting} onPress={onSubmit} disabled={!accountId}>
          Aprobar compra
        </Button>
      </View>
    </Dialog>
  );
}
