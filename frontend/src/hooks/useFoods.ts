import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { searchFoods, createCustomFood } from '@/api/foods';
import type { SearchFoodsResponse } from '@/api/foods';

export function useSearchFoods(query: string) {
  return useQuery<SearchFoodsResponse>({
    queryKey: ['foods', 'search', query],
    queryFn: () => searchFoods(query),
    enabled: query.length >= 2,
  });
}

export function useCreateCustomFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCustomFood,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foods'] });
    },
  });
}
