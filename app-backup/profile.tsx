// app/profile.tsx
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen(){
  const { user, profile } = useAuth();

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.title}>My Account</Text>

      {profile ? (
        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{profile.fullName ?? profile.name ?? '—'}</Text>

          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{profile.email ?? user?.email ?? '—'}</Text>

          <Text style={styles.label}>Role</Text>
          <Text style={styles.value}>{profile.role ?? 'public'}</Text>

          <Text style={styles.label}>Phone</Text>
          <Text style={styles.value}>{profile.phone ?? '—'}</Text>
        </View>
      ) : (
        <Text style={{ color: '#666' }}>No profile data available.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 18, paddingTop: 36, backgroundColor: '#f6faf6', minHeight: '100%' },
  title: { fontSize: 22, fontWeight: '800', color: '#1d6f50', marginBottom: 12 },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 10 },
  label: { color: '#666', marginTop: 10, fontWeight: '700' },
  value: { marginTop: 4, fontSize: 16 }
});
