import api from '@/lib/axios';
import type { Exercise } from '@/types/api';

export async function getExercises(muscleGroup?: string): Promise<Exercise[]> {
  try {
    const params = muscleGroup ? { muscleGroup } : undefined;
    const response = await api.get<Exercise[]>('/api/v1/exercises', { params });
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function createExercise(
  data: Omit<Exercise, 'id' | 'isCustom' | 'ownerId'>,
): Promise<Exercise> {
  try {
    const response = await api.post<Exercise>('/api/v1/exercises', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getExercise(id: string): Promise<Exercise> {
  try {
    const response = await api.get<Exercise>(`/api/v1/exercises/${id}`);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
