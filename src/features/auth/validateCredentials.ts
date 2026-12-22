export type CredentialErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCredentials(email: string, password: string): CredentialErrors {
  const errors: CredentialErrors = {};

  if (!email) {
    errors.email = 'Ingresa el correo electrónico.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Correo electrónico inválido.';
  }
  if (!password) {
    errors.password = 'Ingresa la contraseña.';
  }
  return errors;
}
