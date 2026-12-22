import { isIsoDate, toIsoDate } from '@/utils/date';
import { isDocument } from '@/utils/document';

import type { ApiRequest, ApiResponse } from './client';

/** Cuenta ficticia, válida solo en la API simulada. */
export const DEMO_ACCOUNT = {
  email: 'cliente@bancoxyz.test',
  password: 'demo1234',
};

export const MOCK_TOKEN = 'mock-token';

const CURRENCY = 'BRL';
const INITIAL_BALANCE = 5_000;

/** Destinatarios ficticios. La API recibe solo el documento, pero también lista el nombre. */
const PAYEE_NAMES: Record<string, string> = {
  '11111111111': 'Ana Ejemplo',
  '22222222222': 'Bruno Ejemplo',
  '33333333000133': 'Tienda Ejemplo Ltda',
};

type Transfer = {
  value: number;
  date: string;
  currency: string;
  payeer: { document: string; name: string };
};

// Vive solo en memoria: al reiniciar la app, vuelve al estado inicial.
const transfers: Transfer[] = [
  createTransfer(350.5, daysFromToday(-2), '11111111111'),
  createTransfer(1_200, daysFromToday(-10), '33333333000133'),
  createTransfer(80, daysFromToday(-35), '22222222222'),
];

/** Simula la API documentada mientras EXPO_PUBLIC_API_URL no esté definida. */
export async function mockRequest(path: string, options: ApiRequest): Promise<ApiResponse> {
  const route = `${options.method} ${path}`;

  if (route === 'POST /login') return login(options.body);
  if (options.token !== MOCK_TOKEN) return failure(401);

  switch (route) {
    case 'GET /balance':
      return success({ currency: CURRENCY, accountBalance: currentBalance() });
    case 'POST /transfer':
      return transfer(options.body);
    case 'GET /transferlist':
      return success(transfers.map((item) => ({ ...item, payeer: { ...item.payeer } })));
    default:
      return failure(404);
  }
}

function login(body: unknown): ApiResponse {
  const { email, password } = body as { email: string; password: string };

  if (email !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
    return failure(401);
  }
  return success({ token: MOCK_TOKEN, user: { id: 1, name: 'Cliente Demo', email } });
}

function transfer(body: unknown): ApiResponse {
  const { value, currency, payeerDocument, transferDate } = body as {
    value: number;
    currency: string;
    payeerDocument: string;
    transferDate: string;
  };
  const today = toIsoDate(new Date());

  const isValid =
    Number.isFinite(value) &&
    value > 0 &&
    currency === CURRENCY &&
    isDocument(payeerDocument) &&
    isIsoDate(transferDate) &&
    transferDate >= today;
  // Una transferencia programada solo necesita saldo el día en que se debita.
  const hasFunds = transferDate > today || value <= currentBalance();

  if (!isValid || !hasFunds) return failure(400);

  transfers.unshift(createTransfer(value, transferDate, payeerDocument));
  return success({ status: 'success' });
}

/** Las programadas están en la lista, pero solo descuentan del saldo al llegar la fecha. */
function currentBalance(): number {
  const today = toIsoDate(new Date());
  const debited = transfers
    .filter(({ date }) => date <= today)
    .reduce((total, { value }) => total + value, 0);
  return Math.round((INITIAL_BALANCE - debited) * 100) / 100;
}

function createTransfer(value: number, date: string, document: string): Transfer {
  const name = PAYEE_NAMES[document] ?? `Destinatario ${document.slice(-4)}`;
  return { value, date, currency: CURRENCY, payeer: { document, name } };
}

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function success(body: unknown): ApiResponse {
  return { status: 200, body };
}

function failure(status: number): ApiResponse {
  return { status, body: null };
}
