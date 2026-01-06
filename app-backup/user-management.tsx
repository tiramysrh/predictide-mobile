// app/user-management.tsx
import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';

export default function UserManagementScreen() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = profile?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'users'), where('role', '!=', 'admin'));
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setUsers(docs);
      setLoading(false);
    });
    return () => unsub();
  }, [isAdmin]);

  async function handleApprove(userId: string) {
    try {
      await updateDoc(doc(db, 'users', userId), { status: 'approved' });
      Alert.alert('Approved', 'User status updated to approved.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to approve.');
    }
  }

  async function handleReject(userId: string) {
    Alert.prompt('Reject User', 'Reason for rejection:', [
      { text: 'Cancel', onPress: () => {} },
      { text: 'Reject', onPress: async (reason) => {
        try {
          await updateDoc(doc(db, 'users', userId), { status: 'rejected', rejectionReason: reason });
          Alert.alert('Rejected', 'User status updated to rejected.');
        } catch (err) {
          Alert.alert('Error', err instanceof Error ? err.message : 'Failed to reject.');
        }
      }}
    ]);
  }

  if (!isAdmin) return (<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text style={{ color: '#e74c3c', fontSize: 16 }}>Access restricted. Admin only.</Text></View>);

  return (
    <View style={{ flex: 1, backgroundColor: '#f6faf6' }}>
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
        <Text style={styles.subtitle}>Approve or reject user signup requests.</Text>
      </View>
      {loading ? (<Text style={{ padding: 12 }}>Loading…</Text>) : (<FlatList data={users} keyExtractor={(i) => i.id} contentContainerStyle={{ padding: 12 }} renderItem={({ item }) => (<View style={styles.card}><View style={{ flex: 1 }}><Text style={styles.cardName}>{item.fullName ?? 'Unknown'}</Text><Text style={styles.cardEmail}>{item.email ?? ''}</Text><Text style={styles.cardRole}>{item.role ?? 'N/A'}</Text><Text style={[styles.cardStatus, { color: item.status === 'approved' ? '#27ae60' : item.status === 'rejected' ? '#e74c3c' : '#f39c12' }]}>Status: {item.status ?? 'pending'}</Text></View><View style={{ flexDirection: 'row' }}><TouchableOpacity style={[styles.actionButton, { backgroundColor: '#27ae60' }]} onPress={() => handleApprove(item.id)}><Text style={styles.actionButtonText}>Approve</Text></TouchableOpacity><TouchableOpacity style={[styles.actionButton, { backgroundColor: '#e74c3c', marginLeft: 8 }]} onPress={() => handleReject(item.id)}><Text style={styles.actionButtonText}>Reject</Text></TouchableOpacity></View></View>)} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: 12 },
  title: { fontSize: 20, fontWeight: '700', color: '#1d6f50' },
  subtitle: { color: '#666', marginTop: 4 },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  cardName: { fontWeight: '800', marginBottom: 4 },
  cardEmail: { color: '#666', marginBottom: 4 },
  cardRole: { color: '#1d6f50', fontWeight: '700', marginBottom: 4 },
  cardStatus: { fontWeight: '700' },
  actionButton: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 },
  actionButtonText: { color: '#fff', fontWeight: '700', textAlign: 'center', fontSize: 12 }
});
