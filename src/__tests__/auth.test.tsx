import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';
import { Alert } from 'react-native';

import { login } from '@/features/auth/login';
import { ApiError } from '@/services/api/client';

import { resetAuthStore, testSession } from './session.fixture';

jest.mock('expo-secure-store');
jest.mock('@/features/auth/login');

async function submit(email: string, password: string) {
  await fireEvent.changeText(await screen.findByLabelText('Correo electrónico'), email);
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), password);
  await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));
}

beforeEach(() => {
  resetAuthStore();
  // resetAllMocks borraría también los mocks internos de React Native.
  jest.mocked(login).mockReset();
  jest.mocked(SecureStore.setItemAsync).mockReset();
  jest.mocked(SecureStore.deleteItemAsync).mockReset();
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
});

describe('autenticación', () => {
  it.each(['/', '/transfer', '/transfers'])('sin sesión, %s muestra el login', async (initialUrl) => {
    await renderRouter('src/app', { initialUrl });

    expect(await screen.findByLabelText('Contraseña')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
  });

  it('ingresa, guarda la sesión y lleva a la página inicial', async () => {
    jest.mocked(login).mockResolvedValue(testSession);
    await renderRouter('src/app');

    await submit(' cliente@bancoxyz.test ', 'clave');

    expect(await screen.findByText('Saldo actual')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
    expect(login).toHaveBeenCalledWith('cliente@bancoxyz.test', 'clave');
    expect(jest.mocked(SecureStore.setItemAsync).mock.calls[0][1]).toBe(JSON.stringify(testSession));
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

  it('muestra y oculta la contraseña', async () => {
    await renderRouter('src/app');
    expect((await screen.findByLabelText('Contraseña')).props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(false);

    await fireEvent.press(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(true);
  });

  it('al confirmar la salida, borra la sesión y vuelve al login', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(testSession));
    await renderRouter('src/app');

    await fireEvent.press(await screen.findByRole('button', { name: 'Cerrar sesión' }));
    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
    const confirm = alert.mock.calls[0][2]?.find(({ text }) => text === 'Cerrar sesión');
    await act(async () => confirm?.onPress?.());

    expect(await screen.findByLabelText('Contraseña')).toBeOnTheScreen();
    expect(screen).toHavePathname('/login');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
  });
});
