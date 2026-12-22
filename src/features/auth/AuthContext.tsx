import {
  createContext,
  use,
  useCallback,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';

import { ApiError, request, type ApiRequest } from '@/services/api/client';

import { login } from './login';
import type { Session } from './session';
import { clearSession, loadSession, saveSession } from './sessionStorage';

export type AuthorizedRequest = (
  path: string,
  options: Omit<ApiRequest, 'token'>,
) => Promise<unknown>;

type AuthContextValue = {
  session: Session | null;
  /** Verdadero mientras se lee la sesión guardada en el dispositivo. */
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Llama a la API con el token de la sesión y la cierra si el token es rechazado (401). */
  authorizedRequest: AuthorizedRequest;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const token = session?.token;

  useEffect(() => {
    loadSession().then((stored) => {
      setSession(stored);
      setIsLoading(false);
    });
  }, []);

  async function signIn(email: string, password: string) {
    const newSession = await login(email, password);
    await saveSession(newSession);
    setSession(newSession);
  }

  async function signOut() {
    // Borra antes de salir: si falla, el usuario no cree haber salido
    // con el token todavía guardado en el dispositivo.
    await clearSession();
    setSession(null);
  }

  // Estable mientras el token no cambie, para poder ser dependencia de efectos.
  const authorizedRequest = useCallback<AuthorizedRequest>(
    async (path, options) => {
      try {
        return await request(path, { ...options, token });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          // El token ya no sirve: sale aunque no sea posible borrarlo.
          await clearSession().catch(() => {});
          setSession(null);
        }
        throw error;
      }
    },
    [token],
  );

  return (
    <AuthContext value={{ session, isLoading, signIn, signOut, authorizedRequest }}>
      {children}
    </AuthContext>
  );
}

export function useAuth(): AuthContextValue {
  const value = use(AuthContext);
  if (!value) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return value;
}
