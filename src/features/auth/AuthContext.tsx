import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { login } from './login';
import type { Session } from './session';
import { clearSession, loadSession, saveSession } from './sessionStorage';

type AuthContextValue = {
  session: Session | null;
  /** Verdadero mientras se lee la sesión guardada en el dispositivo. */
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  return <AuthContext value={{ session, isLoading, signIn, signOut }}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const value = use(AuthContext);
  if (!value) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return value;
}
