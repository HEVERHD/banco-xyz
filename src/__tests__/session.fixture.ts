import type { Session } from '@/features/auth/session';
import { MOCK_TOKEN } from '@/services/api/mock';

/** Sesión aceptada por la API simulada. */
export const testSession: Session = {
  token: MOCK_TOKEN,
  user: { id: 1, name: 'Cliente Teste', email: 'cliente@bancoxyz.test' },
};
