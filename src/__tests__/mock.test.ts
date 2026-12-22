import { MOCK_TOKEN, mockRequest } from '@/services/api/mock';
import { isIsoDate, toIsoDate } from '@/utils/date';

const today = toIsoDate(new Date());
const future = '2999-01-15';
const validTransfer = {
  value: 100.1,
  currency: 'BRL',
  payeerDocument: '11111111111',
  transferDate: today,
};

async function get(path: string) {
  return (await mockRequest(path, { method: 'GET', token: MOCK_TOKEN })).body;
}

async function getBalance() {
  return ((await get('/balance')) as { accountBalance: number }).accountBalance;
}

function transfer(body: object) {
  return mockRequest('/transfer', { method: 'POST', token: MOCK_TOKEN, body });
}

describe('API simulada', () => {
  it.each([
    ['GET', '/balance'],
    ['POST', '/transfer'],
    ['GET', '/transferlist'],
  ] as const)('%s %s exige un token válido', async (method, path) => {
    await expect(mockRequest(path, { method })).resolves.toMatchObject({ status: 401 });
    await expect(mockRequest(path, { method, token: 'otro' })).resolves.toMatchObject({
      status: 401,
    });
  });

  it('una transferencia de hoy descuenta del saldo y entra en la lista', async () => {
    const before = await getBalance();

    await expect(transfer(validTransfer)).resolves.toEqual({
      status: 200,
      body: { status: 'success' },
    });

    expect(await getBalance()).toBeCloseTo(before - 100.1, 2);
    expect(((await get('/transferlist')) as unknown[])[0]).toEqual({
      value: 100.1,
      date: today,
      currency: 'BRL',
      payeer: { document: '11111111111', name: 'Ana Ejemplo' },
    });
  });

  it('una transferencia programada entra en la lista sin descontar del saldo', async () => {
    const before = await getBalance();

    await transfer({ ...validTransfer, transferDate: future });

    expect(await getBalance()).toBe(before);
    expect(((await get('/transferlist')) as unknown[])[0]).toMatchObject({ date: future });
  });

  it.each([
    ['valor cero', { value: 0 }],
    ['valor negativo', { value: -5 }],
    ['valor superior al saldo', { value: 1_000_000 }],
    ['otra moneda', { currency: 'USD' }],
    ['documento inválido', { payeerDocument: '123' }],
    ['fecha pasada', { transferDate: '2020-01-01' }],
    ['fecha inexistente', { transferDate: '2999-02-30' }],
  ])('rechaza %s sin alterar la cuenta', async (_, change) => {
    const before = await get('/transferlist');

    await expect(transfer({ ...validTransfer, ...change })).resolves.toMatchObject({ status: 400 });

    expect(await get('/transferlist')).toEqual(before);
  });
});

describe('fechas', () => {
  it('usa el día local, con ceros a la izquierda', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it.each([
    ['2028-02-29', true],
    ['2026-02-29', false],
    ['2026-13-01', false],
    ['05/01/2026', false],
  ])('isIsoDate(%s) es %s', (value, expected) => {
    expect(isIsoDate(value)).toBe(expected);
  });
});
