import { Link } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { useAuthStore } from '@/features/auth/authStore';
import { BalanceCard } from '@/features/balance/BalanceCard';
import { colors } from '@/theme';

export default function HomeScreen() {
  const session = useAuthStore((state) => state.session);
  const signOut = useAuthStore((state) => state.signOut);

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      Alert.alert('No fue posible cerrar sesión', 'Inténtalo de nuevo.');
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.greeting}>
        Hola, {session?.user.name}
      </Text>
      <BalanceCard />
      <Link href="/transfer" style={styles.link}>
        Nueva transferencia
      </Link>
      <Link href="/transfers" style={styles.link}>
        Ver transferencias
      </Link>
      <Button title="Cerrar sesión" onPress={handleSignOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 16 },
  greeting: { color: colors.text, fontSize: 20, fontWeight: '600' },
  link: { paddingVertical: 12, color: colors.primary, fontSize: 16, fontWeight: '600' },
});
