import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AmountField } from '@/components/AmountField';
import { Button } from '@/components/Button';
import { DateField } from '@/components/DateField';
import { TextField } from '@/components/TextField';
import { useAuthorizedQuery } from '@/features/auth/useAuthorizedQuery';
import { isBalance } from '@/features/balance/balance';
import { confirmIdentity } from '@/features/transfers/confirmIdentity';
import { sendTransfer } from '@/features/transfers/sendTransfer';
import {
  CURRENCY,
  toPayload,
  validateTransfer,
  type TransferErrors,
  type TransferPayload,
} from '@/features/transfers/transferForm';
import { TransferReceipt } from '@/features/transfers/TransferReceipt';
import { ApiError } from '@/services/api/client';
import { colors } from '@/theme';
import { formatCurrency } from '@/utils/currency';
import { formatIsoDate, toIsoDate } from '@/utils/date';
import { formatDocument } from '@/utils/document';

export default function TransferScreen() {
  const { state: balance } = useAuthorizedQuery('/balance', isBalance);
  const [cents, setCents] = useState(0);
  const [document, setDocument] = useState('');
  const [date, setDate] = useState(() => new Date());
  const [fieldErrors, setFieldErrors] = useState<TransferErrors>({});
  const [submitError, setSubmitError] = useState<string>();
  // Incluye la confirmación abierta, para que un doble toque no transfiera dos veces.
  const [isBusy, setIsBusy] = useState(false);
  const [sentTransfer, setSentTransfer] = useState<TransferPayload>();

  const available = balance.status === 'success' ? balance.data.accountBalance : undefined;
  const today = new Date();
  const isScheduled = toIsoDate(date) > toIsoDate(today);

  function handleSubmit() {
    const form = { cents, document, date };
    const errors = validateTransfer(form, new Date(), available);
    setFieldErrors(errors);
    setSubmitError(undefined);
    if (Object.keys(errors).length > 0) return;

    const payload = toPayload(form);
    setIsBusy(true);
    Alert.alert(
      isScheduled ? '¿Programar transferencia?' : '¿Confirmar transferencia?',
      describe(payload),
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => setIsBusy(false) },
        { text: 'Confirmar', onPress: () => send(payload) },
      ],
      { cancelable: false },
    );
  }

  async function send(payload: TransferPayload) {
    try {
      const amount = formatCurrency(payload.value, payload.currency);
      if (!(await confirmIdentity(`Confirma tu transferencia de ${amount}`))) {
        setSubmitError('No se confirmó tu identidad. La transferencia no se envió.');
        return;
      }

      await sendTransfer(payload);
      setSentTransfer(payload);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError && error.status === 400
          ? 'Transferencia rechazada. Revisa los datos y el saldo disponible.'
          : // Sin respuesta, la transferencia pudo haberse hecho: repetirla a ciegas la duplicaría.
            'No fue posible confirmar la transferencia. Revisa la lista antes de repetirla.',
      );
    } finally {
      setIsBusy(false);
    }
  }

  if (sentTransfer) {
    return (
      <>
        <Stack.Screen options={{ title: 'Comprobante' }} />
        <TransferReceipt transfer={sentTransfer} onClose={() => router.dismissTo('/')} />
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.amount}>
          <AmountField
            label="Valor"
            cents={cents}
            currency={CURRENCY}
            onChange={setCents}
            error={fieldErrors.cents}
          />
          {available !== undefined && (
            <Text style={styles.available}>
              Saldo disponible: {formatCurrency(available, CURRENCY)}
            </Text>
          )}
        </View>
        <TextField
          label="CPF o CNPJ del destinatario"
          value={document}
          onChangeText={(text) => setDocument(formatDocument(text))}
          error={fieldErrors.document}
          autoCapitalize="characters"
          autoCorrect={false}
        />
        <DateField
          label="Fecha de la transferencia"
          value={date}
          minimumDate={today}
          onChange={setDate}
          error={fieldErrors.date}
        />
        {submitError !== undefined && (
          <Text accessibilityRole="alert" style={styles.error}>
            {submitError}
          </Text>
        )}
        <Button
          title={isScheduled ? 'Programar' : 'Transferir'}
          onPress={handleSubmit}
          loading={isBusy}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function describe({ value, currency, payeerDocument, transferDate }: TransferPayload): string {
  return [
    `Valor: ${formatCurrency(value, currency)}`,
    `Destinatario: ${formatDocument(payeerDocument)}`,
    `Fecha: ${formatIsoDate(transferDate)}`,
  ].join('\n');
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 16 },
  amount: { gap: 6 },
  available: { color: colors.textMuted, fontSize: 14 },
  error: { color: colors.error, fontSize: 14 },
});
