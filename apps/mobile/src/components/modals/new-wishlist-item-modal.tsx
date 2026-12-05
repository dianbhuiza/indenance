import { Heart } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';

import { useToast } from '@/components/toast';
import { Button, Dialog, DialogHeader, Input, Select } from '@/components/ui';
import {
  getApiErrorMessage,
  useCategoriesQuery,
  useCreateWishlistItemMutation,
} from '@indenance/core';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function NewWishlistItemModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const theme = useTheme();
  const toast = useToast();
  const { data: categories = [] } = useCategoriesQuery({ enabled: open });
  const createItem = useCreateWishlistItemMutation();

  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const close = () => {
    setName('');
    setUrl('');
    setPrice('');
    setCategoryId('');
    onClose();
  };

  const onSubmit = async () => {
    if (!name.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }
    setIsSubmitting(true);
    try {
      await createItem.mutateAsync({
        name: name.trim(),
        ...(url.trim() ? { url: url.trim() } : {}),
        ...(price ? { price: Number(price) } : {}),
        ...(categoryId ? { categoryId } : {}),
      });
      toast.success('Agregado a la wishlist');
      close();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al agregar a la wishlist'));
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
        title="Agregar a wishlist"
        description="Guarda algo que quieras comprar"
        onClose={close}
      />
      <View style={{ gap: spacing.lg }}>
        <Input
          label="Nombre"
          placeholder="Ej. Auriculares"
          value={name}
          onChangeText={setName}
        />
        <Input
          label="Link donde comprarlo"
          placeholder="https://..."
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
        />
        <Input
          label="Precio"
          keyboardType="numeric"
          placeholder="0"
          value={price}
          onChangeText={setPrice}
        />
        <Select
          label="Categoría"
          value={categoryId}
          onValueChange={setCategoryId}
          options={[
            { label: 'Sin categoría', value: '' },
            ...categories.map((category: { id: string; name: string }) => ({
              label: category.name,
              value: category.id,
            })),
          ]}
        />
        <Button size="lg" loading={isSubmitting} onPress={onSubmit}>
          Agregar
        </Button>
      </View>
    </Dialog>
  );
}
