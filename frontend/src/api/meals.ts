import api from '@/lib/axios';
import type { MealLog, MealItem } from '@/types/api';

export interface CreateMealData {
  date: string;
  items: MealItem[];
}

export interface UpdateMealItemsData {
  items: MealItem[];
}

export async function createMeal(data: CreateMealData): Promise<MealLog> {
  try {
    const response = await api.post<MealLog>('/api/v1/meals', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function updateMealItems(
  id: string,
  data: UpdateMealItemsData,
): Promise<MealLog> {
  try {
    const response = await api.put<MealLog>(`/api/v1/meals/${id}/items`, data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getMeals(date?: string): Promise<MealLog[]> {
  try {
    const params = date ? { date } : undefined;
    const response = await api.get<MealLog[]>('/api/v1/meals', { params });
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
