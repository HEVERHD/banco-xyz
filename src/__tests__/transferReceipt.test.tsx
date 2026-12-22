import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Share } from 'react-native';

import { TransferReceipt } from '@/features/transfers/TransferReceipt';

const alert = jest.spyOn(Alert, 'alert');
const share = jest.spyOn(Share, 'share');

async function shareReceipt(transferDate: string) {
  const transfer = { value: 10.5, currency: 'BRL', payeerDocument: '12345678901', transferDate };
  await render(<TransferReceipt transfer={transfer} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Compartir comprobante' }));
}

beforeEach(() => {
  alert.mockReset();
  share.mockReset().mockResolvedValue({ action: Share.sharedAction, activityType: undefined });
});

describe('compartir el comprobante', () => {
  it.each([
    ['realizada', '2020-01-15', '15/01/2020'],
    ['programada', '2999-01-15', '15/01/2999'],
  ])('comparte una transferencia %s sin el CPF completo', async (status, isoDate, date) => {
    await shareReceipt(isoDate);

    const { message } = share.mock.calls[0][0] as { message: string };
    expect(message.replace(/\s/g, ' ')).toBe(
      `BancoXYZ: Transferencia ${status} Valor: R$ 10,50 Destinatario: ***.456.789-** Fecha: ${date}`,
    );
    expect(alert).not.toHaveBeenCalled();
  });

  it('avisa si no se pudo abrir el menú', async () => {
    share.mockRejectedValue(new Error('fallo nativo'));
    await shareReceipt('2020-01-15');

    expect(alert).toHaveBeenCalledWith(
      'No se pudo compartir el comprobante',
      'La transferencia no se vio afectada.',
    );
  });
});
