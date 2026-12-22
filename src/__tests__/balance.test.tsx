import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter, testRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import { mockRequest } from '@/services/api/mock';
import { toIsoDate } from '@/utils/date';

import { resetAuthStore, testSession } from './session.fixture';

jest.mock('expo-secure-store');
jest.mock('@/services/api/mock', () => ({ MOCK_TOKEN: 'mock-token', mockRequest: jest.fn() }));

const api = jest.mocked(mockRequest);
let balanceResponse: { status: number; body: unknown };
let transfersResponse: { status: number; body: unknown };

function balanceOf(accountBalance: number) {
  return { status: 200, body: { currency: 'BRL', accountBalance } };
}

function transferTo(name: string, date: string) {
  return { value: 1, date, currency: 'BRL', payeer: { document: '11111111111', name } };
}

beforeEach(() => {
  resetAuthStore();
  balanceResponse = balanceOf(100);
  transfersResponse = { status: 200, body: [] };
  // resetAllMocks borraría también los mocks internos de React Native.
  api.mockReset();
  api.mockImplementation(async (path) =>
    path === '/balance' ? balanceResponse : transfersResponse,
  );
  jest.mocked(SecureStore.deleteItemAsync).mockReset();
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(testSession));
});

describe('página inicial', () => {
  it('muestra el saldo formateado, pedido con el token de la sesión', async () => {
    balanceResponse = balanceOf(1234.5);
    await renderRouter('src/app');

    expect(await screen.findByText('R$ 1.234,50')).toBeOnTheScreen();
    expect(api).toHaveBeenCalledWith('/balance', { method: 'GET', token: testSession.token });
  });

  it('oculta y vuelve a mostrar el saldo', async () => {
    await renderRouter('src/app');
    await screen.findByText('R$ 100,00');

    await fireEvent.press(screen.getByRole('button', { name: 'Ocultar saldo' }));
    expect(screen.queryByText('R$ 100,00')).toBeNull();
    expect(screen.getByLabelText('Saldo oculto')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar saldo' }));
    expect(screen.getByText('R$ 100,00')).toBeOnTheScreen();
  });

  it('muestra las tres últimas transferencias realizadas, sin las programadas', async () => {
    transfersResponse.body = [
      transferTo('Cuarta', '2026-01-01'),
      transferTo('Futura', '2999-01-01'),
      transferTo('Tercera', '2026-01-02'),
      transferTo('Primera', toIsoDate(new Date())),
      transferTo('Segunda', '2026-01-03'),
    ];
    await renderRouter('src/app');

    expect(await screen.findByText('Primera')).toBeOnTheScreen();
    expect(screen.getByText('Segunda')).toBeOnTheScreen();
    expect(screen.getByText('Tercera')).toBeOnTheScreen();
    expect(screen.queryByText('Cuarta')).toBeNull();
    expect(screen.queryByText('Futura')).toBeNull();
  });

  it('se actualiza al volver a la página inicial', async () => {
    await renderRouter('src/app');
    await screen.findByText('R$ 100,00');

    balanceResponse = balanceOf(60);
    await testRouter.push('/transfer');
    await testRouter.back('/');

    expect(await screen.findByText('R$ 60,00')).toBeOnTheScreen();
  });

  it.each([
    ['fallo del servidor', { status: 500, body: null }],
    ['respuesta fuera del contrato', { status: 200, body: { currency: 'reales', accountBalance: 1 } }],
  ])('con %s, permite reintentar', async (_, response) => {
    balanceResponse = response;
    await renderRouter('src/app');
    const retry = await screen.findByRole('button', { name: 'Reintentar' });

    balanceResponse = balanceOf(100);
    await fireEvent.press(retry);

    expect(await screen.findByText('R$ 100,00')).toBeOnTheScreen();
  });

  it.each([
    ['', undefined],
    [' aunque no logre borrar el token', new Error('keystore')],
  ])('con token rechazado (401), cierra la sesión%s', async (_, storageError) => {
    if (storageError) jest.mocked(SecureStore.deleteItemAsync).mockRejectedValue(storageError);
    else jest.mocked(SecureStore.deleteItemAsync).mockResolvedValue(undefined);
    balanceResponse = { status: 401, body: null };
    transfersResponse = { status: 401, body: null };
    await renderRouter('src/app');

    expect(await screen.findByLabelText('Contraseña')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
  });
});
