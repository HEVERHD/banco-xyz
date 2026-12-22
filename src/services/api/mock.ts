import type { ApiRequest, ApiResponse } from './client';

/** Cuenta ficticia, válida solo en la API simulada. */
export const DEMO_ACCOUNT = {
  email: 'cliente@bancoxyz.test',
  password: 'demo1234',
};

/** Simula la API documentada mientras EXPO_PUBLIC_API_URL no esté definida. */
export async function mockRequest(path: string, options: ApiRequest): Promise<ApiResponse> {
  switch (`${options.method} ${path}`) {
    case 'POST /login':
      return login(options.body);
    default:
      return { status: 404, body: null };
  }
}

function login(body: unknown): ApiResponse {
  const { email, password } = body as { email: string; password: string };

  if (email !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
    return { status: 401, body: null };
  }
  return {
    status: 200,
    body: { token: 'mock-token', user: { id: 1, name: 'Cliente Demo', email } },
  };
}
