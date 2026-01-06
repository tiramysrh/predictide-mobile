// app/(tabs)/add.tsx
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { firestoreHelpers } from '../../firebase';

export default function AddScreen() {
  const { user } = useAuth();
  const [location, setLocation] = useState('');
  const [desc, setDesc] = useState('');

  async function submit() {
    if (!location) return Alert.alert('Validation', 'Location is required');
    try {
      await firestoreHelpers.addReport({
        location,
        description: desc,
        createdBy: user?.uid ?? null,
      });
      Alert.alert('Submitted', 'Report submitted for review.');
      setLocation(''); setDesc('');
    } catch (e) {
      console.error(e); Alert.alert('Error', 'Failed to submit');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Submit HAB Report</Text>
      <TextInput placeholder="Location" style={styles.input} value={location} onChangeText={setLocation} />
      <TextInput placeholder="Description" style={[styles.input, { height: 120 }]} value={desc} onChangeText={setDesc} multiline />
      <TouchableOpacity style={styles.button} onPress={submit}><Text style={{ color: '#fff', fontWeight: '700' }}>Submit</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#eee', padding: 12, borderRadius: 8, marginBottom: 12 },
  button: { backgroundColor: '#9DBDA7', padding: 14, borderRadius: 8, alignItems: 'center' },
});

