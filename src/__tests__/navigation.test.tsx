import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

jest.mock('expo-secure-store');

const session = {
  token: 'token-teste',
  user: { id: 1, name: 'Cliente Teste', email: 'cliente@bancoxyz.test' },
};

describe('navegación con sesión iniciada', () => {
  beforeEach(() => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(session));
  });

  it('abre la página inicial', async () => {
    await renderRouter('src/app');

    expect(await screen.findByText('Saldo')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  });

  it.each([
    ['Nueva transferencia', '/transfer', 'Formulario de transferencia'],
    ['Ver transferencias', '/transfers', 'Lista de transferencias'],
  ])('"%s" lleva a %s', async (link, pathname, content) => {
    await renderRouter('src/app');

    await fireEvent.press(await screen.findByText(link));

    expect(screen).toHavePathname(pathname);
    expect(screen.getByText(content)).toBeOnTheScreen();
  });
});
