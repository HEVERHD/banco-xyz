/** Quita la puntuación: "123.456.789-01" pasa a ser "12345678901". */
export function normalizeDocument(value: string): string {
  return value.replace(/[\s./-]/g, '').toUpperCase();
}

/**
 * Revisa solo el formato: CPF (11 dígitos) o CNPJ (14 posiciones, que pueden tener
 * letras en las 12 primeras). Los dígitos verificadores quedan a cargo de la API.
 */
export function isDocument(value: string): boolean {
  return /^(\d{11}|[A-Z\d]{12}\d{2})$/.test(value);
}
