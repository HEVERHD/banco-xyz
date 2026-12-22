import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  /** El botón no muestra texto: esto es lo que anuncia el lector de pantalla. */
  label: string;
  color: string;
  onPress: () => void;
};

export function IconButton({ icon, label, color, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Icon name={icon} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
});
