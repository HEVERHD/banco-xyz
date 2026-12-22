import { create } from 'zustand';

import { login } from './login';
import type { Session } from './session';
import { clearSession, loadSession, saveSession } from './sessionStorage';

type AuthState = {
  session: Session | null;
  /** Verdadero hasta terminar de leer la sesión guardada en el dispositivo. */
  isLoading: boolean;
  restore: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Cierra la sesión cuando la API rechaza su token. */
  expire: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set) => ({
  session: null,
  isLoading: true,

  restore: async () => {
    set({ session: await loadSession(), isLoading: false });
  },

  signIn: async (email, password) => {
    const session = await login(email, password);
    await saveSession(session);
    set({ session });
  },

  signOut: async () => {
    // Borra antes de salir: si falla, el usuario no cree haber salido
    // con el token todavía guardado en el dispositivo.
    await clearSession();
    set({ session: null });
  },

  expire: async () => {
    set({ session: null });
    // El token ya no sirve: la sesión termina aunque no sea posible borrarlo.
    await clearSession().catch(() => {});
  },
}));
