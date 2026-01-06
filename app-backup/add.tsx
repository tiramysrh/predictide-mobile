// app/add.tsx
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { firestoreHelpers } from '../firebase';

export default function AddReportScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();

  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [sampleType, setSampleType] = useState('Water');
  const [submitting, setSubmitting] = useState(false);

  // Role guard: only fishermen can submit reports
  if (!user || !profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Sign in required</Text>
        <Text style={styles.info}>You must sign in to submit a report.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/login')}>
          <Text style={styles.buttonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (profile.role !== 'fishermen') {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Access denied</Text>
        <Text style={styles.info}>Only fishermen can submit HAB reports.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/') }>
          <Text style={styles.buttonText}>Go Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function validate() {
    if (!location.trim()) return 'Please enter the location name';
    if (!description.trim()) return 'Please provide a short description or observation';
    return null;
  }

  async function handleSubmit() {
    const v = validate();
    if (v) return Alert.alert('Validation', v);

    setSubmitting(true);
    try {
      const payload = {
        location,
        description,
        sampleType,
        reportedBy: user.uid,
        reporterName: profile.fullName ?? profile.name ?? '',
      };

      const id = await firestoreHelpers.addReport(payload);
      Alert.alert('Report submitted', 'Thank you — report submitted successfully.');
      router.replace('/(tabs)');
    } catch (err) {
      console.error('add report error', err);
      Alert.alert('Submit failed', err instanceof Error ? err.message : JSON.stringify(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Report HAB</Text>
      <Text style={styles.label}>Location</Text>
      <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="e.g. South Lagoon, Station A" />

      <Text style={styles.label}>Sample type</Text>
      <TextInput style={styles.input} value={sampleType} onChangeText={setSampleType} placeholder="Water / Surface / Sediment" />

      <Text style={styles.label}>Description / Observation</Text>
      <TextInput style={[styles.input, { height: 120 }]} multiline value={description} onChangeText={setDescription} placeholder="Describe what you observed (color, smell, fish kills, foam, etc)" />

      <TouchableOpacity style={[styles.button, submitting && { opacity: 0.6 }]} onPress={handleSubmit} disabled={submitting}>
        <Text style={styles.buttonText}>{submitting ? 'Submitting...' : 'Submit Report'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 18, paddingTop: 36, backgroundColor: '#f6faf6', minHeight: '100%' },
  title: { fontSize: 22, fontWeight: '800', color: '#1d6f50', marginBottom: 12 },
  label: { fontSize: 13, color: '#333', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e6e6e6' },
  button: { marginTop: 18, backgroundColor: '#1d6f50', paddingVertical: 12, borderRadius: 10 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
  center: { flex: 1, padding: 18, alignItems: 'center', justifyContent: 'center', minHeight: '100%', backgroundColor: '#f6faf6' },
  info: { color: '#666', marginTop: 8, textAlign: 'center', marginBottom: 12 }
});
