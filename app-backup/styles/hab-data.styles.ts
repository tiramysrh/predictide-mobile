import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { padding: 12 },
  title: { fontSize: 20, fontWeight: '700', color: '#1d6f50' },
  subtitle: { color: '#666', marginTop: 4 },
  text: { color: '#555' },
  sectionTitle: { paddingHorizontal: 12, paddingTop: 6, fontWeight: '700', color: '#333' },
  reportCard: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, marginHorizontal: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  reportLocation: { fontWeight: '800' },
  reportMeta: { color: '#666', marginTop: 4 },
  reportText: { marginTop: 8, color: '#333' },
  smallButton: { backgroundColor: '#9DBDA7', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  smallButtonText: { color: '#fff', fontWeight: '700' },
  primaryButton: { backgroundColor: '#1d6f50', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  primaryButtonText: { color: '#fff', fontWeight: '800', textAlign: 'center' },
  cancelButton: { backgroundColor: '#eee', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  cancelButtonText: { color: '#333', textAlign: 'center', fontWeight: '700' },
  modalContent: { padding: 18, paddingTop: 36, backgroundColor: '#f6faf6', minHeight: '100%' },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12, color: '#1d6f50' },
  label: { color: '#333', marginTop: 8, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e6e6e6' },
});
