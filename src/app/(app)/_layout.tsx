import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Início' }} />
      <Stack.Screen name="transfer" options={{ title: 'Transferir' }} />
      <Stack.Screen name="transfers" options={{ title: 'Transferências' }} />
    </Stack>
  );
}
