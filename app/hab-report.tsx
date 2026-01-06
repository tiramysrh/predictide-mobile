import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { 
  ActivityIndicator, Alert, FlatList, Modal, ScrollView, 
  StyleSheet, Text, TextInput, TouchableOpacity, View 
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import
import { firestoreHelpers } from '../firebase/firestoreHelpers';
import AppHeader from './components/AppHeader';
import Colors from './constants/Colors';

export default function FishermanReportScreen() {
  const { user, userProfile } = useAuth();
  const router = useRouter();

  // 2. Get translation function
  const { t } = useLanguage();
  
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLoc, setSelectedLoc] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  
  const [waterColor, setWaterColor] = useState('');
  const [habSize, setHabSize] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load official beach locations
    firestoreHelpers.getAllLocations().then(setLocations);
  }, []);

  const handleSubmit = async () => {
    if (!selectedLoc || !waterColor || !description) {
      // Reuse "alert_required" from your translations
      Alert.alert(
        t('alert_required' as any) || "Required", 
        t('msg_rpt_required' as any) || "Please select a location and describe the sighting."
      );
      return;
    }

    setLoading(true);
    try {
      await firestoreHelpers.submitSighting({
        location_id: selectedLoc.id,
        hab_size: habSize,
        water_color: waterColor,
        description: description,
        reporter_name: userProfile?.full_name || 'Anonymous',
        uid: user?.uid || ''
      });
      
      // Reuse "alert_success" from your translations
      Alert.alert(
        t('alert_success' as any) || "Success", 
        t('msg_rpt_success' as any) || "Thank you. Authorities will verify this sighting."
      );
      router.back();
    } catch (error) {
      // Reuse "alert_error" from your translations
      Alert.alert(
        t('alert_error' as any) || "Error", 
        t('msg_rpt_fail' as any) || "Failed to submit report."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader subtitle={t('rpt_title' as any)} showBackButton={true} />
      
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>{t('rpt_subtitle' as any)}</Text>
        
        <Text style={styles.label}>{t('lbl_location' as any)}</Text>
        {/* DROPDOWN STYLE PICKER */}
        <TouchableOpacity 
          style={styles.pickerButton} 
          onPress={() => setModalVisible(true)}
        >
          <View style={styles.pickerInner}>
            <Ionicons name="location-sharp" size={18} color={Colors.primary} />
            <Text style={styles.pickerButtonText}>
              {selectedLoc ? selectedLoc.name : (t('ph_choose_loc' as any) || 'Choose a location')}
            </Text>
            <Ionicons name="chevron-down" size={16} color="#666" />
          </View>
        </TouchableOpacity>

        <Text style={styles.label}>{t('lbl_water_color' as any)}</Text>
        <TextInput 
          style={styles.input} 
          placeholder={t('ph_water_color' as any)}
          value={waterColor}
          onChangeText={setWaterColor}
        />

        <Text style={styles.label}>{t('lbl_hab_size' as any)}</Text>
        <TextInput 
          style={styles.input} 
          placeholder={t('ph_hab_size' as any)}
          value={habSize}
          onChangeText={setHabSize}
        />

        <Text style={styles.label}>{t('lbl_observations' as any)}</Text>
        <TextInput 
          style={[styles.input, styles.textArea]} 
          placeholder={t('ph_observations' as any)}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity 
          style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>{t('btn_submit_report' as any)}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* LOCATION SELECTION MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity 
          style={styles.modalOverlay} 
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>{t('modal_select_sighting' as any)}</Text>
            <FlatList
              data={locations}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.modalItem} 
                  onPress={() => {
                    setSelectedLoc(item);
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  label: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8, marginTop: 10 },
  
  /* Picker Styles matching Home Dashboard */
  pickerButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginBottom: 10,
  },
  pickerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  pickerButtonText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  
  input: { 
    borderWidth: 1, 
    borderColor: '#ddd', 
    borderRadius: 8, 
    padding: 12, 
    fontSize: 16, 
    backgroundColor: '#f9f9f9',
    marginBottom: 5
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  submitBtn: { 
    backgroundColor: Colors.danger || '#d32f2f', 
    padding: 18, 
    borderRadius: 12, 
    marginTop: 30, 
    alignItems: 'center'
  },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  /* Modal Styles */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#fff', borderRadius: 10, padding: 20, maxHeight: '60%' },
  modalHeader: { fontSize: 16, fontWeight: 'bold', color: '#666', marginBottom: 15 },
  modalItem: { paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
  modalItemText: { fontSize: 16, color: '#333' }
});