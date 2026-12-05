import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateCreditPayload, UpdateCreditPayload } from '@indenance/contracts';
import { api } from '../api/client';
import { useIsAuthenticated } from '../auth/session';
import type { Credit, CreditInstallment } from '../types';
import { queryKeys } from './keys';
import type { QueryToggle } from './options';

async function fetchCredits(): Promise<Credit[]> {
  const { data } = await api.get<Credit[]>('/credits');
  return data;
}

async function fetchCredit(id: string): Promise<Credit> {
  const { data } = await api.get<Credit>(`/credits/${id}`);
  return data;
}

async function createCredit(payload: CreateCreditPayload): Promise<Credit> {
  const { data } = await api.post<Credit>('/credits', payload);
  return data;
}

async function updateCredit(args: {
  id: string;
  payload: UpdateCreditPayload;
}): Promise<Credit> {
  const { data } = await api.patch<Credit>(
    `/credits/${args.id}`,
    args.payload,
  );
  return data;
}

async function deleteCredit(id: string): Promise<Credit> {
  const { data } = await api.delete<Credit>(`/credits/${id}`);
  return data;
}

async function payInstallment(args: {
  creditId: string;
  installmentId: string;
}): Promise<CreditInstallment> {
  const { data } = await api.post<CreditInstallment>(
    `/credits/${args.creditId}/installments/${args.installmentId}/pay`,
  );
  return data;
}

function useInvalidateCredits() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.credits });
    void queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    void queryClient.invalidateQueries({ queryKey: queryKeys.transactions });
    void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
  };
}

export function useCreditsQuery(toggle?: QueryToggle) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: queryKeys.credits,
    queryFn: fetchCredits,
    enabled: isAuthenticated && (toggle?.enabled ?? true),
  });
}

export function useCreditQuery(id: string | null) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: queryKeys.credit(id ?? ''),
    queryFn: () => fetchCredit(id as string),
    enabled: isAuthenticated && Boolean(id),
  });
}

export function useCreateCreditMutation() {
  const invalidate = useInvalidateCredits();
  return useMutation({
    mutationFn: createCredit,
    onSuccess: invalidate,
  });
}

export function useUpdateCreditMutation() {
  const invalidate = useInvalidateCredits();
  return useMutation({
    mutationFn: updateCredit,
    onSuccess: invalidate,
  });
}

export function useDeleteCreditMutation() {
  const invalidate = useInvalidateCredits();
  return useMutation({
    mutationFn: deleteCredit,
    onSuccess: invalidate,
  });
}

export function usePayCreditInstallmentMutation() {
  const invalidate = useInvalidateCredits();
  return useMutation({
    mutationFn: payInstallment,
    onSuccess: invalidate,
  });
}
