import { toIsoDate } from '@/utils/date';

export type Transfer = {
  value: number;
  date: string;
  currency: string;
  recipient: { document: string; name: string };
};

export type TransferFilters = {
  name: string;
  /** Los límites son inclusivos; 0 o null significa sin límite. */
  minCents: number;
  maxCents: number;
  from: Date | null;
  to: Date | null;
};

export const NO_FILTERS: TransferFilters = {
  name: '',
  minCents: 0,
  maxCents: 0,
  from: null,
  to: null,
};

/** Cuenta los filtros que no son el nombre, que siempre está a la vista. */
export function countAdvancedFilters({ minCents, maxCents, from, to }: TransferFilters): number {
  return [minCents, maxCents, from, to].filter(Boolean).length;
}

/** Devuelve las que cumplen todos los filtros, de la más reciente a la más antigua. */
export function filterTransfers(transfers: Transfer[], filters: TransferFilters): Transfer[] {
  const name = normalizeText(filters.name);
  // Las fechas YYYY-MM-DD se ordenan igual como texto que como fecha.
  const from = filters.from && toIsoDate(filters.from);
  const to = filters.to && toIsoDate(filters.to);

  return transfers
    .filter(({ value, date, recipient }) => {
      const cents = Math.round(value * 100);
      return (
        normalizeText(recipient.name).includes(name) &&
        cents >= filters.minCents &&
        (filters.maxCents === 0 || cents <= filters.maxCents) &&
        (!from || date >= from) &&
        (!to || date <= to)
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Ignora mayúsculas y tildes: "José" se encuentra con "jose". */
function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}
