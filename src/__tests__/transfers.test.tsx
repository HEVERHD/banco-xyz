import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import {
  filterTransfers,
  isTransferList,
  NO_FILTERS,
  type Transfer,
} from '@/features/transfers/transferList';
import { mockRequest } from '@/services/api/mock';

import { resetAuthStore, testSession } from './session.fixture';

jest.mock('expo-secure-store');
jest.mock('@/services/api/mock', () => ({ MOCK_TOKEN: 'mock-token', mockRequest: jest.fn() }));
jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: jest.requireActual('react-native').View,
}));

const api = jest.mocked(mockRequest);

function createTransfer(name: string, value: number, date: string): Transfer {
  return { value, date, currency: 'BRL', payeer: { document: '11111111111', name } };
}

const jose = createTransfer('José Ejemplo', 19.99, '2026-03-10');
const ana = createTransfer('Ana Ejemplo', 500, '2026-01-05');
const scheduled = createTransfer('Tienda Ejemplo', 80, '2999-01-15');
const transfers = [ana, scheduled, jose];

function names() {
  return screen.queryAllByText(/Ejemplo$/).map((element) => element.props.children);
}

beforeEach(() => {
  resetAuthStore();
  api.mockReset();
  api.mockResolvedValue({ status: 200, body: transfers });
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(testSession));
});

describe('filterTransfers', () => {
  it.each([
    ['sin filtros, ordena por fecha descendente', {}, [scheduled, jose, ana]],
    ['nombre, sin distinguir tildes ni mayúsculas', { name: ' JOSE ' }, [jose]],
    ['valor mínimo inclusivo', { minCents: 8000 }, [scheduled, ana]],
    ['valor máximo inclusivo, con centavos', { maxCents: 1999 }, [jose]],
    ['fecha inicial inclusiva', { from: new Date(2026, 2, 10, 23) }, [scheduled, jose]],
    ['fecha final inclusiva', { to: new Date(2026, 0, 5, 0) }, [ana]],
    ['todos combinados', { name: 'ejemplo', minCents: 1, to: new Date(2026, 11, 31) }, [jose, ana]],
  ])('%s', (_, filters, expected) => {
    expect(filterTransfers(transfers, { ...NO_FILTERS, ...filters })).toEqual(expected);
  });

  it('no modifica la lista original', () => {
    const original = [...transfers];
    filterTransfers(transfers, NO_FILTERS);
    expect(transfers).toEqual(original);
  });
});

describe('isTransferList', () => {
  it.each([
    ['null', null, false],
    ['lista vacía', [], true],
    ['fecha inválida', [{ ...ana, date: '05/01/2026' }], false],
    ['sin destinatario', [{ ...ana, payeer: undefined }], false],
  ])('%s: %s', (_, value, expected) => {
    expect(isTransferList(value)).toBe(expected);
  });
});

describe('pantalla de transferencias', () => {
  it('muestra destinatario, valor y fecha, y marca solo las programadas', async () => {
    await renderRouter('src/app', { initialUrl: '/transfers' });

    expect(await screen.findByText('José Ejemplo')).toBeOnTheScreen();
    expect(screen.getByText('R$ 19,99')).toBeOnTheScreen();
    expect(screen.getByText('10/03/2026')).toBeOnTheScreen();
    expect(screen.getAllByText('Programada')).toHaveLength(1);
    expect(api).toHaveBeenCalledWith('/transferlist', { method: 'GET', token: testSession.token });
  });

  it('filtra por nombre y permite limpiar', async () => {
    await renderRouter('src/app', { initialUrl: '/transfers' });

    await fireEvent.changeText(await screen.findByLabelText('Nombre del destinatario'), 'ana');
    expect(names()).toEqual(['Ana Ejemplo']);

    await fireEvent.changeText(screen.getByLabelText('Nombre del destinatario'), 'nadie');
    expect(screen.getByText('Ninguna transferencia coincide con los filtros.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Limpiar' }));
    expect(names()).toHaveLength(3);
  });

  it('filtra por valor y por fecha', async () => {
    await renderRouter('src/app', { initialUrl: '/transfers' });
    await fireEvent.press(await screen.findByRole('button', { name: 'Más filtros' }));

    await fireEvent.changeText(screen.getByLabelText('Valor mínimo'), '5000');
    expect(names()).toEqual(['Tienda Ejemplo', 'Ana Ejemplo']);

    expect(screen.getByRole('button', { name: 'Menos filtros (1)' })).toBeOnTheScreen();

    // El primer toque elige hoy; después aparece el selector del sistema.
    await fireEvent.press(screen.getByRole('button', { name: 'Hasta' }));
    await fireEvent(screen.getByLabelText('Hasta'), 'valueChange', {}, new Date(2026, 1, 1));
    expect(names()).toEqual(['Ana Ejemplo']);
  });

  it('se actualiza al deslizar hacia abajo', async () => {
    await renderRouter('src/app', { initialUrl: '/transfers' });
    const list = await screen.findByTestId('transfer-list');

    api.mockResolvedValue({ status: 200, body: [ana] });
    await act(async () => list.props.refreshControl.props.onRefresh());

    expect(names()).toEqual(['Ana Ejemplo']);
  });

  it('avisa cuando no hay transferencias', async () => {
    api.mockResolvedValue({ status: 200, body: [] });
    await renderRouter('src/app', { initialUrl: '/transfers' });

    expect(await screen.findByText('Todavía no hay transferencias.')).toBeOnTheScreen();
  });

  it('ante un fallo, permite reintentar', async () => {
    api.mockResolvedValueOnce({ status: 500, body: null });
    await renderRouter('src/app', { initialUrl: '/transfers' });

    await fireEvent.press(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('José Ejemplo')).toBeOnTheScreen();
  });
});
