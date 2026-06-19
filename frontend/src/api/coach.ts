import api from '@/lib/axios';
import type { CoachClient, AdherenceData } from '@/types/api';

export async function getClients(): Promise<CoachClient[]> {
  try {
    const response = await api.get<CoachClient[]>('/api/v1/coach/clients');
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function assignClient(email: string): Promise<CoachClient> {
  try {
    const response = await api.post<CoachClient>('/api/v1/coach/clients', {
      email,
    });
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getClientAdherence(
  clientId: string,
): Promise<AdherenceData> {
  try {
    const response = await api.get<AdherenceData>(
      `/api/v1/coach/clients/${clientId}/adherence`,
    );
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
