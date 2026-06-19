import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Plan } from '@/types/api';
import {
  getPlans,
  getPlan,
  createPlan,
  updatePlan,
  duplicatePlan,
} from '@/api/plans';
import type { CreatePlanData, UpdatePlanData } from '@/api/plans';

export function usePlans() {
  return useQuery<Plan[]>({
    queryKey: ['plans'],
    queryFn: getPlans,
  });
}

export function usePlan(id: string) {
  return useQuery<Plan>({
    queryKey: ['plans', id],
    queryFn: () => getPlan(id),
    enabled: !!id,
  });
}

export function useCreatePlan() {
  const queryClient = useQueryClient();

  return useMutation<Plan, Error, CreatePlanData>({
    mutationFn: createPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
  });
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();

  return useMutation<Plan, Error, { id: string; data: UpdatePlanData }>({
    mutationFn: ({ id, data }) => updatePlan(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['plans', variables.id] });
    },
  });
}

export function useDuplicatePlan() {
  const queryClient = useQueryClient();

  return useMutation<Plan, Error, string>({
    mutationFn: (id) => duplicatePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
  });
}
