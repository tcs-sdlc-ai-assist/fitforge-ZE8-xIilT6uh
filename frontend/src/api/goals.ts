import api from '@/lib/axios';
import type { Goal } from '@/types/api';

export interface CreateGoalData {
  targetWeight?: number;
  calorieTarget?: number;
  macroTargets?: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface UpdateGoalData {
  targetWeight?: number;
  calorieTarget?: number;
  macroTargets?: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export async function getGoal(userId: string): Promise<Goal> {
  try {
    const response = await api.get<Goal>(`/api/v1/goals/${userId}`);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function createGoal(data: CreateGoalData): Promise<Goal> {
  try {
    const response = await api.post<Goal>('/api/v1/goals', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function updateGoal(
  id: string,
  data: UpdateGoalData,
): Promise<Goal> {
  try {
    const response = await api.put<Goal>(`/api/v1/goals/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
