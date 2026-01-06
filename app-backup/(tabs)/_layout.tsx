// app/(tabs)/_layout.tsx
import { StyleSheet, Text, View } from 'react-native';

// Minimal placeholder to isolate runtime error.
export default function TabsLayoutPlaceholder() {
  return (
    <View style={styles.center}>
      <Text style={styles.text}>Tabs layout placeholder</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f6faf6' },
  text: { fontSize: 16, color: '#333' }
});
