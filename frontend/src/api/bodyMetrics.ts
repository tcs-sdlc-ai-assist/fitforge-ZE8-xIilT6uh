import api from '@/lib/axios';
import type { BodyMetric } from '@/types/api';

export interface CreateBodyMetricData {
  date: string;
  weight?: number;
  measurements?: Record<string, number>;
}

export async function createBodyMetric(
  data: CreateBodyMetricData,
): Promise<BodyMetric> {
  try {
    const response = await api.post<BodyMetric>('/api/v1/body-metrics', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getBodyMetrics(
  startDate?: string,
  endDate?: string,
): Promise<BodyMetric[]> {
  try {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const response = await api.get<BodyMetric[]>('/api/v1/body-metrics', {
      params: Object.keys(params).length > 0 ? params : undefined,
    });
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
