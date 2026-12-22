import { useAuthStore } from '@/features/auth/authStore';
import type { Session } from '@/features/auth/session';
import { MOCK_TOKEN } from '@/services/api/mock';

/** Sesión aceptada por la API simulada. */
export const testSession: Session = {
  token: MOCK_TOKEN,
  user: { id: 1, name: 'Cliente Teste', email: 'cliente@bancoxyz.test' },
};

/** El store vive fuera de React: sin esto, la sesión pasaría de un test a otro. */
export function resetAuthStore() {
  useAuthStore.setState(useAuthStore.getInitialState(), true);
}
