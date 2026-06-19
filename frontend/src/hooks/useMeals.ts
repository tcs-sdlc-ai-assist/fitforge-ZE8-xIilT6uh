import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { MealLog } from '@/types/api';
import { getMeals, createMeal, updateMealItems } from '@/api/meals';
import type { CreateMealData, UpdateMealItemsData } from '@/api/meals';

export function useMeals(date?: string) {
  return useQuery<MealLog[]>({
    queryKey: ['meals', date],
    queryFn: () => getMeals(date),
  });
}

export function useCreateMeal() {
  const queryClient = useQueryClient();

  return useMutation<MealLog, Error, CreateMealData>({
    mutationFn: createMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });
}

export function useUpdateMealItems() {
  const queryClient = useQueryClient();

  return useMutation<
    MealLog,
    Error,
    { id: string; data: UpdateMealItemsData }
  >({
    mutationFn: ({ id, data }) => updateMealItems(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });
}
