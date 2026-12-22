import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { DateField } from '@/components/DateField';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/features/auth/AuthContext';
import { sendTransfer } from '@/features/transfers/sendTransfer';
import {
  CURRENCY,
  parseCents,
  toPayload,
  validateTransfer,
  type TransferErrors,
  type TransferPayload,
} from '@/features/transfers/transferForm';
import { ApiError } from '@/services/api/client';
import { colors } from '@/theme';
import { formatCurrency } from '@/utils/currency';
import { formatIsoDate, toIsoDate } from '@/utils/date';

export default function TransferScreen() {
  const { authorizedRequest } = useAuth();
  const [cents, setCents] = useState(0);
  const [document, setDocument] = useState('');
  const [date, setDate] = useState(() => new Date());
  const [fieldErrors, setFieldErrors] = useState<TransferErrors>({});
  const [submitError, setSubmitError] = useState<string>();
  // Incluye la confirmación abierta, para que un doble toque no transfiera dos veces.
  const [isBusy, setIsBusy] = useState(false);

  const today = new Date();
  const isScheduled = toIsoDate(date) > toIsoDate(today);

  function handleSubmit() {
    const form = { cents, document, date };
    const errors = validateTransfer(form, new Date());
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
      await sendTransfer(authorizedRequest, payload);
      Alert.alert(isScheduled ? 'Transferencia programada' : 'Transferencia realizada');
      router.dismissTo('/');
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

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextField
          label="Valor"
          value={cents === 0 ? '' : formatCurrency(cents / 100, CURRENCY)}
          onChangeText={(text) => setCents(parseCents(text))}
          error={fieldErrors.cents}
          placeholder={formatCurrency(0, CURRENCY)}
          keyboardType="number-pad"
        />
        <TextField
          label="CPF o CNPJ del destinatario"
          value={document}
          onChangeText={setDocument}
          error={fieldErrors.document}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={18}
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
    `Destinatario: ${payeerDocument}`,
    `Fecha: ${formatIsoDate(transferDate)}`,
  ].join('\n');
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 16 },
  error: { color: colors.error, fontSize: 14 },
});
