import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter, testRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import { mockRequest } from '@/services/api/mock';

import { resetAuthStore, testSession } from './session.fixture';

jest.mock('expo-secure-store');
jest.mock('@/services/api/mock', () => ({ MOCK_TOKEN: 'mock-token', mockRequest: jest.fn() }));

const api = jest.mocked(mockRequest);

function balanceOf(accountBalance: number) {
  return { status: 200, body: { currency: 'BRL', accountBalance } };
}

beforeEach(() => {
  resetAuthStore();
  // resetAllMocks borraría también los mocks internos de React Native.
  api.mockReset();
  jest.mocked(SecureStore.deleteItemAsync).mockReset();
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(testSession));
});

describe('saldo', () => {
  it('muestra el saldo formateado, pedido con el token de la sesión', async () => {
    api.mockResolvedValue(balanceOf(1234.5));
    await renderRouter('src/app');

    expect(await screen.findByText('R$ 1.234,50')).toBeOnTheScreen();
    expect(api).toHaveBeenCalledWith('/balance', { method: 'GET', token: testSession.token });
  });

  it('se actualiza al volver a la página inicial', async () => {
    api.mockResolvedValue(balanceOf(100));
    await renderRouter('src/app');
    await screen.findByText('R$ 100,00');

    api.mockResolvedValue(balanceOf(60));
    await testRouter.push('/transfer');
    await testRouter.back('/');

    expect(await screen.findByText('R$ 60,00')).toBeOnTheScreen();
  });

  it.each([
    ['fallo del servidor', { status: 500, body: null }],
    ['respuesta fuera del contrato', { status: 200, body: { currency: 'reales', accountBalance: 1 } }],
  ])('con %s, permite reintentar', async (_, response) => {
    api.mockResolvedValueOnce(response).mockResolvedValue(balanceOf(100));
    await renderRouter('src/app');

    await fireEvent.press(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('R$ 100,00')).toBeOnTheScreen();
  });

  it.each([
    ['', undefined],
    [' aunque no logre borrar el token', new Error('keystore')],
  ])('con token rechazado (401), cierra la sesión%s', async (_, storageError) => {
    if (storageError) jest.mocked(SecureStore.deleteItemAsync).mockRejectedValue(storageError);
    else jest.mocked(SecureStore.deleteItemAsync).mockResolvedValue(undefined);
    api.mockResolvedValue({ status: 401, body: null });
    await renderRouter('src/app');

    expect(await screen.findByLabelText('Contraseña')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
  });
});
