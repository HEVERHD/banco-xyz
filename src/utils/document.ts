/** Quita la puntuación: "123.456.789-01" pasa a ser "12345678901". */
export function normalizeDocument(value: string): string {
  return value.replace(/[^a-z\d]/gi, '').toUpperCase();
}

/**
 * Revisa solo el formato: CPF (11 dígitos) o CNPJ (14 posiciones, que pueden tener
 * letras en las 12 primeras). Los dígitos verificadores quedan a cargo de la API.
 */
export function isDocument(value: string): boolean {
  return /^(\d{11}|[A-Z\d]{12}\d{2})$/.test(value);
}

/** Aplica la máscara de CPF o CNPJ, también a un documento a medio escribir. */
export function formatDocument(value: string): string {
  const document = normalizeDocument(value).slice(0, 14);

  return /^\d{0,11}$/.test(document)
    ? applyMask(document, '###.###.###-##')
    : applyMask(document, '##.###.###/####-##');
}

/**
 * Documento para mostrar fuera de la app. Oculta parte del CPF, que identifica a una
 * persona; el CNPJ es un dato público de la empresa y queda completo.
 */
export function maskDocument(value: string): string {
  const document = formatDocument(value);

  return document.length === 14 ? `***${document.slice(3, 12)}**` : document;
}

function applyMask(text: string, mask: string): string {
  let result = '';
  let position = 0;

  for (const symbol of mask) {
    if (position === text.length) break;
    result += symbol === '#' ? text[position++] : symbol;
  }
  return result;
}
