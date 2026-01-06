// app/hab-report.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function HabReportScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>HAB Reports</Text>
      <Text style={styles.text}>Reports placeholder — lab analysts will see incoming reports here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  text: { color: '#555' },
});
