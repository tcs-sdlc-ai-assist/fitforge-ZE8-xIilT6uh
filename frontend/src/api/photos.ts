import api from '@/lib/axios';

export interface UploadPhotoResponse {
  id: string;
  fileUrl: string;
  createdAt: string;
}

export async function uploadPhoto(file: File): Promise<UploadPhotoResponse> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<UploadPhotoResponse>(
      '/api/v1/photos',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
