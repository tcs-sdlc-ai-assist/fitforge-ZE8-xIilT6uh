import { useQuery } from '@tanstack/react-query';
import {
  getStrengthTrend,
  getVolumeTrend,
  getMacroTrend,
  getWeightTrend,
} from '@/api/progress';
import type {
  StrengthTrendResponse,
  VolumeTrendResponse,
  MacroTrendResponse,
  WeightTrendResponse,
} from '@/api/progress';

export function useStrengthTrend(exerciseId: string, range?: string) {
  return useQuery<StrengthTrendResponse>({
    queryKey: ['progress', 'strength', exerciseId, range],
    queryFn: () => getStrengthTrend(exerciseId, range),
    enabled: !!exerciseId,
  });
}

export function useVolumeTrend(range?: string) {
  return useQuery<VolumeTrendResponse>({
    queryKey: ['progress', 'volume', range],
    queryFn: () => getVolumeTrend(range),
  });
}

export function useMacroTrend(range?: string) {
  return useQuery<MacroTrendResponse>({
    queryKey: ['progress', 'macros', range],
    queryFn: () => getMacroTrend(range),
  });
}

export function useWeightTrend(range?: string) {
  return useQuery<WeightTrendResponse>({
    queryKey: ['progress', 'weight', range],
    queryFn: () => getWeightTrend(range),
  });
}
