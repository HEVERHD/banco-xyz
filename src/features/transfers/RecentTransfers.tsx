import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { LoadError } from '@/components/LoadError';
import { useAuthorizedQuery } from '@/features/auth/useAuthorizedQuery';
import { colors } from '@/theme';

import { TransferItem } from './TransferItem';
import { filterTransfers, isTransferList, NO_FILTERS, type Transfer } from './transferList';

const MAX_ITEMS = 3;

/** Las últimas ya realizadas; las programadas solo aparecen en el listado completo. */
export function RecentTransfers() {
  const { state, retry } = useAuthorizedQuery('/transferlist', isTransferList);

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Últimas transferencias
      </Text>
      {state.status === 'loading' && (
        <ActivityIndicator accessibilityLabel="Cargando transferencias" color={colors.primary} />
      )}
      {state.status === 'error' && (
        <LoadError message="No fue posible cargar las transferencias." onRetry={retry} />
      )}
      {state.status === 'success' && <RecentItems transfers={state.data} />}
    </View>
  );
}

function RecentItems({ transfers }: { transfers: Transfer[] }) {
  const recent = filterTransfers(transfers, { ...NO_FILTERS, to: new Date() }).slice(0, MAX_ITEMS);

  if (recent.length === 0) {
    return <Text style={styles.empty}>Todavía no hay transferencias.</Text>;
  }
  return recent.map((transfer, index) => <TransferItem key={index} {...transfer} />);
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  empty: { color: colors.textMuted, fontSize: 14 },
});
