import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { BodyMetric } from '@/types/api';
import { getBodyMetrics, createBodyMetric } from '@/api/bodyMetrics';
import type { CreateBodyMetricData } from '@/api/bodyMetrics';

export function useBodyMetrics(startDate?: string, endDate?: string) {
  return useQuery<BodyMetric[]>({
    queryKey: ['bodyMetrics', startDate, endDate],
    queryFn: () => getBodyMetrics(startDate, endDate),
  });
}

export function useCreateBodyMetric() {
  const queryClient = useQueryClient();

  return useMutation<BodyMetric, Error, CreateBodyMetricData>({
    mutationFn: createBodyMetric,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bodyMetrics'] });
      queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
}
