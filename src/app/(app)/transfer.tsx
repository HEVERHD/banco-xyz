import { StyleSheet, Text, View } from 'react-native';

export default function TransferScreen() {
  return (
    <View style={styles.container}>
      <Text>Formulario de transferencia</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
