import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateAccountPayload,
  UpdateAccountPayload,
} from '@indenance/contracts';
import { api } from '../api/client';
import { useIsAuthenticated } from '../auth/session';
import type { Account } from '../types';
import { queryKeys } from './keys';
import type { QueryToggle } from './options';

async function fetchAccounts(): Promise<Account[]> {
  const { data } = await api.get<Account[]>('/accounts');
  return data;
}

async function createAccount(
  payload: CreateAccountPayload,
): Promise<Account> {
  const { data } = await api.post<Account>('/accounts', payload);
  return data;
}

async function updateAccount(args: {
  id: string;
  payload: UpdateAccountPayload;
}): Promise<Account> {
  const { data } = await api.patch<Account>(
    `/accounts/${args.id}`,
    args.payload,
  );
  return data;
}

export function useAccountsQuery(toggle?: QueryToggle) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: queryKeys.accounts,
    queryFn: fetchAccounts,
    enabled: isAuthenticated && (toggle?.enabled ?? true),
  });
}

export function useCreateAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
  });
}

export function useUpdateAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
  });
}
