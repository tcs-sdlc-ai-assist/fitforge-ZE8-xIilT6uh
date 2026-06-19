import api from '@/lib/axios';
import type { Session, SetLog } from '@/types/api';

export interface CreateSessionData {
  planDayRef?: string;
  date: string;
  setLogs: SetLog[];
}

export interface UpdateSessionSetsData {
  setLogs: SetLog[];
}

export interface SyncOfflineSessionsData {
  sessions: CreateSessionData[];
}

export async function createSession(
  data: CreateSessionData,
): Promise<Session> {
  try {
    const response = await api.post<Session>('/api/v1/sessions', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function updateSessionSets(
  id: string,
  data: UpdateSessionSetsData,
): Promise<Session> {
  try {
    const response = await api.put<Session>(`/api/v1/sessions/${id}/sets`, data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function syncOfflineSessions(
  data: SyncOfflineSessionsData,
): Promise<Session[]> {
  try {
    const response = await api.post<Session[]>('/api/v1/sessions/sync', data);
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
