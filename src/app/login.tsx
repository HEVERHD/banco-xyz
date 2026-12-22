import { useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  type TextInputInstance,
} from 'react-native';

import { Button } from '@/components/Button';
import { PasswordField } from '@/components/PasswordField';
import { TextField } from '@/components/TextField';
import { useAuthStore } from '@/features/auth/authStore';
import { validateCredentials, type CredentialErrors } from '@/features/auth/validateCredentials';
import { ApiError } from '@/services/api/client';
import { colors } from '@/theme';

export default function LoginScreen() {
  const signIn = useAuthStore((state) => state.signIn);
  const passwordRef = useRef<TextInputInstance>(null);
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
        <Image
          accessible={false}
          source={require('../../assets/splash-icon.png')}
          style={styles.logo}
        />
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
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <PasswordField
          ref={passwordRef}
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          error={fieldErrors.password}
          returnKeyType="go"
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
  logo: { width: 88, height: 88, alignSelf: 'center', tintColor: colors.primary },
  title: { color: colors.primary, fontSize: 32, fontWeight: '700', textAlign: 'center' },
  error: { color: colors.error, fontSize: 14, textAlign: 'center' },
});
