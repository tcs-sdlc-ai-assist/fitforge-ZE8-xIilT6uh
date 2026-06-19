import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Goal } from '@/types/api';
import { getGoal, createGoal, updateGoal } from '@/api/goals';
import type { CreateGoalData, UpdateGoalData } from '@/api/goals';

export function useGoal(userId: string) {
  return useQuery<Goal>({
    queryKey: ['goals', userId],
    queryFn: () => getGoal(userId),
    enabled: !!userId,
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation<Goal, Error, CreateGoalData>({
    mutationFn: createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation<Goal, Error, { id: string; data: UpdateGoalData }>({
    mutationFn: ({ id, data }) => updateGoal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });
}
