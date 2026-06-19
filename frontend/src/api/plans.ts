import api from '@/lib/axios';
import type { Plan, PlanDay } from '@/types/api';

export interface CreatePlanData {
  name: string;
  days: PlanDay[];
  isTemplate?: boolean;
}

export interface UpdatePlanData {
  name?: string;
  days?: PlanDay[];
  isTemplate?: boolean;
}

export async function getPlans(): Promise<Plan[]> {
  try {
    const response = await api.get<Plan[]>('/api/v1/plans');
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function createPlan(data: CreatePlanData): Promise<Plan> {
  try {
    const response = await api.post<Plan>('/api/v1/plans', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getPlan(id: string): Promise<Plan> {
  try {
    const response = await api.get<Plan>(`/api/v1/plans/${id}`);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function updatePlan(
  id: string,
  data: UpdatePlanData,
): Promise<Plan> {
  try {
    const response = await api.put<Plan>(`/api/v1/plans/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function duplicatePlan(id: string): Promise<Plan> {
  try {
    const response = await api.post<Plan>(`/api/v1/plans/${id}/duplicate`);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
