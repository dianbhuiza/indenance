import type { IsoDate } from './common';

export interface WishlistItemResponse {
  id: string;
  name: string;
  url: string | null;
  price: number | null;
  isPurchased: boolean;
  purchasedAt: IsoDate | null;
  categoryId: string | null;
  tenantId: string;
}

export interface CreateWishlistItemPayload {
  name: string;
  url?: string;
  price?: number;
  categoryId?: string;
}

export type UpdateWishlistItemPayload = Partial<CreateWishlistItemPayload>;

export interface PurchaseWishlistItemPayload {
  accountId: string;
}
