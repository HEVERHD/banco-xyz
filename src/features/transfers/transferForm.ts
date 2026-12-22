import { toIsoDate } from '@/utils/date';
import { isDocument, normalizeDocument } from '@/utils/document';

/** El formulario no ofrece otra moneda. */
export const CURRENCY = 'BRL';

// Mantiene los centavos muy por debajo del límite de precisión de un number.
const MAX_AMOUNT_DIGITS = 11;

export type TransferForm = {
  /** En centavos, para que el valor digitado sea siempre un entero exacto. */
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

/** Los dígitos entran por la derecha: "5" es R$ 0,05 y "500" es R$ 5,00. */
export function parseCents(text: string): number {
  return Number(text.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_AMOUNT_DIGITS));
}

export function validateTransfer(form: TransferForm, today: Date): TransferErrors {
  const errors: TransferErrors = {};

  if (form.cents <= 0) {
    errors.cents = 'Ingresa un valor mayor que cero.';
  }
  if (!isDocument(normalizeDocument(form.document))) {
    errors.document = 'Ingresa un CPF o CNPJ válido.';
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
