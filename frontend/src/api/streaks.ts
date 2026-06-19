import api from '@/lib/axios';
import type { Streak } from '@/types/api';

export async function getStreak(userId: string): Promise<Streak> {
  try {
    const response = await api.get<Streak>(`/api/v1/streaks/${userId}`);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
