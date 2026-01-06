import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  ScrollView, Alert, ActivityIndicator, Modal, FlatList, Platform 
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker'; 
import { firestoreHelpers } from '../firebase/firestoreHelpers';
import AppHeader from './components/AppHeader';
import Colors from './constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function HabDataScreen() {
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLoc, setSelectedLoc] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  
  // 2. Get translation function
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');

  const [plankton, setPlankton] = useState('');
  const [toxin, setToxin] = useState('');
  const [depth, setDepth] = useState(''); 
  const [submitting, setSubmitting] = useState(false);

  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    firestoreHelpers.getAllLocations().then(setLocations);
  }, []);

  const filteredLocations = locations.filter(loc => 
    loc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios'); 
    setDate(currentDate);
  };

  const handleUpdate = async () => {
    if (!selectedLoc || !plankton || !toxin || !depth) {
      // Translated Alert
      Alert.alert(t('alert_required' as any) || "Required", t('msg_fill_data' as any) || "Please fill all scientific data including water depth.");
      return;
    }
    setSubmitting(true);
    try {
      await firestoreHelpers.submitLabData({
        location_id: selectedLoc.id,
        plankton_count: Number(plankton),
        toxin_level: Number(toxin),
        water_depth: Number(depth),
        sampling_date: date 
      });
      // Translated Alert
      Alert.alert(t('alert_success'), t('msg_data_updated' as any) || "Database updated and ML Prediction generated.");
      setPlankton(''); setToxin(''); setDepth(''); setSelectedLoc(null); setSearchQuery('');
    } catch (e) { 
      Alert.alert(t('alert_error'), t('msg_update_failed' as any) || "Update failed."); 
    } finally { 
      setSubmitting(false); 
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader subtitle={t('menu_update_data')} showBackButton={true} />
      
      <ScrollView contentContainerStyle={styles.content}>
        {/* Label: Monitoring Site */}
        <Text style={styles.label}>{t('lbl_site' as any) || 'Monitoring Site'}</Text>
        <TouchableOpacity style={styles.pickerButton} onPress={() => setModalVisible(true)}>
          <View style={styles.pickerInner}>
            <Ionicons name="location-sharp" size={18} color={Colors.primary} />
            <Text style={styles.pickerButtonText}>
              {selectedLoc ? selectedLoc.name : (t('msg_choose_site' as any) || 'Choose a Monitoring Site')}
            </Text>
            <Ionicons name="chevron-down" size={16} color="#666" />
          </View>
        </TouchableOpacity>

        {/* Date Picker Section */}
        <Text style={styles.label}>{t('lbl_date' as any) || 'Sampling Date'}</Text>
        <TouchableOpacity style={styles.pickerButton} onPress={() => setShowDatePicker(true)}>
          <View style={styles.pickerInner}>
            <Ionicons name="calendar-outline" size={18} color={Colors.primary} />
            <Text style={styles.pickerButtonText}>
              {date.toLocaleDateString()} 
            </Text>
            <Ionicons name="chevron-down" size={16} color="#666" />
          </View>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={date}
            mode="date"
            is24Hour={true}
            display="default"
            onChange={onDateChange}
          />
        )}

        {/* Scientific Inputs with translated labels */}
        <Text style={styles.label}>{t('lbl_plankton')}</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={plankton} onChangeText={setPlankton} placeholder="e.g. 1500" />

        <Text style={styles.label}>{t('lbl_toxin')}</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={toxin} onChangeText={setToxin} placeholder="e.g. 0.8" />

        <Text style={styles.label}>{t('lbl_depth')}</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={depth} onChangeText={setDepth} placeholder="e.g. 15.5" />

        <TouchableOpacity style={styles.submitBtn} onPress={handleUpdate} disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>{t('btn_update_db' as any) || 'Update Database'}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* --- MODAL WITH SEARCH --- */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setModalVisible(false)} activeOpacity={1}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>{t('modal_select_site')}</Text>
            
            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#999" style={{ marginRight: 8 }} />
              <TextInput 
                placeholder={t('search_placeholder')} 
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={styles.searchInput}
                autoFocus={false}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color="#999" />
                </TouchableOpacity>
              )}
            </View>

            <FlatList
              data={filteredLocations} 
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.modalItem} 
                  onPress={() => { 
                    setSelectedLoc(item); 
                    setModalVisible(false); 
                    setSearchQuery(''); 
                  }}
                >
                  <Text style={styles.modalItemText}>{item.name}</Text>
                  {item.status === 'WARNING' && <Ionicons name="warning" size={16} color={Colors.warning} />}
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.emptyText}>{t('no_loc_found')}</Text>}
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
  label: { fontSize: 14, fontWeight: 'bold', color: '#666', marginBottom: 10, marginTop: 20 },
  pickerButton: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, backgroundColor: '#f9f9f9' },
  pickerInner: { flexDirection: 'row', alignItems: 'center', padding: 15 },
  pickerButtonText: { flex: 1, marginLeft: 10, fontSize: 16, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 10, fontSize: 16, backgroundColor: '#f9f9f9' },
  submitBtn: { backgroundColor: Colors.primary, padding: 20, borderRadius: 12, marginTop: 40, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#fff', borderRadius: 12, padding: 20, maxHeight: '70%', elevation: 5 },
  modalHeader: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, textAlign: 'center' },
  
  // Search Styles
  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#f1f3f4', 
    borderRadius: 8, 
    paddingHorizontal: 10, 
    height: 45, 
    marginBottom: 15 
  },
  searchInput: { flex: 1, fontSize: 16, color: '#333' },
  
  modalItem: { 
    paddingVertical: 15, 
    borderBottomWidth: 1, 
    borderBottomColor: '#f0f0f0', 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  modalItemText: { fontSize: 16, color: '#333' },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 20, fontStyle: 'italic' }
});