import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Pide la huella, el rostro o el PIN del dispositivo antes de una operación sensible.
 * Es una barrera local contra quien tenga el teléfono desbloqueado en la mano: no
 * reemplaza la autorización del servidor.
 */
export async function confirmIdentity(message: string): Promise<boolean> {
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();

    // Sin ningún bloqueo configurado no hay nada que pedir. Exigirlo dejaría a la
    // persona sin poder transferir.
    if (level === LocalAuthentication.SecurityLevel.NONE) return true;

    const { success } = await LocalAuthentication.authenticateAsync({ promptMessage: message });
    return success;
  } catch {
    // Ante la duda, no se mueve dinero.
    return false;
  }
}
