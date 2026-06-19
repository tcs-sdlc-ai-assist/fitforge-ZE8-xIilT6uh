import api from '@/lib/axios';

export async function exportUserData(): Promise<Blob> {
  try {
    const response = await api.get('/api/v1/export', {
      responseType: 'blob',
    });
    return response.data as Blob;
  } catch (error: unknown) {
    throw error;
  }
}

export async function deleteUserData(): Promise<void> {
  try {
    await api.delete('/api/v1/export');
  } catch (error: unknown) {
    throw error;
  }
}
