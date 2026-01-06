import { StyleSheet, TextInput, View } from 'react-native';
import { Colors } from '../constants/theme';

export default function AppInput(props) {
  return (
    <View style={styles.container}>
      <TextInput placeholderTextColor={Colors.muted} style={styles.input} {...props} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { backgroundColor: Colors.card, borderRadius: 10, padding: 8, marginVertical: 8 },
  input: { fontSize: 16, color: Colors.text }
});
