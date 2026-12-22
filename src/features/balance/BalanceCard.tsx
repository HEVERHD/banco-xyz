import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { LoadError } from '@/components/LoadError';
import { useAuthorizedQuery } from '@/features/auth/useAuthorizedQuery';
import { colors } from '@/theme';
import { formatCurrency } from '@/utils/currency';

import { isBalance } from './balance';

export function BalanceCard() {
  const { state, retry } = useAuthorizedQuery('/balance', isBalance);
  const [isHidden, setIsHidden] = useState(false);

  if (state.status === 'error') {
    return (
      <View style={[styles.card, styles.errorCard]}>
        <LoadError message="No fue posible cargar el saldo." onRetry={retry} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>Saldo actual</Text>
        <IconButton
          icon={isHidden ? 'eye' : 'eyeOff'}
          label={isHidden ? 'Mostrar saldo' : 'Ocultar saldo'}
          color={colors.onPrimary}
          onPress={() => setIsHidden(!isHidden)}
        />
      </View>
      {state.status === 'loading' ? (
        <ActivityIndicator
          accessibilityLabel="Cargando saldo"
          color={colors.onPrimary}
          style={styles.loading}
        />
      ) : (
        <Text
          accessibilityLabel={isHidden ? 'Saldo oculto' : undefined}
          adjustsFontSizeToFit
          numberOfLines={1}
          style={styles.amount}>
          {isHidden ? '••••••' : formatCurrency(state.data.accountBalance, state.data.currency)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 128,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  errorCard: { paddingVertical: 20, backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: colors.onPrimary, fontSize: 14 },
  loading: { alignSelf: 'flex-start' },
  amount: { color: colors.onPrimary, fontSize: 32, fontWeight: '700' },
});
