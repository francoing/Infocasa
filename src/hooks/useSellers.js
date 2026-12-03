import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sellersApi } from '../api/sellers';
import { mapSeller } from './sellers.helpers';

const KEY = ['sellers'];

/** Vendedores de la inmobiliaria: reciben las consultas en ciclo (spec dashboard/sellers). */
export const useSellers = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: KEY,
    enabled,
    queryFn: async () => {
      const res = await sellersApi.list();
      return (res?.data ?? []).map(mapSeller);
    },
  });

const useSellerMutation = (mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
};

export const useCreateSeller = () => useSellerMutation((data) => sellersApi.create(data));
export const useUpdateSeller = () => useSellerMutation(({ id, ...data }) => sellersApi.update(id, data));
export const useDeleteSeller = () => useSellerMutation((id) => sellersApi.remove(id));
