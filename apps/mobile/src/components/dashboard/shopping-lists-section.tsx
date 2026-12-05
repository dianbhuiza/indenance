import {
  formatAmount,
  formatDayMonth,
  useShoppingListsQuery,
  type ShoppingList,
} from '@indenance/core';
import { ArrowRight, Check, ShoppingCart, Star } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SegmentedControl } from '@/components/ui';
import { Section } from '@/components/dashboard/section';
import { fonts, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tab = 'OPEN' | 'PURCHASED';

export function ShoppingListsSection({
  onCreate,
  onCreateFromList,
  onApprove,
}: {
  onCreate: () => void;
  onCreateFromList: (list: ShoppingList) => void;
  onApprove: (list: ShoppingList) => void;
}) {
  const theme = useTheme();
  const [tab, setTab] = useState<Tab>('OPEN');
  const openLists = useShoppingListsQuery('OPEN');
  const purchasedLists = useShoppingListsQuery('PURCHASED');

  const lists = tab === 'OPEN' ? (openLists.data ?? []) : (purchasedLists.data ?? []);
  const favorites = [...(openLists.data ?? []), ...(purchasedLists.data ?? [])].filter(
    (list) => list.favorite,
  );

  return (
    <View style={{ gap: spacing.lg }}>
      <Section
        title="Compras"
        action={
          <Pressable hitSlop={8} onPress={onCreate} accessibilityRole="button">
            <Text style={{ color: theme.primary[600], fontSize: 12, fontFamily: fonts.medium }}>
              Nueva lista
            </Text>
          </Pressable>
        }
      >
        <SegmentedControl
          value={tab}
          onValueChange={setTab}
          options={[
            { label: 'Pendientes', value: 'OPEN' },
            { label: 'Historial', value: 'PURCHASED' },
          ]}
        />

        {lists.length === 0 ? (
          <View style={styles.empty}>
            <ShoppingCart size={28} color={theme.accent[600]} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {tab === 'OPEN' ? 'Sin listas pendientes' : 'Sin compras registradas'}
            </Text>
            {tab === 'OPEN' ? (
              <Pressable onPress={onCreate} accessibilityRole="button">
                <Text style={[styles.link, { color: theme.primary[600] }]}>
                  Crear una lista
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {lists.map((list) => {
              const total = list.items.reduce(
                (sum, item) => sum + (item.price ?? 0) * item.quantity,
                0,
              );
              return (
                <View
                  key={list.id}
                  style={[
                    styles.row,
                    {
                      backgroundColor: theme.surfaceRaised,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View style={styles.rowText}>
                    <View style={styles.titleRow}>
                      <Text style={[styles.rowTitle, { color: theme.text }]} numberOfLines={1}>
                        {list.name}
                      </Text>
                      {list.favorite ? (
                        <Star size={14} color={theme.warning[600]} fill={theme.warning[400]} />
                      ) : null}
                    </View>
                    <Text style={[styles.rowMeta, { color: theme.textMuted }]}>
                      {list.items.length} artículos · ${formatAmount(total)}
                      {list.purchasedAt ? ` · ${formatDayMonth(list.purchasedAt)}` : ''}
                    </Text>
                  </View>
                  {tab === 'OPEN' ? (
                    <Pressable
                      hitSlop={8}
                      onPress={() => onApprove(list)}
                      accessibilityRole="button"
                      accessibilityLabel={`Aprobar ${list.name}`}
                      style={[
                        styles.approve,
                        { backgroundColor: theme.success[100] },
                      ]}
                    >
                      <Check size={14} color={theme.success[700]} />
                      <Text style={[styles.approveText, { color: theme.success[700] }]}>
                        Aprobar
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </Section>

      <Section title="Favoritas">
        {favorites.length === 0 ? (
          <Text style={[styles.favoriteEmpty, { color: theme.textMuted }]}>
            Marca una lista como favorita para reutilizarla
          </Text>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {favorites.map((list) => (
              <Pressable
                key={list.id}
                onPress={() => onCreateFromList(list)}
                accessibilityRole="button"
                style={[
                  styles.row,
                  {
                    backgroundColor: theme.surfaceRaised,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]} numberOfLines={1}>
                    {list.name}
                  </Text>
                  <Text style={[styles.rowMeta, { color: theme.textMuted }]}>
                    {list.items.length} artículos
                  </Text>
                </View>
                <ArrowRight size={16} color={theme.primary[600]} />
              </Pressable>
            ))}
          </View>
        )}
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  link: {
    fontSize: 12,
    fontFamily: fonts.medium,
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
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rowTitle: {
    flexShrink: 1,
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  rowMeta: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  approve: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  approveText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  favoriteEmpty: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: fonts.regular,
    paddingVertical: spacing.md,
  },
});
