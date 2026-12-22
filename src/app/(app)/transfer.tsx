import { StyleSheet, Text, View } from 'react-native';

export default function TransferScreen() {
  return (
    <View style={styles.container}>
      <Text>Formulário de transferência</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
