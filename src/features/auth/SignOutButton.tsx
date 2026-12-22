import { Alert } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { colors } from '@/theme';

import { useAuthStore } from './authStore';

export function SignOutButton() {
  const signOut = useAuthStore((state) => state.signOut);

  async function handleConfirm() {
    try {
      await signOut();
    } catch {
      Alert.alert('No fue posible cerrar sesión', 'Inténtalo de nuevo.');
    }
  }

  function handlePress() {
    Alert.alert('¿Cerrar sesión?', undefined, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: handleConfirm },
    ]);
  }

  return (
    <IconButton icon="signOut" label="Cerrar sesión" color={colors.primary} onPress={handlePress} />
  );
}
