import { Stack } from 'expo-router';

import { SignOutButton } from '@/features/auth/SignOutButton';
import { colors } from '@/theme';

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
      }}>
      <Stack.Screen
        name="index"
        options={{ title: 'Inicio', headerRight: () => <SignOutButton /> }}
      />
      <Stack.Screen name="transfer" options={{ title: 'Transferir' }} />
      <Stack.Screen name="transfers" options={{ title: 'Transferencias' }} />
    </Stack>
  );
}
