import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

describe('navegação', () => {
  it('abre a página inicial', async () => {
    await renderRouter('src/app');

    expect(screen).toHavePathname('/');
    expect(screen.getByText('Saldo')).toBeOnTheScreen();
  });

  it.each([
    ['Nova transferência', '/transfer', 'Formulário de transferência'],
    ['Ver transferências', '/transfers', 'Lista de transferências'],
  ])('"%s" leva a %s', async (link, pathname, content) => {
    await renderRouter('src/app');

    await fireEvent.press(screen.getByText(link));

    expect(screen).toHavePathname(pathname);
    expect(screen.getByText(content)).toBeOnTheScreen();
  });
});
