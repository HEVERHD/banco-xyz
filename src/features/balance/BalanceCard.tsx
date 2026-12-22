import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { colors } from '@/theme';
import { formatCurrency } from '@/utils/currency';

import { useBalance } from './useBalance';

export function BalanceCard() {
  const { state, retry } = useBalance();

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Saldo atual</Text>
      {state.status === 'loading' && (
        <ActivityIndicator accessibilityLabel="Cargando saldo" color={colors.primary} />
      )}
      {state.status === 'error' && (
        <>
          <Text accessibilityRole="alert" style={styles.error}>
            No fue posible cargar el saldo.
          </Text>
          <Button title="Reintentar" onPress={retry} />
        </>
      )}
      {state.status === 'success' && (
        <Text style={styles.amount}>
          {formatCurrency(state.balance.accountBalance, state.balance.currency)}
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
  error: { color: colors.error, fontSize: 14 },
});
