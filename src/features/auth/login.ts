import { ApiError, request } from '@/services/api/client';

import { isSession, type Session } from './session';

export async function login(email: string, password: string): Promise<Session> {
  const response = await request('/login', { method: 'POST', body: { email, password } });

  if (!isSession(response)) {
    throw new ApiError(0);
  }
  return response;
}
