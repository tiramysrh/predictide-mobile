// app/hab-verification.tsx
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { firestoreHelpers } from '../firebase';

export default function HabVerificationScreen() {
  const { user, profile } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editedPrediction, setEditedPrediction] = useState('');
  const [editedNote, setEditedNote] = useState('');

  useEffect(() => {
    const unsub = firestoreHelpers.listenReportsForRole((docs) => {
      // Filter to show only pending and processed reports (those awaiting verification)
      const filtered = docs.filter((d: any) => ['pending', 'processed'].includes(d.status));
      setReports(filtered);
      setLoading(false);
    });

    return () => unsub && typeof unsub === 'function' ? unsub() : undefined;
  }, []);

  // Role guard: only data verifiers
  if (!user || !profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>HAB Verification</Text>
        <Text style={styles.text}>Please sign in to access verification.</Text>
      </View>
    );
  }

  if (profile.role !== 'data_verifier') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>HAB Verification</Text>
        <Text style={styles.text}>Access restricted: this screen is for data verifiers only.</Text>
      </View>
    );
  }

  function openForVerification(r: any) {
    setSelectedReport(r);
    setEditedPrediction(r.prediction ?? '');
    setEditedNote(r.note ?? r.description ?? '');
    setEditMode(false);
  }

  async function handleApprove() {
    if (!selectedReport?.id) return;
    try {
      await firestoreHelpers.updateReportStatus(selectedReport.id, 'approved', user?.uid ?? null);
      Alert.alert('Approved', 'Report has been approved.');
      setSelectedReport(null);
    } catch (err) {
      console.error('approve error', err);
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to approve.');
    }
  }

  async function handleReject() {
    if (!selectedReport?.id) return;
    Alert.prompt(
      'Reject report',
      'Provide a reason for rejection:',
      (reason) => {
        if (!reason.trim()) return;
        (async () => {
          try {
            await firestoreHelpers.updateReportStatus(selectedReport.id, 'rejected', user?.uid ?? null);
            Alert.alert('Rejected', `Report rejected. Reason: ${reason}`);
            setSelectedReport(null);
          } catch (err) {
            console.error('reject error', err);
            Alert.alert('Error', err instanceof Error ? err.message : 'Failed to reject.');
          }
        })();
      },
      'plain-text'
    );
  }

  async function handleSaveEdits() {
    if (!selectedReport?.id) return;
    try {
      // Update the report with edited fields (optional: store in Firestore)
      const updated = { ...selectedReport, prediction: editedPrediction, note: editedNote };
      setSelectedReport(updated);
      setEditMode(false);
      Alert.alert('Saved', 'Changes saved locally. Approve/reject to finalize.');
    } catch (err) {
      console.error('save edit error', err);
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to save.');
    }
  }

  function renderItem({ item }: { item: any }) {
    const statusColor = item.status === 'approved' ? '#2ecc71' : item.status === 'rejected' ? '#e74c3c' : '#e67e22';
    return (
      <TouchableOpacity style={styles.reportCard} onPress={() => openForVerification(item)}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.reportLocation}>{item.location ?? 'Unknown'}</Text>
            <Text style={styles.reportMeta}>From: {item.reporterName ?? item.reportedBy}</Text>
            <Text style={styles.reportStatus}>{item.status}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f6faf6' }}>
      <View style={styles.header}>
        <Text style={styles.title}>HAB Verification</Text>
        <Text style={styles.subtitle}>Review and verify HAB reports from lab analysts. Approve or reject predictions.</Text>
      </View>

      {loading ? (
        <Text style={{ padding: 12 }}>Loading reports…</Text>
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 12 }}
          renderItem={renderItem}
        />
      )}

      <Modal visible={!!selectedReport} animationType="slide">
        <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.modalTitle}>{selectedReport?.location ?? 'Report'}</Text>

          <Text style={styles.label}>From</Text>
          <Text style={styles.value}>{selectedReport?.reporterName ?? selectedReport?.reportedBy}</Text>

          <Text style={styles.label}>Status</Text>
          <Text style={styles.value}>{selectedReport?.status}</Text>

          <Text style={styles.label}>Description</Text>
          <Text style={styles.value}>{selectedReport?.description ?? '—'}</Text>

          {!editMode ? (
            <>
              <Text style={styles.label}>Prediction</Text>
              <Text style={styles.value}>{selectedReport?.prediction ?? 'No prediction'}</Text>

              <Text style={styles.label}>Note</Text>
              <Text style={styles.value}>{selectedReport?.note ?? '—'}</Text>

              <TouchableOpacity style={styles.editButton} onPress={() => setEditMode(true)}>
                <Text style={styles.editButtonText}>Edit Prediction</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.label}>Prediction</Text>
              <TextInput
                style={styles.input}
                value={editedPrediction}
                onChangeText={setEditedPrediction}
                placeholder="e.g. low, medium, high"
              />

              <Text style={styles.label}>Note</Text>
              <TextInput
                style={[styles.input, { height: 100 }]}
                multiline
                value={editedNote}
                onChangeText={setEditedNote}
                placeholder="Optional notes"
              />

              <TouchableOpacity style={styles.primaryButton} onPress={handleSaveEdits}>
                <Text style={styles.primaryButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </>
          )}

          <View style={{ flexDirection: 'row', marginTop: 16 }}>
            <Pressable style={[styles.approveButton, { flex: 1 }]} onPress={handleApprove}>
              <Text style={styles.approveButtonText}>Approve</Text>
            </Pressable>
            <Pressable style={[styles.rejectButton, { flex: 1, marginLeft: 8 }]} onPress={handleReject}>
              <Text style={styles.rejectButtonText}>Reject</Text>
            </Pressable>
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedReport(null)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { padding: 12 },
  title: { fontSize: 20, fontWeight: '700', color: '#1d6f50' },
  subtitle: { color: '#666', marginTop: 4 },
  text: { color: '#555' },
  reportCard: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  reportLocation: { fontWeight: '800' },
  reportMeta: { color: '#666', marginTop: 2 },
  reportStatus: { color: '#999', fontSize: 12, marginTop: 4 },
  modalContent: { padding: 18, paddingTop: 36, backgroundColor: '#f6faf6', minHeight: '100%' },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12, color: '#1d6f50' },
  label: { color: '#333', marginTop: 12, marginBottom: 6, fontWeight: '700' },
  value: { backgroundColor: '#fff', padding: 10, borderRadius: 8, color: '#333' },
  editButton: { backgroundColor: '#9DBDA7', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, marginTop: 12 },
  editButtonText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e6e6e6' },
  primaryButton: { backgroundColor: '#1d6f50', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, marginTop: 8 },
  primaryButtonText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
  approveButton: { backgroundColor: '#2ecc71', paddingVertical: 12, borderRadius: 8 },
  approveButtonText: { color: '#fff', textAlign: 'center', fontWeight: '800' },
  rejectButton: { backgroundColor: '#e74c3c', paddingVertical: 12, borderRadius: 8 },
  rejectButtonText: { color: '#fff', textAlign: 'center', fontWeight: '800' },
  closeButton: { backgroundColor: '#eee', paddingVertical: 10, borderRadius: 8, marginTop: 8 },
  closeButtonText: { color: '#333', textAlign: 'center', fontWeight: '700' },
});
