import { login } from '@/features/auth/login';
import { request } from '@/services/api/client';
import { DEMO_ACCOUNT } from '@/services/api/mock';

const originalUrl = process.env.EXPO_PUBLIC_API_URL;
const fetchMock = jest.spyOn(globalThis, 'fetch');

function respondWith(status: number, body: unknown) {
  fetchMock.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response);
}

beforeEach(() => {
  fetchMock.mockReset();
  process.env.EXPO_PUBLIC_API_URL = 'https://api.bancoxyz.test';
});

afterAll(() => {
  fetchMock.mockRestore();
  if (originalUrl === undefined) delete process.env.EXPO_PUBLIC_API_URL;
  else process.env.EXPO_PUBLIC_API_URL = originalUrl;
});

describe('cliente HTTP', () => {
  it('envía el token en el encabezado Authorization', async () => {
    respondWith(200, { accountBalance: 10 });

    await expect(request('/balance', { method: 'GET', token: 'abc' })).resolves.toEqual({
      accountBalance: 10,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.bancoxyz.test/balance',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ Authorization: 'Bearer abc' }),
      }),
    );
  });

  it('convierte un fallo de red en ApiError con status 0', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    await expect(request('/balance', { method: 'GET' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
    });
  });
});

describe('login', () => {
  it('envía las credenciales y devuelve la sesión', async () => {
    const session = { token: 't', user: { id: 1, name: 'N', email: 'a@b.test' } };
    respondWith(200, session);

    await expect(login('a@b.test', 'clave')).resolves.toEqual(session);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.bancoxyz.test/login',
      expect.objectContaining({ body: JSON.stringify({ email: 'a@b.test', password: 'clave' }) }),
    );
  });

  it('propaga el 401', async () => {
    respondWith(401, null);

    await expect(login('a@b.test', 'incorrecta')).rejects.toMatchObject({ status: 401 });
  });

  it('rechaza una respuesta fuera del contrato', async () => {
    respondWith(200, { token: 't' });

    await expect(login('a@b.test', 'clave')).rejects.toMatchObject({ status: 0 });
  });
});

describe('API simulada', () => {
  beforeEach(() => {
    delete process.env.EXPO_PUBLIC_API_URL;
  });

  it('acepta solo la cuenta demo y no usa la red', async () => {
    await expect(login(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password)).resolves.toMatchObject({
      user: { email: DEMO_ACCOUNT.email },
    });
    await expect(login(DEMO_ACCOUNT.email, 'incorrecta')).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
