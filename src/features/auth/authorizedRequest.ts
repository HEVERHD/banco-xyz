import { ApiError, request, type ApiRequest } from '@/services/api/client';

import { useAuthStore } from './authStore';

/** Llama a la API con el token de la sesión y la cierra si el token es rechazado (401). */
export async function authorizedRequest(
  path: string,
  options: Omit<ApiRequest, 'token'>,
): Promise<unknown> {
  const token = currentToken();

  try {
    return await request(path, { ...options, token });
  } catch (error) {
    // Una respuesta tardía de otra sesión no debe cerrar la actual.
    if (error instanceof ApiError && error.status === 401 && token === currentToken()) {
      await useAuthStore.getState().expire();
    }
    throw error;
  }
}

function currentToken(): string | undefined {
  return useAuthStore.getState().session?.token;
}
