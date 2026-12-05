import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateWishlistItemPayload,
  PurchaseWishlistItemPayload,
  UpdateWishlistItemPayload,
} from '@indenance/contracts';
import { api } from '../api/client';
import { useIsAuthenticated } from '../auth/session';
import type { WishlistItem } from '../types';
import { queryKeys } from './keys';
import type { QueryToggle } from './options';

export function useWishlistQuery(toggle?: QueryToggle) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: queryKeys.wishlist,
    queryFn: async (): Promise<WishlistItem[]> => {
      const { data } = await api.get<WishlistItem[]>('/wishlist');
      return data;
    },
    enabled: isAuthenticated && (toggle?.enabled ?? true),
  });
}

export function useCreateWishlistItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateWishlistItemPayload): Promise<WishlistItem> => {
      const { data } = await api.post<WishlistItem>('/wishlist', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
    },
  });
}

export function useUpdateWishlistItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: {
      id: string;
      payload: UpdateWishlistItemPayload;
    }): Promise<WishlistItem> => {
      const { data } = await api.patch<WishlistItem>(
        `/wishlist/${variables.id}`,
        variables.payload,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
    },
  });
}

export function useDeleteWishlistItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<WishlistItem> => {
      const { data } = await api.delete<WishlistItem>(`/wishlist/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
    },
  });
}

export function usePurchaseWishlistItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: {
      id: string;
      payload: PurchaseWishlistItemPayload;
    }): Promise<WishlistItem> => {
      const { data } = await api.post<WishlistItem>(
        `/wishlist/${variables.id}/purchase`,
        variables.payload,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions });
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
  });
}
