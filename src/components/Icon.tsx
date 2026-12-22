import { SymbolView, type SymbolViewProps } from 'expo-symbols';

/** SF Symbols en iOS y Material Symbols en Android. */
const SYMBOLS = {
  eye: { ios: 'eye', android: 'visibility', web: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
  signOut: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' },
  send: { ios: 'paperplane', android: 'send', web: 'send' },
  list: { ios: 'list.bullet.rectangle', android: 'receipt_long', web: 'receipt_long' },
  success: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
} satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof SYMBOLS;

type Props = {
  name: IconName;
  color: string;
  size?: number;
};

export function Icon({ name, color, size = 24 }: Props) {
  return <SymbolView name={SYMBOLS[name]} tintColor={color} size={size} />;
}
