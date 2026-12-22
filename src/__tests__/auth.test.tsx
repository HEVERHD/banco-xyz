import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import { login } from '@/features/auth/login';
import { ApiError } from '@/services/api/client';

jest.mock('expo-secure-store');
jest.mock('@/features/auth/login');

const session = {
  token: 'token-teste',
  user: { id: 1, name: 'Cliente Teste', email: 'cliente@bancoxyz.test' },
};

async function submit(email: string, password: string) {
  await fireEvent.changeText(await screen.findByLabelText('Correo electrónico'), email);
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), password);
  await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));
}

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
});

describe('autenticación', () => {
  it.each(['/', '/transfer', '/transfers'])('sin sesión, %s muestra el login', async (initialUrl) => {
    await renderRouter('src/app', { initialUrl });

    expect(await screen.findByLabelText('Contraseña')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
  });

  it('ingresa, guarda la sesión y lleva a la página inicial', async () => {
    jest.mocked(login).mockResolvedValue(session);
    await renderRouter('src/app');

    await submit(' cliente@bancoxyz.test ', 'clave');

    expect(await screen.findByText('Saldo')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
    expect(login).toHaveBeenCalledWith('cliente@bancoxyz.test', 'clave');
    expect(jest.mocked(SecureStore.setItemAsync).mock.calls[0][1]).toBe(JSON.stringify(session));
  });

  it.each([
    [401, 'Correo o contraseña incorrectos.'],
    [0, 'No fue posible ingresar. Inténtalo de nuevo.'],
  ])('con error %i muestra "%s" y sigue en el login', async (status, message) => {
    jest.mocked(login).mockRejectedValue(new ApiError(status));
    await renderRouter('src/app');

    await submit('cliente@bancoxyz.test', 'incorrecta');

    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('no llama a la API con campos inválidos', async () => {
    await renderRouter('src/app');

    await submit('invalido', '');

    expect(await screen.findByText('Correo electrónico inválido.')).toBeOnTheScreen();
    expect(screen.getByText('Ingresa la contraseña.')).toBeOnTheScreen();
    expect(login).not.toHaveBeenCalled();
  });

  it('con datos guardados corruptos, muestra el login', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue('{corrupto');
    await renderRouter('src/app');

    expect(await screen.findByLabelText('Contraseña')).toBeOnTheScreen();
  });

  it('al salir, borra la sesión y vuelve al login', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(session));
    await renderRouter('src/app');

    await fireEvent.press(await screen.findByRole('button', { name: 'Cerrar sesión' }));

    expect(await screen.findByLabelText('Contraseña')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
  });
});
