import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { isSession, type Session } from './session';

const KEY = 'session';

// SecureStore no existe en la web. Allí la sesión vive solo en memoria, porque
// localStorage expondría el token a cualquier script de la página.
const isSupported = Platform.OS !== 'web';

export async function loadSession(): Promise<Session | null> {
  if (!isSupported) return null;

  try {
    const stored = await SecureStore.getItemAsync(KEY);
    const session: unknown = stored ? JSON.parse(stored) : null;
    return isSession(session) ? session : null;
  } catch {
    // Un dato ilegible equivale a no tener sesión: el usuario vuelve a ingresar.
    return null;
  }
}

export async function saveSession(session: Session): Promise<void> {
  if (!isSupported) return;

  await SecureStore.setItemAsync(KEY, JSON.stringify(session), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function clearSession(): Promise<void> {
  if (!isSupported) return;

  await SecureStore.deleteItemAsync(KEY);
}
