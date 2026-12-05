import type { IsoDate } from './common';

export interface ShoppingListResponse {
  id: string;
  name: string;
  favorite: boolean;
  tenantId: string;
  deletedAt: IsoDate | null;
  purchasedAt: IsoDate | null;
}

export interface ShoppingListItemResponse {
  id: string;
  name: string;
  quantity: number;
  isPurchased: boolean;
  shoppingListId: string;
  categoryId: string | null;
  price: number | null;
}

export interface ShoppingListWithItemsResponse extends ShoppingListResponse {
  items: ShoppingListItemResponse[];
}

export interface CreateShoppingListPayload {
  name: string;
  favorite?: boolean;
  items?: CreateShoppingListItemPayload[];
}

export type UpdateShoppingListPayload = Partial<CreateShoppingListPayload>;

export interface CreateShoppingListItemPayload {
  name: string;
  quantity?: number;
  price?: number;
  categoryId?: string;
}

export interface UpdateShoppingListItemPayload {
  name?: string;
  quantity?: number;
  price?: number;
  categoryId?: string;
  isPurchased?: boolean;
}

export interface PurchaseShoppingListPayload {
  accountId: string;
  categoryId?: string;
  favorite?: boolean;
}
