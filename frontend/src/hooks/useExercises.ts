import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Exercise } from '@/types/api';
import { getExercises, createExercise } from '@/api/exercises';

export function useExercises(muscleGroup?: string) {
  return useQuery<Exercise[]>({
    queryKey: ['exercises', muscleGroup],
    queryFn: () => getExercises(muscleGroup),
  });
}

export function useCreateExercise() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
    },
  });
}
