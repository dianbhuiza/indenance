import type { CategoryIconKey } from '@indenance/core';
import {
  CATEGORY_FALLBACK_COLOR,
  CATEGORY_FALLBACK_ICON,
  getContrastTextColor,
} from '@indenance/core';
import {
  Car,
  Clapperboard,
  GraduationCap,
  House,
  Laptop,
  Pill,
  Pin,
  ShoppingCart,
  Smartphone,
  Tag,
  Wallet,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconType } from '@/components/ui/dialog';
import { radius } from '@/theme/tokens';

const ICONS: Record<CategoryIconKey, IconType> = {
  ShoppingCart,
  Car,
  Clapperboard,
  Pill,
  Smartphone,
  GraduationCap,
  House,
  Pin,
  Wallet,
  Laptop,
  Tag,
};

interface CategoryIconProps {
  icon?: CategoryIconKey | null;
  color?: string | null;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function CategoryIcon({
  icon = CATEGORY_FALLBACK_ICON,
  color = CATEGORY_FALLBACK_COLOR,
  size = 20,
  style,
}: CategoryIconProps) {
  const Icon = ICONS[icon ?? CATEGORY_FALLBACK_ICON] ?? Tag;
  const background = color ?? CATEGORY_FALLBACK_COLOR;
  const stroke = getContrastTextColor(background);

  return (
    <View style={[styles.tile, { backgroundColor: background }, style]}>
      <Icon size={size} color={stroke} strokeWidth={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
