import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { colors } from '@/theme';
import { formatCurrency } from '@/utils/currency';
import { formatIsoDate, toIsoDate } from '@/utils/date';
import { formatDocument } from '@/utils/document';

import type { TransferPayload } from './transferForm';

type Props = {
  transfer: TransferPayload;
  onClose: () => void;
};

export function TransferReceipt({ transfer, onClose }: Props) {
  const isScheduled = transfer.transferDate > toIsoDate(new Date());

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.summary}>
        <Icon name="success" color={colors.success} size={64} />
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>
          {isScheduled ? 'Transferencia programada' : 'Transferencia realizada'}
        </Text>
        <Text style={styles.amount}>{formatCurrency(transfer.value, transfer.currency)}</Text>
      </View>
      <View style={styles.details}>
        <Detail label="Destinatario" value={formatDocument(transfer.payeerDocument)} />
        <Detail label="Fecha" value={formatIsoDate(transfer.transferDate)} />
      </View>
      <Button title="Volver al inicio" onPress={onClose} />
    </ScrollView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View accessible style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 24 },
  summary: { alignItems: 'center', gap: 12 },
  title: { color: colors.text, fontSize: 20, fontWeight: '600' },
  amount: { color: colors.text, fontSize: 32, fontWeight: '700' },
  details: { padding: 20, gap: 16, borderRadius: 12, backgroundColor: colors.surface },
  detail: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: { color: colors.textMuted, fontSize: 14 },
  detailValue: { color: colors.text, fontSize: 14, fontWeight: '600' },
});
