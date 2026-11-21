export type CategoryIconKey =
  | 'ShoppingCart'
  | 'Car'
  | 'Clapperboard'
  | 'Pill'
  | 'Smartphone'
  | 'GraduationCap'
  | 'House'
  | 'Pin'
  | 'Wallet'
  | 'Laptop'
  | 'Tag';

export interface CategoryResponse {
  id: string;
  name: string;
  tenantId: string;
  icon: CategoryIconKey;
  color: string;
}
