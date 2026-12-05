import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateShoppingListPayload,
  PurchaseShoppingListPayload,
  UpdateShoppingListPayload,
} from '@indenance/contracts';
import { api } from '../api/client';
import { useIsAuthenticated } from '../auth/session';
import type { ShoppingList } from '../types';
import { queryKeys } from './keys';
import type { QueryToggle } from './options';

export type ShoppingListStatus = 'OPEN' | 'PURCHASED';

export function useShoppingListsQuery(
  status?: ShoppingListStatus,
  toggle?: QueryToggle,
) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: status ? [...queryKeys.shoppingLists, status] : queryKeys.shoppingLists,
    queryFn: async (): Promise<ShoppingList[]> => {
      const { data } = await api.get<ShoppingList[]>('/shopping-lists', {
        params: status ? { status } : undefined,
      });
      return data;
    },
    enabled: isAuthenticated && (toggle?.enabled ?? true),
  });
}

export function useCreateShoppingListMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateShoppingListPayload): Promise<ShoppingList> => {
      const { data } = await api.post<ShoppingList>('/shopping-lists', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.shoppingLists });
    },
  });
}

export function useUpdateShoppingListMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: {
      id: string;
      payload: UpdateShoppingListPayload;
    }): Promise<ShoppingList> => {
      const { data } = await api.patch<ShoppingList>(
        `/shopping-lists/${variables.id}`,
        variables.payload,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.shoppingLists });
    },
  });
}

export function usePurchaseShoppingListMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: {
      id: string;
      payload: PurchaseShoppingListPayload;
    }): Promise<ShoppingList> => {
      const { data } = await api.post<ShoppingList>(
        `/shopping-lists/${variables.id}/purchase`,
        variables.payload,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.shoppingLists });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions });
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
  });
}
