// app/education-contents.tsx
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { firestoreHelpers } from '../firebase';

export default function EducationContentsScreen() {
  const { user, profile } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isEditor = profile?.role === 'editor';

  useEffect(() => {
    const unsub = firestoreHelpers.listenEducation((docs) => {
      setItems(docs);
      setLoading(false);
    });
    return () => unsub && typeof unsub === 'function' ? unsub() : undefined;
  }, []);

  async function handleAdd() {
    if (!title.trim() || !content.trim()) return Alert.alert('Validation', 'Please fill in title and content.');
    setSubmitting(true);
    try {
      await firestoreHelpers.addHabStatus({ title, content, type: 'education', createdBy: user?.uid });
      Alert.alert('Added', 'Content added successfully.');
      setTitle('');
      setContent('');
      setModalOpen(false);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to add.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f6faf6' }}>
      <View style={styles.header}>
        <Text style={styles.title}>Education & Mitigation</Text>
        <Text style={styles.subtitle}>Resources for understanding and mitigating harmful algae blooms.</Text>
      </View>
      {isEditor && (<View style={{ padding: 12 }}><TouchableOpacity style={styles.primaryButton} onPress={() => setModalOpen(true)}><Text style={styles.primaryButtonText}>Add Content</Text></TouchableOpacity></View>)}
      {loading ? (<Text style={{ padding: 12 }}>Loading…</Text>) : (<FlatList data={items} keyExtractor={(i) => i.id} contentContainerStyle={{ padding: 12 }} renderItem={({ item }) => (<View style={styles.card}><Text style={styles.cardTitle}>{item.title ?? 'Untitled'}</Text><Text style={styles.cardContent}>{item.content ?? ''}</Text></View>)} />)}
      <Modal visible={modalOpen} animationType="slide"><ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled"><Text style={styles.modalTitle}>Add Education Content</Text><Text style={styles.label}>Title</Text><TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Title" /><Text style={styles.label}>Content</Text><TextInput style={[styles.input, { height: 150 }]} multiline value={content} onChangeText={setContent} placeholder="Content" /><View style={{ flexDirection: 'row', marginTop: 12 }}><TouchableOpacity style={[styles.primaryButton, { flex: 1 }]} onPress={handleAdd} disabled={submitting}><Text style={styles.primaryButtonText}>{submitting ? 'Adding…' : 'Add'}</Text></TouchableOpacity><TouchableOpacity style={[styles.cancelButton, { marginLeft: 8 }]} onPress={() => setModalOpen(false)}><Text style={styles.cancelButtonText}>Cancel</Text></TouchableOpacity></View></ScrollView></Modal>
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
  cardTitle: { fontWeight: '800', marginBottom: 6 },
  cardContent: { color: '#333' },
  modalContent: { padding: 18, paddingTop: 36, backgroundColor: '#f6faf6', minHeight: '100%' },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12, color: '#1d6f50' },
  label: { color: '#333', marginTop: 8, marginBottom: 6, fontWeight: '700' },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e6e6e6' }
});
