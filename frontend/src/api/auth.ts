import api from '@/lib/axios';
import type { TokenResponse, User } from '@/types/api';

export async function loginUser(
  email: string,
  password: string,
): Promise<TokenResponse> {
  try {
    const response = await api.post<TokenResponse>('/api/v1/auth/login', {
      email,
      password,
    });
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function registerUser(
  email: string,
  password: string,
  displayName: string,
): Promise<TokenResponse> {
  try {
    const response = await api.post<TokenResponse>('/api/v1/auth/register', {
      email,
      password,
      displayName,
    });
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getCurrentUser(): Promise<User> {
  try {
    const response = await api.get<User>('/api/v1/auth/me');
    return response.data;
  } catch (error: unknown) {
    throw error;
  }
}
