import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AppHeader from './components/AppHeader'; 
import Colors from './constants/Colors'; 
import { firestoreHelpers } from '../firebase/firestoreHelpers'; 
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function HabVerificationScreen() {
  const [allReports, setAllReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'new' | 'past'>('new');

  // 2. Get translation function
  const { t } = useLanguage();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await firestoreHelpers.getVerifierReports();
      setAllReports(data);
    } catch (error) {
      // Translated Alert
      Alert.alert(t('alert_error' as any) || 'Error', t('msg_fetch_error' as any) || 'Could not fetch reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const pendingReports = allReports.filter(r => r.approval_status === 'pending');
  const pastReports = allReports.filter(r => r.approval_status !== 'pending');

  const handleVerification = async (reportId: string, locationId: string, isValid: boolean) => {
    try {
      // NOTE: Currently this updates both the Report Status AND the Location Status.
      await firestoreHelpers.verifyAndConfirmStatus(reportId, locationId, isValid);
      
      // Constructed translated message: "Report marked as APPROVED/REJECTED"
      const statusText = isValid ? (t('status_approved' as any) || 'APPROVED') : (t('status_rejected' as any) || 'REJECTED');
      const msg = `${t('msg_report_marked' as any) || 'Report marked as'} ${statusText}.`;

      Alert.alert(t('alert_updated' as any) || 'Updated', msg);
      fetchReports();
    } catch (error) {
      Alert.alert(t('alert_error' as any) || 'Error', t('msg_verify_fail' as any) || 'Verification failed');
    }
  };

  const renderReport = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
            <Ionicons name="location-sharp" size={16} color={Colors.primary} />
            <Text style={styles.locationName}>{item.locationName}</Text>
        </View>
        
        {item.approval_status !== 'pending' && (
          <View style={[styles.miniBadge, { backgroundColor: item.approval_status === 'approved' ? '#e8f5e9' : '#ffebee' }]}>
            <Text style={{ fontSize: 10, color: item.approval_status === 'approved' ? 'green' : 'red', fontWeight: 'bold' }}>
              {item.approval_status.toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      {/* REPORTER INFO */}
      <View style={styles.reporterBox}>
          <Text style={styles.detailText}>
            <Text style={styles.bold}>{t('lbl_reporter' as any)}:</Text> {item.reporter_name || 'Anonymous'}
          </Text>
          <Text style={styles.dateText}>
            {t('lbl_date_simple' as any)}: {item.report_date ? item.report_date.toDate().toLocaleDateString() : 'Unknown'}
          </Text>
      </View>

      <Text style={styles.label}>{t('lbl_observation_short' as any)}:</Text>
      <Text style={styles.description}>"{item.description}"</Text>

      {/* ACTIONS */}
      {item.approval_status === 'pending' ? (
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.btn, styles.approveBtn]} 
            onPress={() => handleVerification(item.id, item.location_id, true)}
          >
            <Ionicons name="checkmark-circle-outline" size={18} color="#fff" style={{marginRight: 5}}/>
            {/* Reusing existing btn_approve key */}
            <Text style={styles.btnText}>{t('btn_approve' as any)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.btn, styles.rejectBtn]} 
            onPress={() => handleVerification(item.id, item.location_id, false)}
          >
             <Ionicons name="close-circle-outline" size={18} color="#fff" style={{marginRight: 5}}/>
            {/* Reusing existing btn_reject key */}
            <Text style={styles.btnText}>{t('btn_reject' as any)}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.verifiedDate}>
            {t('lbl_processed_on' as any)}: {item.verified_at?.toDate().toLocaleDateString() || 'N/A'}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <AppHeader subtitle={t('verify_title' as any)} showBackButton={true} />
      
      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tab, activeTab === 'new' && styles.activeTab]} onPress={() => setActiveTab('new')}>
          {/* Dynamic Tab Text */}
          <Text style={[styles.tabText, activeTab === 'new' && { color: Colors.primary }]}>
            {t('tab_new' as any)} ({pendingReports.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'past' && styles.activeTab]} onPress={() => setActiveTab('past')}>
          {/* Dynamic Tab Text */}
          <Text style={[styles.tabText, activeTab === 'past' && { color: Colors.primary }]}>
            {t('tab_history' as any)} ({pastReports.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={activeTab === 'new' ? pendingReports : pastReports}
          keyExtractor={item => item.id}
          renderItem={renderReport}
          contentContainerStyle={{ padding: 15 }}
          ListEmptyComponent={<Text style={styles.empty}>{t('msg_no_reviews' as any)}</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  tab: { flex: 1, paddingVertical: 15, alignItems: 'center' },
  activeTab: { borderBottomWidth: 3, borderBottomColor: Colors.primary },
  tabText: { fontSize: 14, color: '#666', fontWeight: 'bold' },
  
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  locationName: { fontSize: 16, fontWeight: 'bold', marginLeft: 5, color: '#333' },
  
  reporterBox: { backgroundColor: '#f9f9f9', padding: 10, borderRadius: 8, marginBottom: 10 },
  detailText: { fontSize: 13, color: '#333' },
  dateText: { fontSize: 12, color: '#888', marginTop: 2 },
  
  label: { fontSize: 12, color: '#999', fontWeight: 'bold', marginBottom: 4 },
  description: { fontSize: 15, color: '#444', fontStyle: 'italic', marginBottom: 20 },
  
  actionRow: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  approveBtn: { backgroundColor: Colors.primary },
  rejectBtn: { backgroundColor: '#e57373' }, // Softer red
  btnText: { color: '#fff', fontWeight: 'bold' },
  
  miniBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  bold: { fontWeight: 'bold' },
  verifiedDate: { fontSize: 11, color: '#999', textAlign: 'right', marginTop: 10 },
  empty: { textAlign: 'center', marginTop: 100, color: '#999' }
});