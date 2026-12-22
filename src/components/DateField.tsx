import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';
import { formatIsoDate, toIsoDate } from '@/utils/date';

type Props = {
  label: string;
  /** null cuando todavía no se eligió una fecha. */
  value: Date | null;
  minimumDate?: Date;
  onChange: (date: Date) => void;
  error?: string;
};

/** Usa el selector del sistema: calendario en diálogo en Android, compacto en iOS. */
export function DateField({ label, value, minimumDate, onChange, error }: Props) {
  const formattedValue = value ? formatIsoDate(toIsoDate(value)) : 'Elegir';
  // El selector compacto de iOS siempre muestra una fecha: sin valor se usa un botón.
  const usesButton = Platform.OS === 'android' || value === null;

  function handlePress() {
    if (Platform.OS !== 'android') {
      onChange(new Date());
      return;
    }
    DateTimePickerAndroid.open({
      mode: 'date',
      value: value ?? new Date(),
      minimumDate,
      onValueChange: (_event, date) => onChange(date),
      // Sin esto, la biblioteca recurre al onChange obsoleto al cancelar.
      onDismiss: () => {},
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      {usesButton ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityValue={{ text: formattedValue }}
          onPress={handlePress}
          style={[styles.input, error !== undefined && styles.inputError]}>
          <Text style={styles.value}>{formattedValue}</Text>
        </Pressable>
      ) : (
        <DateTimePicker
          accessibilityLabel={label}
          mode="date"
          display="compact"
          locale="es"
          accentColor={colors.primary}
          themeVariant="light"
          value={value}
          minimumDate={minimumDate}
          onValueChange={(_event, date) => onChange(date)}
          style={styles.iosPicker}
        />
      )}
      {error !== undefined && (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600' },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.error },
  value: { color: colors.text, fontSize: 16 },
  iosPicker: { alignSelf: 'flex-start' },
  error: { color: colors.error, fontSize: 14 },
});
