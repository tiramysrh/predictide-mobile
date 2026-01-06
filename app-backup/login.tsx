// app/login.tsx
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth } from '../firebase';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function validate() {
    if (!email.includes('@')) return 'Enter a valid email';
    if (!password || password.length < 6) return 'Enter password (min 6 chars)';
    return null;
  }

  async function handleSignIn() {
    const err = validate();
    if (err) return Alert.alert('Validation', err);

    try {
  await signInWithEmailAndPassword(auth, email, password);
  router.replace('/(tabs)');
} catch (err) {
  const code = (err as any)?.code;
  const message =
    err instanceof Error ? err.message : typeof err === 'string' ? err : JSON.stringify(err);

  console.error('login error', err);

  if (code === 'auth/wrong-password') {
    Alert.alert('Login failed', 'Incorrect password.');
  } else if (code === 'auth/user-not-found') {
    Alert.alert('Login failed', 'No account found with that email. Try signing up.');
  } else {
    Alert.alert('Login failed', message || 'An unknown error occurred.');
  }
}
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign In</Text>

      <TextInput placeholder="Email" style={styles.input} keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <TextInput placeholder="Password" style={styles.input} secureTextEntry value={password} onChangeText={setPassword} />

      <TouchableOpacity style={styles.button} onPress={handleSignIn}>
        <Text style={styles.buttonText}>SIGN IN</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/signup')} style={{ marginTop: 12 }}>
        <Text style={{ color: '#666', textAlign: 'center' }}>Don't have an account? Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 18 },
  input: { borderWidth: 1, borderColor: '#eee', padding: 12, borderRadius: 8, marginBottom: 12 },
  button: { backgroundColor: '#0A84FF', paddingVertical: 12, borderRadius: 8 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
});
