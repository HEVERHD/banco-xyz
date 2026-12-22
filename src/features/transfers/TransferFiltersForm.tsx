import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AmountField } from '@/components/AmountField';
import { Button } from '@/components/Button';
import { DateField } from '@/components/DateField';
import { TextField } from '@/components/TextField';

import { CURRENCY } from './transferForm';
import { countAdvancedFilters, NO_FILTERS, type TransferFilters } from './transferList';

type Props = {
  filters: TransferFilters;
  onChange: (filters: TransferFilters) => void;
};

export function TransferFiltersForm({ filters, onChange }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const activeCount = countAdvancedFilters(filters);
  const toggleTitle = isExpanded ? 'Menos filtros' : 'Más filtros';

  function update(change: Partial<TransferFilters>) {
    onChange({ ...filters, ...change });
  }

  return (
    <View style={styles.container}>
      <TextField
        label="Nombre del destinatario"
        value={filters.name}
        onChangeText={(name) => update({ name })}
        autoCorrect={false}
      />
      {isExpanded && (
        <>
          <View style={styles.row}>
            <View style={styles.column}>
              <AmountField
                label="Valor mínimo"
                cents={filters.minCents}
                currency={CURRENCY}
                onChange={(minCents) => update({ minCents })}
              />
            </View>
            <View style={styles.column}>
              <AmountField
                label="Valor máximo"
                cents={filters.maxCents}
                currency={CURRENCY}
                onChange={(maxCents) => update({ maxCents })}
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.column}>
              <DateField label="Desde" value={filters.from} onChange={(from) => update({ from })} />
            </View>
            <View style={styles.column}>
              <DateField label="Hasta" value={filters.to} onChange={(to) => update({ to })} />
            </View>
          </View>
        </>
      )}
      <View style={styles.row}>
        <View style={styles.column}>
          <Button
            title={activeCount > 0 ? `${toggleTitle} (${activeCount})` : toggleTitle}
            variant="secondary"
            onPress={() => setIsExpanded(!isExpanded)}
          />
        </View>
        <View style={styles.column}>
          <Button title="Limpiar" variant="secondary" onPress={() => onChange(NO_FILTERS)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, paddingBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  column: { flex: 1 },
});
