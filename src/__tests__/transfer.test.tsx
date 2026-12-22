import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';
import { Alert, type AlertButton } from 'react-native';

import { confirmIdentity } from '@/features/transfers/confirmIdentity';
import { mockRequest } from '@/services/api/mock';
import { toIsoDate } from '@/utils/date';

import { resetAuthStore, testSession } from './session.fixture';

jest.mock('expo-secure-store');
jest.mock('@/features/transfers/confirmIdentity');
jest.mock('@/services/api/mock', () => ({ MOCK_TOKEN: 'mock-token', mockRequest: jest.fn() }));
jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: jest.requireActual('react-native').View,
}));

const alert = jest.spyOn(Alert, 'alert');
const api = jest.mocked(mockRequest);
let transferResponse: { status: number; body: unknown };

function sentTransfers() {
  return api.mock.calls.filter(([path]) => path === '/transfer').map(([, { body }]) => body);
}

async function fillForm(amount: string, document: string) {
  await renderRouter('src/app', { initialUrl: '/transfer' });
  await fireEvent.changeText(await screen.findByLabelText('Valor'), amount);
  await fireEvent.changeText(screen.getByLabelText('CPF o CNPJ del destinatario'), document);
}

async function answerConfirmation(answer: 'Confirmar' | 'Cancelar') {
  const buttons = alert.mock.calls[0][2] as AlertButton[];
  await act(async () => buttons.find(({ text }) => text === answer)?.onPress?.());
}

beforeEach(() => {
  resetAuthStore();
  // resetAllMocks borraría también los mocks internos de React Native.
  alert.mockReset();
  api.mockReset();
  jest.mocked(confirmIdentity).mockReset().mockResolvedValue(true);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(testSession));
  transferResponse = { status: 200, body: { status: 'success' } };
  api.mockImplementation(async (path) =>
    path === '/transfer'
      ? transferResponse
      : {
          status: 200,
          body: path === '/balance' ? { currency: 'BRL', accountBalance: 100 } : [],
        },
  );
});

describe('transferencia', () => {
  it('pide confirmación, envía para hoy y vuelve al inicio', async () => {
    await fillForm('1050', '111.111.111-11');
    expect(screen.getByLabelText('Valor').props.value).toMatch(/^R\$\s10,50$/);

    await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));
    expect(alert.mock.calls[0][0]).toBe('¿Confirmar transferencia?');
    expect(sentTransfers()).toEqual([]);
    await answerConfirmation('Confirmar');

    expect(sentTransfers()).toEqual([
      {
        value: 10.5,
        currency: 'BRL',
        payeerDocument: '11111111111',
        transferDate: toIsoDate(new Date()),
      },
    ]);
    expect(await screen.findByText('Transferencia realizada')).toBeOnTheScreen();
    expect(screen.getByText('111.111.111-11')).toBeOnTheScreen();
    expect(screen.getByText('R$ 10,50')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));
    expect(await screen.findByText('Saldo actual')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  });

  it('programa para la fecha futura elegida', async () => {
    await fillForm('500', '11111111111');
    await fireEvent(
      screen.getByLabelText('Fecha de la transferencia'),
      'valueChange',
      {},
      new Date(2999, 0, 15),
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Programar' }));
    await answerConfirmation('Confirmar');

    expect(sentTransfers()).toEqual([expect.objectContaining({ transferDate: '2999-01-15' })]);
    expect(await screen.findByText('Transferencia programada')).toBeOnTheScreen();
  });

  it('no envía nada al cancelar y permite intentar de nuevo', async () => {
    await fillForm('500', '11111111111');

    await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));
    expect(screen.getByRole('button', { name: 'Transferir' })).toBeDisabled();
    await answerConfirmation('Cancelar');

    expect(sentTransfers()).toEqual([]);
    expect(screen.getByRole('button', { name: 'Transferir' })).toBeEnabled();
  });

  it('no envía nada si no se confirma la identidad, y permite intentar de nuevo', async () => {
    jest.mocked(confirmIdentity).mockResolvedValue(false);
    await fillForm('500', '11111111111');

    await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));
    await answerConfirmation('Confirmar');

    expect(
      screen.getByText('No se confirmó tu identidad. La transferencia no se envió.'),
    ).toBeOnTheScreen();
    expect(sentTransfers()).toEqual([]);
    expect(screen.getByRole('button', { name: 'Transferir' })).toBeEnabled();
  });

  it('muestra los errores de los campos sin pedir confirmación', async () => {
    await fillForm('', '123');

    await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));

    expect(screen.getByText('Ingresa un valor mayor que cero.')).toBeOnTheScreen();
    expect(screen.getByText('El CPF tiene 11 dígitos y el CNPJ, 14 caracteres.')).toBeOnTheScreen();
    expect(alert).not.toHaveBeenCalled();
  });

  it('muestra el saldo disponible y no deja superarlo', async () => {
    await fillForm('10001', '11111111111');
    expect(await screen.findByText(/^Saldo disponible: R\$\s100,00$/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));

    expect(screen.getByText('El valor supera tu saldo disponible.')).toBeOnTheScreen();
    expect(alert).not.toHaveBeenCalled();
  });

  it.each([
    ['400', { status: 400, body: null }, /^Transferencia rechazada/],
    ['status "error"', { status: 200, body: { status: 'error' } }, /^Transferencia rechazada/],
    ['fallo del servidor', { status: 500, body: null }, /^No fue posible confirmar/],
    ['respuesta inesperada', { status: 200, body: null }, /^No fue posible confirmar/],
  ])('con %s, avisa y conserva el formulario', async (_, response, message) => {
    transferResponse = response;
    await fillForm('500', '11111111111');

    await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));
    await answerConfirmation('Confirmar');

    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(screen).toHavePathname('/transfer');
    expect(screen.getByLabelText('CPF o CNPJ del destinatario').props.value).toBe(
      '111.111.111-11',
    );
  });
});
