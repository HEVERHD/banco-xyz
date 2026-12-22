import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import { testSession } from './session.fixture';

jest.mock('expo-secure-store');

describe('navegación con sesión iniciada', () => {
  beforeEach(() => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(testSession));
  });

  it('abre la página inicial', async () => {
    await renderRouter('src/app');

    expect(await screen.findByText('Saldo atual')).toBeOnTheScreen();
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
