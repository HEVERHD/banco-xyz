import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

import { Button } from './Button';

type Props = {
  message: string;
  onRetry: () => void;
};

export function LoadError({ message, onRetry }: Props) {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="alert" style={styles.message}>
        {message}
      </Text>
      <Button title="Reintentar" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  message: { color: colors.error, fontSize: 14 },
});
