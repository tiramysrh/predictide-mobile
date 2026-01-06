import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    View,
} from 'react-native';
import { auth, firestoreHelpers } from '../firebase'; // adjust path if needed

const ROLES = [
  { label: 'Fishermen', value: 'fishermen' },
  { label: 'Admin', value: 'admin' },
  { label: 'Lab Analyst', value: 'lab_analyst' },
  { label: 'Editor', value: 'editor' },
  { label: 'Data Verifier', value: 'data_verifier' },
];

export default function SignUpScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(ROLES[0].value);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function validate() {
    if (!fullName.trim()) return 'Please enter full name';
    if (!phone.trim()) return 'Please enter phone number';
    if (!email.trim() || !email.includes('@')) return 'Please enter a valid email';
    if (password.length < 6) return 'Password must be at least 6 characters';
    return null;
  }

  async function handleSignUp() {
    const err = validate();
    if (err) return Alert.alert('Validation', err);

   try {
  // create auth user
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  // store user profile in Firestore
  await firestoreHelpers.setUserProfile(uid, {
    fullName,
    phone,
    role,
    email,
    createdAt: new Date().toISOString(),
  });

  Alert.alert('Success', 'Account created. You can sign in now.');
  router.replace('/login');
} catch (err) {
  // get code and message safely
  const code = (err as any)?.code;
  const message =
    err instanceof Error ? err.message : typeof err === 'string' ? err : JSON.stringify(err);

  console.error('signup error', err);

  if (code === 'auth/email-already-in-use') {
    Alert.alert(
      'Sign up failed',
      'That email is already already registered. Please sign in or use a different email.'
    );
  } else if (code === 'auth/invalid-email') {
    Alert.alert('Sign up failed', 'The email address is invalid.');
  } else {
    Alert.alert('Sign up failed', message || 'An unknown error occurred.');
  }
}
  }
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Sign Up</Text>
      </View>

      <View style={styles.card}>
        <TextInput placeholder="Full Name" style={styles.input} value={fullName} onChangeText={setFullName} />
        <TextInput placeholder="Phone Number" style={styles.input} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />

        <Text style={styles.label}>Choose a role to apply:</Text>
        <View style={styles.pickerWrap}>
          {/* simple native picker fallback; you can swap to @react-native-picker/picker */}
          <TouchableOpacity style={{ padding: 12 }} onPress={() => Alert.alert('Pick role', 'Use UI to change role in your app')}>
            <Text>{role}</Text>
          </TouchableOpacity>
        </View>

        <TextInput placeholder="Email" style={styles.input} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput placeholder="Password" style={styles.input} secureTextEntry value={password} onChangeText={setPassword} />

        <TouchableOpacity style={styles.button} onPress={handleSignUp}>
          <Text style={styles.buttonText}>SIGN UP</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('/login')}>
          <Text style={styles.signInLink}>Already have an account? Sign In</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, backgroundColor: '#f2f6f4', paddingTop: 36, paddingHorizontal: 16, paddingBottom: 36 },
  header: { alignItems: 'center', marginBottom: 12 },
  headerText: { fontSize: 28, fontWeight: '800', color: '#1d6f50' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 18, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  input: { borderWidth: 1, borderColor: '#e6e6e6', padding: 12, borderRadius: 8, marginBottom: 12 },
  label: { marginBottom: 6, color: '#333' },
  pickerWrap: { borderWidth: 1, borderColor: '#e6e6e6', borderRadius: 8, marginBottom: 12, overflow: 'hidden' },
  button: { backgroundColor: '#00a3c4', paddingVertical: 12, borderRadius: 8, marginTop: 6, marginBottom: 8 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
  signInLink: { textAlign: 'center', color: '#666', marginTop: 8 },
});
