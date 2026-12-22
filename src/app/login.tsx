import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { useAuthStore } from '@/features/auth/authStore';
import { validateCredentials, type CredentialErrors } from '@/features/auth/validateCredentials';
import { ApiError } from '@/services/api/client';
import { colors } from '@/theme';

export default function LoginScreen() {
  const signIn = useAuthStore((state) => state.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<CredentialErrors>({});
  const [submitError, setSubmitError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    const errors = validateCredentials(trimmedEmail, password);
    setFieldErrors(errors);
    setSubmitError(undefined);
    if (errors.email || errors.password) return;

    setIsSubmitting(true);
    try {
      // Con la sesión creada, la protección de rutas de _layout lleva a la página inicial.
      await signIn(trimmedEmail, password);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError && error.status === 401
          ? 'Correo o contraseña incorrectos.'
          : 'No fue posible ingresar. Inténtalo de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={styles.title}>
          BancoXYZ
        </Text>
        <TextField
          label="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          error={fieldErrors.email}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <TextField
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          error={fieldErrors.password}
          autoCapitalize="none"
          autoComplete="current-password"
          secureTextEntry
          onSubmitEditing={handleSubmit}
        />
        {submitError !== undefined && (
          <Text accessibilityRole="alert" style={styles.error}>
            {submitError}
          </Text>
        )}
        <Button title="Ingresar" onPress={handleSubmit} loading={isSubmitting} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 },
  title: { color: colors.primary, fontSize: 32, fontWeight: '700', textAlign: 'center' },
  error: { color: colors.error, fontSize: 14, textAlign: 'center' },
});
