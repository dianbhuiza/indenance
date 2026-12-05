import { Plus, ShoppingCart, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import {
  Button,
  Dialog,
  DialogHeader,
  Input,
  Select,
  SwitchRow,
} from '@/components/ui';
import {
  formatAmount,
  getApiErrorMessage,
  toDateString,
  useCategoriesQuery,
  useCreateShoppingListMutation,
  useShoppingListsQuery,
  type ShoppingList,
} from '@indenance/core';
import { fonts, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

interface DraftItem {
  key: string;
  name: string;
  quantity: string;
  price: string;
  categoryId: string;
}

let keyCounter = 0;

function newItem(): DraftItem {
  return { key: `item-${keyCounter++}`, name: '', quantity: '1', price: '', categoryId: '' };
}

function copyName(list: ShoppingList): string {
  return `copia de ${list.name} ${toDateString(new Date())}`;
}

function toDraft(item: ShoppingList['items'][number]): DraftItem {
  return {
    key: `item-${keyCounter++}`,
    name: item.name,
    quantity: String(item.quantity),
    price: item.price === null ? '' : String(item.price),
    categoryId: item.categoryId ?? '',
  };
}

export function NewShoppingListModal({
  open,
  onClose,
  template,
}: {
  open: boolean;
  onClose: () => void;
  template?: ShoppingList | null;
}) {
  const theme = useTheme();
  const toast = useToast();
  const source = template ?? null;
  const { data: favorites = [] } = useShoppingListsQuery(undefined, {
    enabled: open,
  });
  const { data: categories = [] } = useCategoriesQuery({ enabled: open });
  const createList = useCreateShoppingListMutation();

  const [name, setName] = useState(() => (source ? copyName(source) : ''));
  const [favorite, setFavorite] = useState(() => source?.favorite ?? false);
  const [items, setItems] = useState<DraftItem[]>(() =>
    source?.items.length ? source.items.map(toDraft) : [newItem()],
  );
  const [selectedFavorite, setSelectedFavorite] = useState(() => source?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const applyFavorite = (id: string) => {
    setSelectedFavorite(id);
    const list = favorites.find((entry) => entry.id === id);
    if (!list) return;
    setName(copyName(list));
    setFavorite(list.favorite);
    setItems(list.items.length ? list.items.map(toDraft) : [newItem()]);
  };

  const close = () => {
    setName('');
    setFavorite(false);
    setItems([newItem()]);
    setSelectedFavorite('');
    setError(null);
    onClose();
  };

  const updateItem = (key: string, patch: Partial<DraftItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  };

  const onSubmit = async () => {
    if (!name.trim()) {
      setError('El nombre de la lista es obligatorio.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await createList.mutateAsync({
        name: name.trim(),
        favorite,
        items: items
          .filter((item) => item.name.trim())
          .map((item) => ({
            name: item.name.trim(),
            quantity: Math.max(1, Number(item.quantity) || 1),
            ...(item.price ? { price: Number(item.price) } : {}),
            ...(item.categoryId ? { categoryId: item.categoryId } : {}),
          })),
      });
      toast.success('Lista de compra creada');
      close();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al crear la lista'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const favoriteOptions = favorites
    .filter((list) => list.favorite)
    .map((list) => ({ label: list.name, value: list.id }));

  const categoryOptions = categories.map((category: { id: string; name: string }) => ({
    label: category.name,
    value: category.id,
  }));

  const estimated = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0,
  );

  return (
    <Dialog open={open} onClose={close}>
      <DialogHeader
        icon={ShoppingCart}
        iconColor="#ea580c"
        iconBg="rgba(249,115,22,0.16)"
        title="Nueva lista de compra"
        description="Crea una lista desde cero o desde una favorita"
        onClose={close}
      />

      <View style={styles.form}>
        {favoriteOptions.length > 0 && (
          <Select
            label="Partir de una favorita"
            value={selectedFavorite}
            onValueChange={applyFavorite}
            options={[{ label: 'Ninguna', value: '' }, ...favoriteOptions]}
          />
        )}

        <Input
          label="Nombre de la lista"
          placeholder="Ej. Compra semanal"
          value={name}
          onChangeText={setName}
          error={error ?? undefined}
        />

        <SwitchRow
          label="Guardar como favorita"
          checked={favorite}
          onCheckedChange={setFavorite}
        />

        <View style={styles.itemsHeader}>
          <Text style={[styles.itemsLabel, { color: theme.text }]}>Artículos</Text>
          <Pressable
            hitSlop={8}
            onPress={() => setItems((prev) => [...prev, newItem()])}
            style={styles.addButton}
            accessibilityRole="button"
          >
            <Plus size={14} color={theme.primary[600]} />
            <Text style={[styles.addText, { color: theme.primary[600] }]}>Agregar</Text>
          </Pressable>
        </View>

        <View style={styles.items}>
          {items.map((item) => (
            <View key={item.key} style={[styles.itemRow, { borderColor: theme.border }]}>
              <Input
                containerStyle={styles.itemName}
                placeholder="Artículo"
                value={item.name}
                onChangeText={(value) => updateItem(item.key, { name: value })}
              />
              <Input
                containerStyle={styles.itemQty}
                placeholder="1"
                keyboardType="numeric"
                value={item.quantity}
                onChangeText={(value) => updateItem(item.key, { quantity: value })}
              />
              <Input
                containerStyle={styles.itemPrice}
                placeholder="$0"
                keyboardType="numeric"
                value={item.price}
                onChangeText={(value) => updateItem(item.key, { price: value })}
              />
              <View style={styles.itemFooter}>
                <View style={styles.categorySelect}>
                  <Select
                    placeholder="Sin categoría"
                    value={item.categoryId}
                    onValueChange={(value) => updateItem(item.key, { categoryId: value })}
                    options={[{ label: 'Sin categoría', value: '' }, ...categoryOptions]}
                  />
                </View>
                <Pressable
                  hitSlop={8}
                  onPress={() =>
                    setItems((prev) => prev.filter((entry) => entry.key !== item.key))
                  }
                  style={styles.removeButton}
                  accessibilityLabel="Quitar artículo"
                >
                  <X size={16} color={theme.textMuted} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        <Text style={[styles.estimated, { color: theme.textMuted }]}>
          Estimado: ${formatAmount(estimated)}
        </Text>

        <Button size="lg" loading={isSubmitting} onPress={onSubmit}>
          Crear lista
        </Button>
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  itemsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  itemsLabel: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  items: {
    gap: spacing.sm,
  },
  itemRow: {
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: spacing.sm,
  },
  itemName: {
    flex: 1,
  },
  itemQty: {
    width: 56,
  },
  itemPrice: {
    width: 84,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categorySelect: {
    flex: 1,
  },
  removeButton: {
    paddingHorizontal: 4,
  },
  estimated: {
    textAlign: 'right',
    fontSize: 12,
    fontFamily: fonts.medium,
  },
});
