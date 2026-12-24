import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';
import { formatCurrency } from '@/utils/currency';
import { formatIsoDate, toIsoDate } from '@/utils/date';

import type { Transfer } from './transferList';

export function TransferItem({ value, date, currency, recipient }: Transfer) {
  const isScheduled = date > toIsoDate(new Date());

  return (
    <View accessible style={styles.item}>
      <View style={styles.details}>
        <Text style={styles.name}>{recipient.name}</Text>
        <Text style={styles.date}>{formatIsoDate(date)}</Text>
        {isScheduled && <Text style={styles.scheduled}>Programada</Text>}
      </View>
      <Text style={styles.value}>{formatCurrency(value, currency)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  details: { flex: 1, gap: 4 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  date: { color: colors.textMuted, fontSize: 14 },
  scheduled: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  value: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
