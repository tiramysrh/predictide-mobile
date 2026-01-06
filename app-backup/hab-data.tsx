// app/hab-data.tsx
import { useState } from 'react';
import { Alert, FlatList, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { firestoreHelpers } from '../firebase';
import { useReports } from './hooks/useReports';
import { styles } from './styles/hab-data.styles';

export default function HabDataScreen() {
  const { user, profile } = useAuth();
  // reports subscription (moved to hook)
  const { reports, loading } = useReports();

  // form state for adding/updating HAB status
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<any | null>(null);
  const [location, setLocation] = useState('');
  const [planktonCount, setPlanktonCount] = useState('');
  const [toxinLevel, setToxinLevel] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // reports subscription moved to `useReports` hook

  function openForReport(r: any) {
    setEditingReport(r);
    setLocation(r.location ?? '');
    setNote(r.description ?? '');
    setPlanktonCount('');
    setToxinLevel('');
    setModalOpen(true);
  }

  function openBlank() {
    setEditingReport(null);
    setLocation('');
    setNote('');
    setPlanktonCount('');
    setToxinLevel('');
    setModalOpen(true);
  }

  function validate() {
    if (!location.trim()) return 'Please enter location';
    if (!planktonCount.trim()) return 'Please enter plankton count';
    // plankton count should be numeric
    if (!/^-?\d+(?:\.\d+)?$/.test(planktonCount.trim())) return 'Plankton count must be a number';
    if (!toxinLevel.trim()) return 'Please enter toxin level';
    return null;
  }

  async function handleSubmitHab() {
    const v = validate();
    if (v) return Alert.alert('Validation', v);

    setSubmitting(true);
    try {
      const payload = {
        location,
        planktonCount: Number(planktonCount),
        toxinLevel: toxinLevel,
        note,
      };

      const id = await firestoreHelpers.addHabStatus(payload);

      // if coming from a report, mark report as processed
      if (editingReport?.id) {
        await firestoreHelpers.updateReportStatus(editingReport.id, 'processed', user?.uid ?? null);
      }

      Alert.alert('Saved', 'HAB status has been saved.');
      setModalOpen(false);
    } catch (err) {
      console.error('save hab error', err);
      Alert.alert('Save failed', err instanceof Error ? err.message : JSON.stringify(err));
    } finally {
      setSubmitting(false);
    }
  }

  // Role guard: only lab analysts should be able to add data
  if (!user || !profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>HAB Data</Text>
        <Text style={styles.text}>Please sign in to view HAB data and reports.</Text>
      </View>
    );
  }

  if (profile.role !== 'lab_analyst') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>HAB Data</Text>
        <Text style={styles.text}>Access restricted: this screen is for lab analysts only.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f6faf6' }}>
      <View style={styles.header}>
        <Text style={styles.title}>HAB Data</Text>
        <Text style={styles.subtitle}>Add or update HAB status records (location, plankton count, toxin level)</Text>
      </View>

      <View style={{ padding: 12 }}>
        <TouchableOpacity style={styles.primaryButton} onPress={openBlank}>
          <Text style={styles.primaryButtonText}>Add New HAB Status</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>Incoming Reports</Text>
        {loading ? (
          <Text style={{ padding: 12 }}>Loading reports…</Text>
        ) : (
          <FlatList
            data={reports}
            keyExtractor={(i) => (i?.id ? String(i.id) : String(i?.reportedAt ?? Math.random()))}
            contentContainerStyle={{ padding: 12 }}
            renderItem={({ item }) => (
              <View style={styles.reportCard}>
                <Text style={styles.reportLocation}>{item.location ?? 'Unknown'}</Text>
                <Text style={styles.reportMeta}>From: {item.reporterName ?? item.reportedBy}</Text>
                <Text style={styles.reportText}>{item.description}</Text>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  <TouchableOpacity style={styles.smallButton} onPress={() => openForReport(item)}>
                    <Text style={styles.smallButtonText}>Create HAB Status</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.smallButton, { marginLeft: 10 }]} onPress={() => Alert.alert('Report details', JSON.stringify(item, null, 2))}>
                    <Text style={styles.smallButtonText}>View</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        )}
      </View>

      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.modalTitle}>{editingReport ? 'From report: create HAB status' : 'Add HAB Status'}</Text>

          <Text style={styles.label}>Location</Text>
          <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="Location name" />

          <Text style={styles.label}>Plankton count</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={planktonCount} onChangeText={setPlanktonCount} placeholder="Number" />

          <Text style={styles.label}>Toxin level</Text>
          <TextInput style={styles.input} value={toxinLevel} onChangeText={setToxinLevel} placeholder="e.g. low, medium, high or numeric" />

          <Text style={styles.label}>Note</Text>
          <TextInput style={[styles.input, { height: 120 }]} multiline value={note} onChangeText={setNote} placeholder="Optional notes" />

          <View style={{ flexDirection: 'row', marginTop: 12 }}>
            <TouchableOpacity style={[styles.primaryButton, { flex: 1 }]} onPress={handleSubmitHab} disabled={submitting}>
              <Text style={styles.primaryButtonText}>{submitting ? 'Saving…' : 'Save HAB Status'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.cancelButton, { marginLeft: 8 }]} onPress={() => setModalOpen(false)}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Modal>
    </View>
  );
}

// styles extracted to `app/styles/hab-data.styles.ts`
