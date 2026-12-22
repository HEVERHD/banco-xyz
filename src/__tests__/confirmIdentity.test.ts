import * as LocalAuthentication from 'expo-local-authentication';

import { confirmIdentity } from '@/features/transfers/confirmIdentity';

jest.mock('expo-local-authentication', () => ({
  SecurityLevel: { NONE: 0, SECRET: 1, BIOMETRIC_WEAK: 2, BIOMETRIC_STRONG: 3 },
  getEnrolledLevelAsync: jest.fn(),
  authenticateAsync: jest.fn(),
}));

const { SecurityLevel } = LocalAuthentication;
const getLevel = jest.mocked(LocalAuthentication.getEnrolledLevelAsync);
const authenticate = jest.mocked(LocalAuthentication.authenticateAsync);

beforeEach(() => {
  getLevel.mockReset().mockResolvedValue(SecurityLevel.BIOMETRIC_STRONG);
  authenticate.mockReset().mockResolvedValue({ success: true });
});

describe('confirmIdentity', () => {
  it.each([
    ['biometría', SecurityLevel.BIOMETRIC_STRONG],
    ['solo PIN', SecurityLevel.SECRET],
  ])('con %s, pide autenticarse y acepta', async (_, level) => {
    getLevel.mockResolvedValue(level);

    await expect(confirmIdentity('Confirma')).resolves.toBe(true);
    expect(authenticate).toHaveBeenCalledWith({ promptMessage: 'Confirma' });
  });

  it('rechaza si la persona cancela', async () => {
    authenticate.mockResolvedValue({ success: false, error: 'user_cancel' });

    await expect(confirmIdentity('Confirma')).resolves.toBe(false);
  });

  it('sin bloqueo en el teléfono, continúa sin pedir nada', async () => {
    getLevel.mockResolvedValue(SecurityLevel.NONE);

    await expect(confirmIdentity('Confirma')).resolves.toBe(true);
    expect(authenticate).not.toHaveBeenCalled();
  });

  it.each([
    ['al consultar el nivel', getLevel],
    ['al autenticar', authenticate],
  ])('rechaza si la librería falla %s', async (_, method) => {
    method.mockRejectedValue(new Error('fallo nativo'));

    await expect(confirmIdentity('Confirma')).resolves.toBe(false);
  });
});
