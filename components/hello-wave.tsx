// components/hello-wave.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function HelloWave(): JSX.Element {
  return (
    <View style={styles.wrap}>
      <View style={styles.waveBox}>
        <Text style={styles.waveText}>~ ~ ~</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: 8 },
  waveBox: { backgroundColor: '#eaf7ee', padding: 12, borderRadius: 12 },
  waveText: { fontSize: 28, color: '#2E8B57', fontWeight: '700' },
});

