import { useQuery } from '@tanstack/react-query';
import type { Streak } from '@/types/api';
import { getStreak } from '@/api/streaks';

export function useStreak(userId: string) {
  return useQuery<Streak>({
    queryKey: ['streaks', userId],
    queryFn: () => getStreak(userId),
    enabled: !!userId,
  });
}
