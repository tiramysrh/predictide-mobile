// app/community.tsx
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { firestoreHelpers } from '../firebase';

export default function CommunityScreen() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [postText, setPostText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsub = firestoreHelpers.listenDiscussions?.((docs) => {
      setPosts(docs.sort((a, b) => (b.createdAt?.getTime?.() ?? 0) - (a.createdAt?.getTime?.() ?? 0)));
      setLoading(false);
    }) || undefined;
    return () => unsub && typeof unsub === 'function' ? unsub() : undefined;
  }, []);

  async function handleAddPost() {
    if (!postText.trim()) return Alert.alert('Validation', 'Post cannot be empty.');
    setSubmitting(true);
    try {
      await firestoreHelpers.addReport({ description: postText, location: 'community', reportedBy: user?.uid, reporterName: profile?.fullName || 'Anonymous', status: 'discussion' });
      Alert.alert('Posted', 'Post added successfully.');
      setPostText('');
      setModalOpen(false);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to post.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f6faf6' }}>
      <View style={styles.header}>
        <Text style={styles.title}>Community Discussion</Text>
        <Text style={styles.subtitle}>Share your thoughts and insights on harmful algae blooms.</Text>
      </View>
      <View style={{ padding: 12 }}><TouchableOpacity style={styles.primaryButton} onPress={() => setModalOpen(true)}><Text style={styles.primaryButtonText}>Add Post</Text></TouchableOpacity></View>
      {loading ? (<Text style={{ padding: 12 }}>Loading…</Text>) : (<FlatList data={posts} keyExtractor={(i) => i.id} contentContainerStyle={{ padding: 12 }} renderItem={({ item }) => (<View style={styles.card}><Text style={styles.cardAuthor}>{item.reporterName ?? 'Anonymous'}</Text><Text style={styles.cardContent}>{item.description ?? ''}</Text><Text style={styles.cardDate}>{item.createdAt?.toLocaleDateString?.() ?? 'Unknown date'}</Text></View>)} />)}
      <Modal visible={modalOpen} animationType="slide"><ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled"><Text style={styles.modalTitle}>Add Post</Text><TextInput style={[styles.input, { height: 120 }]} multiline value={postText} onChangeText={setPostText} placeholder="Share your thoughts..." /><View style={{ flexDirection: 'row', marginTop: 12 }}><TouchableOpacity style={[styles.primaryButton, { flex: 1 }]} onPress={handleAddPost} disabled={submitting}><Text style={styles.primaryButtonText}>{submitting ? 'Posting…' : 'Post'}</Text></TouchableOpacity><TouchableOpacity style={[styles.cancelButton, { marginLeft: 8 }]} onPress={() => setModalOpen(false)}><Text style={styles.cancelButtonText}>Cancel</Text></TouchableOpacity></View></ScrollView></Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: 12 },
  title: { fontSize: 20, fontWeight: '700', color: '#1d6f50' },
  subtitle: { color: '#666', marginTop: 4 },
  primaryButton: { backgroundColor: '#1d6f50', paddingVertical: 12, borderRadius: 10 },
  primaryButtonText: { color: '#fff', textAlign: 'center', fontWeight: '800' },
  cancelButton: { backgroundColor: '#eee', paddingVertical: 12, borderRadius: 10 },
  cancelButtonText: { color: '#333', textAlign: 'center', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10 },
  cardAuthor: { fontWeight: '800', color: '#1d6f50', marginBottom: 4 },
  cardContent: { color: '#333', marginBottom: 8 },
  cardDate: { color: '#999', fontSize: 12 },
  modalContent: { padding: 18, paddingTop: 36, backgroundColor: '#f6faf6', minHeight: '100%' },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12, color: '#1d6f50' },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e6e6e6' }
});
