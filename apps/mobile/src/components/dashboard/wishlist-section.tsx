import {
  formatAmount,
  formatDayMonth,
  useDeleteWishlistItemMutation,
  useWishlistQuery,
  type WishlistItem,
} from '@indenance/core';
import { Check, ExternalLink, Heart, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { Section } from '@/components/dashboard/section';
import { fonts, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function WishlistSection({
  onPurchase,
}: {
  onPurchase: (item: WishlistItem) => void;
}) {
  const theme = useTheme();
  const toast = useToast();
  const { data: items = [] } = useWishlistQuery();
  const removeItem = useDeleteWishlistItemMutation();

  const remove = (id: string) => {
    removeItem.mutate(id, {
      onError: (error) => toast.error(String(error)),
    });
  };

  return (
    <Section
      title="Wishlist"
      action={
        <Text style={[styles.count, { color: theme.textMuted }]}>
          {items.length} artículos
        </Text>
      }
    >
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Heart size={28} color={theme.violet[600]} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            Tu wishlist está vacía
          </Text>
          <Text style={[styles.emptyHint, { color: theme.textMuted }]}>
            Usa el botón + para agregar algo que quieras comprar
          </Text>
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {items.map((item) => (
            <View
              key={item.id}
              style={[
                styles.row,
                { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
              ]}
            >
              <View style={styles.rowText}>
                <Text
                  style={[
                    styles.rowTitle,
                    {
                      color: item.isPurchased ? theme.textMuted : theme.text,
                      textDecorationLine: item.isPurchased ? 'line-through' : 'none',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <View style={styles.meta}>
                  {item.price !== null ? (
                    <Text style={[styles.metaText, { color: theme.textMuted }]}>
                      ${formatAmount(item.price)}
                    </Text>
                  ) : null}
                  {item.url ? (
                    <Pressable
                      hitSlop={6}
                      onPress={() => void Linking.openURL(item.url as string)}
                      accessibilityRole="link"
                      style={styles.linkButton}
                    >
                      <ExternalLink size={12} color={theme.primary[600]} />
                      <Text style={[styles.metaText, { color: theme.primary[600] }]}>
                        Ver link
                      </Text>
                    </Pressable>
                  ) : null}
                  {item.isPurchased && item.purchasedAt ? (
                    <View style={styles.purchased}>
                      <Check size={12} color={theme.success[600]} />
                      <Text style={[styles.metaText, { color: theme.success[600] }]}>
                        Comprado {formatDayMonth(item.purchasedAt)}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
              {!item.isPurchased ? (
                <View style={styles.actions}>
                  <Pressable
                    hitSlop={8}
                    onPress={() => onPurchase(item)}
                    disabled={item.price === null}
                    accessibilityRole="button"
                    style={[
                      styles.buy,
                      { backgroundColor: theme.violet[100], opacity: item.price === null ? 0.5 : 1 },
                    ]}
                  >
                    <Text style={[styles.buyText, { color: theme.violet[700] }]}>
                      Comprar
                    </Text>
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    onPress={() => remove(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Eliminar ${item.name}`}
                  >
                    <Trash2 size={15} color={theme.textMuted} />
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  count: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  emptyHint: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaText: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  purchased: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  buy: {
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  buyText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
});
