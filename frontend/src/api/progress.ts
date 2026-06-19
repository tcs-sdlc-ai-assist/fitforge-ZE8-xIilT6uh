import api from '@/lib/axios';
import type { TrendPoint } from '@/types/api';

export interface StrengthTrendResponse {
  exercise_id: string;
  points: TrendPoint[];
}

export interface VolumeTrendResponse {
  points: TrendPoint[];
}

export interface MacroTrendResponse {
  protein: TrendPoint[];
  carbs: TrendPoint[];
  fat: TrendPoint[];
  kcal: TrendPoint[];
}

export interface WeightTrendResponse {
  points: TrendPoint[];
}

export async function getStrengthTrend(
  exerciseId: string,
  range?: string,
): Promise<StrengthTrendResponse> {
  try {
    const params: Record<string, string> = {};
    if (range) params.range = range;
    const response = await api.get<StrengthTrendResponse>(
      `/api/v1/progress/strength/${exerciseId}`,
      { params: Object.keys(params).length > 0 ? params : undefined },
    );
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getVolumeTrend(
  range?: string,
): Promise<VolumeTrendResponse> {
  try {
    const params = range ? { range } : undefined;
    const response = await api.get<VolumeTrendResponse>(
      '/api/v1/progress/volume',
      { params },
    );
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getMacroTrend(
  range?: string,
): Promise<MacroTrendResponse> {
  try {
    const params = range ? { range } : undefined;
    const response = await api.get<MacroTrendResponse>(
      '/api/v1/progress/macros',
      { params },
    );
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getWeightTrend(
  range?: string,
): Promise<WeightTrendResponse> {
  try {
    const params = range ? { range } : undefined;
    const response = await api.get<WeightTrendResponse>(
      '/api/v1/progress/weight',
      { params },
    );
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
