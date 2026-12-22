import { authorizedRequest } from '@/features/auth/authorizedRequest';
import { useAuthStore } from '@/features/auth/authStore';
import { mockRequest } from '@/services/api/mock';

import { resetAuthStore, testSession } from './session.fixture';

jest.mock('expo-secure-store');
jest.mock('@/services/api/mock', () => ({ MOCK_TOKEN: 'mock-token', mockRequest: jest.fn() }));

const api = jest.mocked(mockRequest);

beforeEach(() => {
  api.mockReset();
  resetAuthStore();
  useAuthStore.setState({ session: testSession });
});

describe('authorizedRequest', () => {
  it('cierra la sesión con un 401', async () => {
    api.mockResolvedValue({ status: 401, body: null });

    await expect(authorizedRequest('/balance', { method: 'GET' })).rejects.toMatchObject({
      status: 401,
    });
    expect(useAuthStore.getState().session).toBeNull();
  });

  it('un 401 tardío de otra sesión no cierra la actual', async () => {
    const newSession = { ...testSession, token: 'token-nuevo' };
    api.mockImplementation(async () => {
      useAuthStore.setState({ session: newSession });
      return { status: 401, body: null };
    });

    await expect(authorizedRequest('/balance', { method: 'GET' })).rejects.toBeDefined();
    expect(useAuthStore.getState().session).toBe(newSession);
  });
});
