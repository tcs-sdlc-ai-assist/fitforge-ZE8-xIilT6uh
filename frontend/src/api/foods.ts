import api from '@/lib/axios';
import type { Food } from '@/types/api';

export interface SearchFoodsResponse {
  results: Food[];
  total: number;
}

export interface CreateCustomFoodData {
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
}

export async function searchFoods(
  query: string,
): Promise<SearchFoodsResponse> {
  try {
    const response = await api.get<SearchFoodsResponse>('/api/v1/foods/search', {
      params: { query },
    });
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function createCustomFood(
  data: CreateCustomFoodData,
): Promise<Food> {
  try {
    const response = await api.post<Food>('/api/v1/foods', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
