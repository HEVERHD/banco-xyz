import type { ReactNode, Ref } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { colors } from '@/theme';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  /** Contenido al final del campo, como un botón. */
  trailing?: ReactNode;
  ref?: Ref<TextInputInstance>;
};

export function TextField({ label, error, trailing, ref, ...inputProps }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, error !== undefined && styles.fieldError]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          {...inputProps}
        />
        {trailing}
      </View>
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
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  fieldError: { borderColor: colors.error },
  input: { flex: 1, minHeight: 48, paddingHorizontal: 12, color: colors.text, fontSize: 16 },
  error: { color: colors.error, fontSize: 14 },
});
