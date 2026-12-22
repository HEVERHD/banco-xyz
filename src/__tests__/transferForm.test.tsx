import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';

import { parseCents } from '@/components/AmountField';
import { DateField } from '@/components/DateField';
import { validateTransfer } from '@/features/transfers/transferForm';
import { formatDocument, isDocument, maskDocument, normalizeDocument } from '@/utils/document';

jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

describe('formulario de transferencia', () => {
  it.each([
    ['', 0],
    ['5', 5],
    ['R$ 0,055', 55],
    ['R$ 1.234,56', 123456],
    ['999999999999999', 99999999999],
  ])('parseCents(%s) es %i', (text, expected) => {
    expect(parseCents(text)).toBe(expected);
  });

  it.each([
    ['111.111.111-11', true],
    ['33.333.333/0001-33', true],
    ['12.abc.345/01de-35', true],
    ['1111111111', false],
    ['ABCDEFGHIJK', false],
    ['', false],
  ])('documento %s: %s', (value, expected) => {
    expect(isDocument(normalizeDocument(value))).toBe(expected);
  });

  it.each([
    ['', ''],
    ['111', '111'],
    ['1111', '111.1'],
    ['11111111111', '111.111.111-11'],
    ['111111111112', '11.111.111/1112'],
    ['12abc34501de35', '12.ABC.345/01DE-35'],
    ['33.333.333/0001-3399', '33.333.333/0001-33'],
  ])('formatDocument(%s) es %s', (value, expected) => {
    expect(formatDocument(value)).toBe(expected);
  });

  it('exige saldo solo para transferir hoy', () => {
    const today = new Date(2026, 5, 10);
    const form = { cents: 1001, document: '11111111111', date: today };

    expect(validateTransfer(form, today, 10)).toEqual({
      cents: 'El valor supera tu saldo disponible.',
    });
    expect(validateTransfer(form, today, 10.01)).toEqual({});
    expect(validateTransfer(form, today)).toEqual({});
    expect(validateTransfer({ ...form, date: new Date(2026, 5, 11) }, today, 10)).toEqual({});
  });

  it('acepta hoy a cualquier hora y rechaza ayer', () => {
    const form = { cents: 1, document: '11111111111' };
    const now = new Date(2026, 5, 10, 18);

    expect(validateTransfer({ ...form, date: new Date(2026, 5, 10, 0) }, now)).toEqual({});
    expect(validateTransfer({ ...form, date: new Date(2026, 5, 9, 23) }, now)).toEqual({
      date: 'Elige hoy o una fecha futura.',
    });
  });

  it('en Android, abre el calendario del sistema y devuelve la fecha', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const onChange = jest.fn();
    const today = new Date(2026, 5, 10);
    await render(<DateField label="Fecha" value={today} minimumDate={today} onChange={onChange} />);
    expect(screen.getByText('10/06/2026')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Fecha' }));
    const options = jest.mocked(DateTimePickerAndroid.open).mock.calls[0][0];
    expect(options.minimumDate).toBe(today);

    const chosen = new Date(2026, 6, 1);
    options.onValueChange?.({ nativeEvent: { timestamp: chosen.getTime(), utcOffset: 0 } }, chosen);
    expect(onChange).toHaveBeenCalledWith(chosen);
  });
});

describe('maskDocument', () => {
  it.each([
    ['oculta parte del CPF', '12345678901', '***.456.789-**'],
    ['deja completo el CNPJ', '12ABC34501DE35', '12.ABC.345/01DE-35'],
  ])('%s', (_, document, expected) => {
    expect(maskDocument(document)).toBe(expected);
  });
});
