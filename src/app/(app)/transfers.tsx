import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { LoadError } from '@/components/LoadError';
import { useAuthorizedQuery } from '@/features/auth/useAuthorizedQuery';
import { TransferFiltersForm } from '@/features/transfers/TransferFiltersForm';
import { TransferItem } from '@/features/transfers/TransferItem';
import { filterTransfers, isTransferList, NO_FILTERS } from '@/features/transfers/transferList';
import { colors } from '@/theme';

export default function TransfersScreen() {
  const { state, retry, refresh, isRefreshing } = useAuthorizedQuery('/transferlist', isTransferList);
  const [filters, setFilters] = useState(NO_FILTERS);

  if (state.status !== 'success') {
    return (
      <View style={[styles.screen, styles.content]}>
        {state.status === 'loading' ? (
          <ActivityIndicator
            accessibilityLabel="Cargando transferencias"
            color={colors.primary}
            size="large"
          />
        ) : (
          <LoadError message="No fue posible cargar las transferencias." onRetry={retry} />
        )}
      </View>
    );
  }

  return (
    <FlatList
      testID="transfer-list"
      refreshing={isRefreshing}
      onRefresh={refresh}
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      data={filterTransfers(state.data, filters)}
      // La API no envía un id y dos transferencias pueden ser idénticas.
      keyExtractor={(_item, index) => String(index)}
      renderItem={({ item }) => <TransferItem {...item} />}
      ListHeaderComponent={<TransferFiltersForm filters={filters} onChange={setFilters} />}
      ListEmptyComponent={
        <Text style={styles.empty}>
          {state.data.length === 0
            ? 'Todavía no hay transferencias.'
            : 'Ninguna transferencia coincide con los filtros.'}
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 12 },
  empty: { color: colors.textMuted, fontSize: 16, textAlign: 'center' },
});
