import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/theme';

export default function AppButton({ title, onPress, style, disabled }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.btn, style, disabled && { opacity: 0.6 }]} disabled={disabled}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  btn: { backgroundColor: Colors.primary, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  text: { color: '#fff', fontWeight: '600' }
});

