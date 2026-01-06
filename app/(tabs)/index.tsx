import { Ionicons } from '@expo/vector-icons';
import React, { useState, useCallback } from 'react';
import { 
  ScrollView, StyleSheet, Text, TouchableOpacity, View, 
  Modal, FlatList, TextInput 
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { firestoreHelpers } from '../../firebase/firestoreHelpers';
import Colors from '../constants/Colors';
import { useLanguage } from '../../contexts/LanguageContext'; 

export default function HomeScreen() {
  const { userProfile } = useAuth();
  const { t } = useLanguage(); 

  const [locations, setLocations] = useState<any[]>([]); 
  const [selectedLocation, setSelectedLocation] = useState<any>(null); 
  const [fetchingLocations, setFetchingLocations] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadLocations = async () => {
        try {
          const data = await firestoreHelpers.getAllLocations();
          
          if (isActive) {
            setLocations(data);
            setSelectedLocation((prev: any) => {
              if (prev) {
                const updated = data.find((loc: any) => loc.id === prev.id);
                return updated || data[0];
              }
              return data.length > 0 ? data[0] : null;
            });
          }
        } catch (error) {
          console.log("Error fetching locations:", error);
        } finally {
          if (isActive) setFetchingLocations(false);
        }
      };

      loadLocations();

      return () => { isActive = false; }; 
    }, [])
  );

  const filteredLocations = locations.filter(loc => 
    loc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    if (!status) return Colors.safe;
    if (status === 'DANGER' || status === 'HAB OCCURRED' || status === 'High Risk' || status.includes('High')) return Colors.danger;
    if (status === 'WARNING' || status === 'Medium Risk' || status === 'Medium') return Colors.warning;
    return Colors.safe; 
  };

  const getDisplayDate = () => {
    if (selectedLocation?.last_sampling_date) {
      return `${t('date_sampled' as any)}: ${selectedLocation.last_sampling_date.toDate().toLocaleDateString()}`;
    }
    if (selectedLocation?.last_updated) {
      return `${t('date_updated' as any)}: ${selectedLocation.last_updated.toDate().toLocaleDateString()}`;
    }
    return t('date_no_data' as any);
  };

  const getTranslatedStatus = (status: string) => {
    if (!status) return t('lbl_insufficient' as any);
    if (status === 'High Risk') return t('risk_high' as any);
    if (status === 'Medium Risk') return t('risk_medium' as any);
    if (status === 'Low Risk') return t('risk_low' as any);
    if (status === 'HAB OCCURRED') return t('status_hab' as any);
    if (status === 'SAFE') return t('status_safe' as any);
    return status; 
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.content} // <--- UPDATED STYLE HERE
        showsVerticalScrollIndicator={false}
      >
        
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>
            {userProfile?.full_name 
              ? `${t('welcome_back' as any)} ${userProfile.full_name.split(' ')[0]}` 
              : t('welcome_general' as any)}
          </Text>
          <Text style={styles.subWelcome}>
            {t('welcome_sub' as any)}
          </Text>
        </View>

        {/* Location Picker */}
        <TouchableOpacity 
          style={styles.locationButton} 
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="location-sharp" size={20} color={Colors.primary} />
          <Text style={styles.locationText}>
            {fetchingLocations 
              ? t('loc_refreshing' as any) 
              : (selectedLocation?.name || t('loc_choose' as any))}
          </Text>
          <Ionicons name="chevron-down" size={16} color={Colors.subtext} />
        </TouchableOpacity>

        {/* OFFICIAL VERDICT SECTION */}
        <View style={styles.confirmedSection}>
          <Text style={styles.confirmedLabel}>{t('lbl_official_verdict' as any)}</Text>
          <View style={[
            styles.confirmedBadge, 
            { backgroundColor: selectedLocation?.confirmed_status === 'HAB OCCURRED' ? '#ffebee' : '#e8f5e9' }
          ]}>
            <Text style={[
              styles.confirmedText, 
              { color: selectedLocation?.confirmed_status === 'HAB OCCURRED' ? Colors.danger : Colors.safe }
            ]}>
              {selectedLocation?.confirmed_status 
                ? getTranslatedStatus(selectedLocation.confirmed_status)
                : t('status_pending_ver' as any)}
            </Text>
          </View>
        </View>

        {/* ML PREDICTION STATUS CARD */}
        <View style={styles.card}>
          <View style={[styles.cardHeader, { backgroundColor: getStatusColor(selectedLocation?.predicted_risk) }]}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="analytics" size={18} color="#fff" />
              <Text style={styles.cardTitle}>{t('lbl_ml_risk' as any)}</Text>
            </View>
            <Text style={styles.cardDate}>
              {getDisplayDate()}
            </Text>
          </View>
          
          <View style={styles.cardBody}>
            <View style={styles.statusRow}>
              <Ionicons 
                name={selectedLocation?.predicted_risk?.includes('High') ? "alert-circle" : "shield-checkmark"} 
                size={32} 
                color={getStatusColor(selectedLocation?.predicted_risk)} 
              />
              <View style={styles.statusTextContainer}>
                <Text style={[styles.statusBig, { color: getStatusColor(selectedLocation?.predicted_risk) }]}>
                  {getTranslatedStatus(selectedLocation?.predicted_risk)}
                </Text>
                <Text style={styles.statusLabel}>{t('lbl_ai_forecast' as any)}</Text>
              </View>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.dataGrid}>
              <View style={styles.dataItem}>
                <Text style={styles.dataValue}>{selectedLocation?.last_plankton || 0}</Text>
                <Text style={styles.dataLabel}>{t('lbl_plankton' as any)}</Text>
              </View>
              <View style={styles.dataItem}>
                <Text style={styles.dataValue}>{selectedLocation?.last_toxin || 0}</Text>
                <Text style={styles.dataLabel}>{t('lbl_toxin' as any)}</Text>
              </View>
              <View style={styles.dataItem}>
                <Text style={styles.dataValue}>{selectedLocation?.last_depth || 0}m</Text>
                <Text style={styles.dataLabel}>{t('lbl_depth' as any)}</Text>
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{t('lbl_safety' as any)}</Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            {selectedLocation?.confirmed_status === 'HAB OCCURRED' || selectedLocation?.predicted_risk === 'High Risk'
              ? t('msg_warning' as any)
              : t('msg_safe' as any)}
          </Text>
        </View>
      </ScrollView>

      {/* --- LOCATION PICKER MODAL --- */}
      <Modal 
        visible={modalVisible} 
        transparent={true} 
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>{t('modal_select_site' as any)}</Text>
            
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#999" style={{ marginRight: 8 }} />
              <TextInput 
                placeholder={t('search_placeholder' as any)} 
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
                    setSelectedLocation(item);
                    setModalVisible(false);
                    setSearchQuery('');
                  }}
                >
                  <Text style={styles.modalItemText}>{item.name}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.emptyText}>{t('no_loc_found' as any)}</Text>}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { 
    padding: 20,
    // --- FIX START ---
    paddingBottom: 110, // Added extra padding to clear the absolute Tab Bar
    flexGrow: 1,        // Ensures ScrollView fills space even if content is short
    // --- FIX END ---
  },
  welcomeSection: { marginBottom: 20 },
  welcomeText: { fontSize: 24, fontWeight: 'bold', color: Colors.text },
  subWelcome: { fontSize: 16, color: Colors.subtext, marginTop: 5 },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  locationText: { flex: 1, marginLeft: 10, fontSize: 16, fontWeight: '500', color: Colors.text },
  
  confirmedSection: { marginBottom: 20, alignItems: 'center' },
  confirmedLabel: { fontSize: 10, fontWeight: 'bold', color: '#999', marginBottom: 5, letterSpacing: 1 },
  confirmedBadge: { width: '100%', padding: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  confirmedText: { fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 25,
  },
  cardHeader: { padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },
  cardDate: { color: 'rgba(255,255,255,0.9)', fontSize: 12 },
  cardBody: { padding: 20 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  statusTextContainer: { marginLeft: 15 },
  statusBig: { fontSize: 22, fontWeight: 'bold' },
  statusLabel: { fontSize: 12, color: Colors.subtext },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 15 },
  dataGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  dataItem: { alignItems: 'center', flex: 1 },
  dataValue: { fontSize: 16, fontWeight: 'bold', color: Colors.text },
  dataLabel: { fontSize: 10, color: Colors.subtext, marginTop: 4, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text, marginBottom: 10 },
  infoBox: { backgroundColor: '#E8F5E9', padding: 15, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: Colors.safe },
  infoText: { color: Colors.text, fontSize: 14, lineHeight: 20 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    maxHeight: '60%',
    elevation: 10,
  },
  modalHeader: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
    fontWeight: '500',
    textAlign: 'center',
  },
  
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
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
  },
  modalItemText: {
    fontSize: 16,
    color: '#333',
  },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 20, fontStyle: 'italic' }
});