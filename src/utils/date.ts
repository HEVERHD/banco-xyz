/** Fecha local en el formato de la API (YYYY-MM-DD). `toISOString` usaría UTC y podría cambiar el día. */
export function toIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  // Las fechas inexistentes (2026-02-30) pasan al mes siguiente y dejan de coincidir.
  const [, year, month, day] = match.map(Number);
  return toIsoDate(new Date(year, month - 1, day)) === value;
}

/** Convierte YYYY-MM-DD en DD/MM/YYYY para mostrarla. */
export function formatIsoDate(value: string): string {
  return value.split('-').reverse().join('/');
}
