import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionLink } from '@/components/ActionLink';
import { useAuthStore } from '@/features/auth/authStore';
import { BalanceCard } from '@/features/balance/BalanceCard';
import { RecentTransfers } from '@/features/transfers/RecentTransfers';
import { colors } from '@/theme';

export default function HomeScreen() {
  const name = useAuthStore((state) => state.session?.user.name);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Hola, {name}</Text>
      <BalanceCard />
      <View style={styles.actions}>
        <ActionLink href="/transfer" icon="send" title="Nueva transferencia" />
        <ActionLink href="/transfers" icon="list" title="Ver transferencias" />
      </View>
      <RecentTransfers />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 20 },
  greeting: { color: colors.text, fontSize: 20, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 12 },
});
