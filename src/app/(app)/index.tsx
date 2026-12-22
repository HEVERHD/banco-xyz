import { Link } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useAuth } from '@/features/auth/AuthContext';

export default function HomeScreen() {
  const { signOut } = useAuth();

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      Alert.alert('No fue posible cerrar sesión', 'Inténtalo de nuevo.');
    }
  }

  return (
    <View style={styles.container}>
      <Text>Saldo</Text>
      <Link href="/transfer">Nueva transferencia</Link>
      <Link href="/transfers">Ver transferencias</Link>
      <Button title="Cerrar sesión" onPress={handleSignOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
});
