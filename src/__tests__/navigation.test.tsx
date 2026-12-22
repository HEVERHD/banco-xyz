import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import { resetAuthStore, testSession } from './session.fixture';

jest.mock('expo-secure-store');

describe('navegación con sesión iniciada', () => {
  beforeEach(() => {
    resetAuthStore();
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(testSession));
  });

  it('abre la página inicial', async () => {
    await renderRouter('src/app');

    expect(await screen.findByText('Saldo actual')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  });

  it.each([
    ['Nueva transferencia', '/transfer', 'CPF o CNPJ del destinatario'],
    ['Ver transferencias', '/transfers', 'Nombre del destinatario'],
  ])('"%s" lleva a %s', async (link, pathname, content) => {
    await renderRouter('src/app');

    await fireEvent.press(await screen.findByText(link));

    expect(screen).toHavePathname(pathname);
    expect(await screen.findByText(content)).toBeOnTheScreen();
  });
});
