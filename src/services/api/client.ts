import { mockRequest } from './mock';

const TIMEOUT_MS = 15_000;

export type ApiRequest = {
  method: 'GET' | 'POST';
  body?: unknown;
  token?: string;
};

export type ApiResponse = {
  status: number;
  body: unknown;
};

/** `status` es 0 cuando no hubo una respuesta válida (sin conexión, timeout, etc.). */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`API error (${status})`);
    this.name = 'ApiError';
  }
}

export async function request(path: string, options: ApiRequest): Promise<unknown> {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  const { status, body } = baseUrl
    ? await httpRequest(`${baseUrl}${path}`, options)
    : await mockRequest(path, options);

  if (status < 200 || status >= 300) {
    throw new ApiError(status);
  }
  return body;
}

async function httpRequest(url: string, { method, body, token }: ApiRequest): Promise<ApiResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token !== undefined && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    // El cuerpo de un error puede no ser JSON; en ese caso solo importa el status.
    return { status: response.status, body: response.ok ? await response.json() : null };
  } catch {
    throw new ApiError(0);
  } finally {
    clearTimeout(timeout);
  }
}
