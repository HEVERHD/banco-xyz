import { useState, type ComponentProps } from 'react';

import { colors } from '@/theme';

import { IconButton } from './IconButton';
import { TextField } from './TextField';

type Props = Omit<ComponentProps<typeof TextField>, 'trailing' | 'secureTextEntry'>;

export function PasswordField(props: Props) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      autoCapitalize="none"
      autoComplete="current-password"
      autoCorrect={false}
      {...props}
      secureTextEntry={!isVisible}
      trailing={
        <IconButton
          icon={isVisible ? 'eyeOff' : 'eye'}
          label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          color={colors.textMuted}
          onPress={() => setIsVisible(!isVisible)}
        />
      }
    />
  );
}
