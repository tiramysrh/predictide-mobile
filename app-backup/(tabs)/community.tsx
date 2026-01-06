import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function CommunityScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Community Discussion</Text>
      <Text style={styles.text}>Connect with other community members.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f6faf6' },
  title: { fontSize: 20, fontWeight: '700', color: '#1d6f50', marginBottom: 8 },
  text: { color: '#666' }
});
