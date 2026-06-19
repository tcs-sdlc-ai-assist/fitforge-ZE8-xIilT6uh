import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Session } from '@/types/api';
import {
  createSession,
  updateSessionSets,
  syncOfflineSessions,
} from '@/api/sessions';
import type {
  CreateSessionData,
  UpdateSessionSetsData,
  SyncOfflineSessionsData,
} from '@/api/sessions';

export function useCreateSession() {
  const queryClient = useQueryClient();

  return useMutation<Session, Error, CreateSessionData>({
    mutationFn: createSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['streaks'] });
      queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
}

export function useUpdateSets() {
  const queryClient = useQueryClient();

  return useMutation<
    Session,
    Error,
    { id: string; data: UpdateSessionSetsData }
  >({
    mutationFn: ({ id, data }) => updateSessionSets(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
}

export function useSyncOffline() {
  const queryClient = useQueryClient();

  return useMutation<Session[], Error, SyncOfflineSessionsData>({
    mutationFn: syncOfflineSessions,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['streaks'] });
      queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
}
