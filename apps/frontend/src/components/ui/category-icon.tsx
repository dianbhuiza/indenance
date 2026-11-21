import clsx from 'clsx';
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
  type LucideIcon,
} from 'lucide-react';
import type { CategoryIconKey } from '@indenance/core';
import {
  CATEGORY_FALLBACK_COLOR,
  CATEGORY_FALLBACK_ICON,
  getContrastTextColor,
} from '@indenance/core';

const ICONS: Record<CategoryIconKey, LucideIcon> = {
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
  className?: string;
}

export function CategoryIcon({
  icon = CATEGORY_FALLBACK_ICON,
  color = CATEGORY_FALLBACK_COLOR,
  size = 20,
  className,
}: CategoryIconProps) {
  const Icon = ICONS[icon ?? CATEGORY_FALLBACK_ICON] ?? Tag;
  const background = color ?? CATEGORY_FALLBACK_COLOR;
  const stroke = getContrastTextColor(background);

  return (
    <div
      className={clsx('flex items-center justify-center rounded-xl', className)}
      style={{ backgroundColor: background }}
    >
      <Icon size={size} color={stroke} strokeWidth={2} />
    </div>
  );
}
