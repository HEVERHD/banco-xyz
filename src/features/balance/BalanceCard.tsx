import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { LoadError } from '@/components/LoadError';
import { useAuthorizedQuery } from '@/features/auth/useAuthorizedQuery';
import { colors } from '@/theme';
import { formatCurrency } from '@/utils/currency';

import { isBalance } from './balance';

export function BalanceCard() {
  const { state, retry } = useAuthorizedQuery('/balance', isBalance);

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Saldo actual</Text>
      {state.status === 'loading' && (
        <ActivityIndicator accessibilityLabel="Cargando saldo" color={colors.primary} />
      )}
      {state.status === 'error' && (
        <LoadError message="No fue posible cargar el saldo." onRetry={retry} />
      )}
      {state.status === 'success' && (
        <Text style={styles.amount}>
          {formatCurrency(state.data.accountBalance, state.data.currency)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 112,
    padding: 20,
    gap: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  label: { color: colors.textMuted, fontSize: 14 },
  amount: { color: colors.text, fontSize: 32, fontWeight: '700' },
});
