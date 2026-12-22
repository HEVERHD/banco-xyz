import { toIsoDate } from '@/utils/date';
import { isDocument, normalizeDocument } from '@/utils/document';

/** El formulario no ofrece otra moneda. */
export const CURRENCY = 'BRL';

export type TransferForm = {
  cents: number;
  document: string;
  date: Date;
};

export type TransferErrors = {
  cents?: string;
  document?: string;
  date?: string;
};

/** Cuerpo de POST /transfer; la API lo escribe "payeer". */
export type TransferPayload = {
  value: number;
  currency: string;
  payeerDocument: string;
  transferDate: string;
};

/** `available` es el saldo, si se conoce: la API tiene la última palabra. */
export function validateTransfer(
  form: TransferForm,
  today: Date,
  available?: number,
): TransferErrors {
  const errors: TransferErrors = {};

  if (form.cents <= 0) {
    errors.cents = 'Ingresa un valor mayor que cero.';
  } else if (
    available !== undefined &&
    form.cents > Math.round(available * 100) &&
    // Una transferencia programada solo necesita saldo cuando llega su fecha.
    toIsoDate(form.date) === toIsoDate(today)
  ) {
    errors.cents = 'El valor supera tu saldo disponible.';
  }
  if (!isDocument(normalizeDocument(form.document))) {
    errors.document = 'El CPF tiene 11 dígitos y el CNPJ, 14 caracteres.';
  }
  if (toIsoDate(form.date) < toIsoDate(today)) {
    errors.date = 'Elige hoy o una fecha futura.';
  }
  return errors;
}

export function toPayload({ cents, document, date }: TransferForm): TransferPayload {
  return {
    value: cents / 100,
    currency: CURRENCY,
    payeerDocument: normalizeDocument(document),
    transferDate: toIsoDate(date),
  };
}
