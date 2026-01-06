import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AppHeader from './components/AppHeader';
import Colors from './constants/Colors';
import { firestoreHelpers } from '../firebase/firestoreHelpers';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function LabReviewScreen() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'new' | 'past'>('new');

  // 2. Get translation function
  const { t } = useLanguage();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await firestoreHelpers.getVerifierReports();
      setReports(data);
    } catch (error) {
      // Reusing generic error keys
      Alert.alert(t('alert_error' as any) || 'Error', t('msg_fetch_error' as any) || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const pendingLab = reports.filter(r => r.lab_review_status !== 'done');
  const finishedLab = reports.filter(r => r.lab_review_status === 'done');

  const handleMarkAsDone = async (reportId: string) => {
    Alert.alert(
      t('alert_confirm_review' as any) || "Confirm Review", 
      t('msg_confirm_review' as any) || "Mark this report as reviewed?", 
      [
        { text: t('btn_cancel' as any) || "Cancel" },
        { 
          text: t('btn_yes_done' as any) || "Yes, Done", 
          onPress: async () => {
            try {
              await firestoreHelpers.markReportAsReviewed(reportId);
              fetchReports();
            } catch (e) { 
              Alert.alert(t('alert_error' as any) || "Error", t('msg_update_failed' as any) || "Update failed"); 
            }
          }
        }
      ]
    );
  };

  const renderReport = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="water" size={20} color={Colors.primary} />
        <Text style={styles.locationName}>{item.locationName}</Text>
      </View>
      
      <Text style={styles.detail}>
        {t('lbl_observer' as any)}: {item.reporter_name}
      </Text>
      
      {/* Reusing lbl_water_color from hab-report */}
      <Text style={styles.detail}>
        {t('lbl_water_color' as any)}: {item.water_color}
      </Text>
      
      <Text style={styles.desc}>"{item.description}"</Text>

      {item.lab_review_status !== 'done' ? (
        <TouchableOpacity style={styles.doneBtn} onPress={() => handleMarkAsDone(item.id)}>
          <Text style={styles.btnText}>{t('btn_done_review' as any)}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.historyBadge}>
          <Text style={styles.historyText}>{t('lbl_review_complete' as any)}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Reusing menu_review_reports as subtitle */}
      <AppHeader subtitle={t('menu_review_reports' as any) || "Review Reports"} showBackButton={true} />
      
      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tab, activeTab === 'new' && styles.activeTab]} onPress={() => setActiveTab('new')}>
          <Text style={[styles.tabText, activeTab === 'new' && { color: Colors.primary }]}>
            {t('tab_pending' as any)} ({pendingLab.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'past' && styles.activeTab]} onPress={() => setActiveTab('past')}>
          {/* Reusing tab_history from hab-verification */}
          <Text style={[styles.tabText, activeTab === 'past' && { color: Colors.primary }]}>
            {t('tab_history' as any)} ({finishedLab.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList 
          data={activeTab === 'new' ? pendingLab : finishedLab} 
          keyExtractor={item => item.id} 
          renderItem={renderReport} 
          contentContainerStyle={{ padding: 15 }} 
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  tab: { flex: 1, padding: 15, alignItems: 'center' },
  activeTab: { borderBottomWidth: 3, borderBottomColor: Colors.primary },
  tabText: { fontWeight: 'bold', color: '#666' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  locationName: { fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  detail: { fontSize: 13, color: '#444' },
  desc: { fontStyle: 'italic', color: '#888', marginVertical: 8 },
  doneBtn: { backgroundColor: Colors.primary, padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  historyBadge: { padding: 10, backgroundColor: '#f0f0f0', borderRadius: 8, marginTop: 10, alignItems: 'center' },
  historyText: { color: '#666', fontWeight: 'bold', fontSize: 12 }
});