import { isCurrencyCode } from '@/utils/currency';
import { isIsoDate } from '@/utils/date';

import type { Transfer } from './transferList';

/** Elemento de GET /transferlist, tal como lo envía la API: el destinatario es "payeer". */
export type ApiTransfer = {
  value: number;
  date: string;
  currency: string;
  payeer: { document: string; name: string };
};

export function isApiTransferList(value: unknown): value is ApiTransfer[] {
  return Array.isArray(value) && value.every(isApiTransfer);
}

function isApiTransfer(value: unknown): value is ApiTransfer {
  const transfer = value as Partial<ApiTransfer> | null | undefined;
  return (
    Number.isFinite(transfer?.value) &&
    typeof transfer?.date === 'string' &&
    isIsoDate(transfer.date) &&
    isCurrencyCode(transfer.currency) &&
    typeof transfer.payeer?.document === 'string' &&
    typeof transfer.payeer.name === 'string'
  );
}

/** Traduce la respuesta al modelo de la app, para que las pantallas no dependan de la API. */
export function adaptTransfer({ value, date, currency, payeer }: ApiTransfer): Transfer {
  return {
    value,
    date,
    currency,
    recipient: { document: payeer.document, name: payeer.name },
  };
}
