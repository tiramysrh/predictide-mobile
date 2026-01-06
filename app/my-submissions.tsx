import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { firestoreHelpers } from '../firebase/firestoreHelpers';
import AppHeader from './components/AppHeader';
import Colors from './constants/Colors';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function MySubmissionsScreen() {
  const { user } = useAuth();
  const { markFeedbackAsRead } = useNotifications();
  const { t } = useLanguage(); // <--- 2. Get translation tool

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      markFeedbackAsRead();
    }, [])
  );

  const fetchMyData = async () => {
    if (!user) return;
    try {
      const data = await firestoreHelpers.getUserSubmissions(user.uid);
      setSubmissions(data);
    } catch (error) {
      console.error("Error fetching my submissions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return { text: '#2e7d32', bg: '#e8f5e9' };
      case 'rejected': return { text: '#d32f2f', bg: '#ffebee' };
      default: return { text: '#f57c00', bg: '#fff3e0' };
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const status = item.approval_status || 'pending';
    const statusStyle = getStatusColor(status);
    
    // Translate Status Text
    let statusLabel = t('status_pending');
    if (status === 'approved') statusLabel = t('status_approved');
    if (status === 'rejected') statusLabel = t('status_rejected');

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.locationContainer}>
            <Ionicons name="location-sharp" size={16} color={Colors.danger} />
            <Text style={styles.locationName}>{item.locationName}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {statusLabel}
            </Text>
          </View>
        </View>

        <Text style={styles.dateText}>
          {item.report_date?.toDate ? item.report_date.toDate().toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric'
          }) : 'Just Now'}
        </Text>

        <View style={styles.detailBox}>
          <Text style={styles.detailText}>
            <Text style={styles.label}>{t('sub_water_color')}: </Text>{item.water_color}
          </Text>
          <Text style={styles.detailText}>
            <Text style={styles.label}>{t('sub_area')}: </Text>{item.hab_size}
          </Text>
          {item.description ? (
            <Text style={styles.description}>"{item.description}"</Text>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader subtitle={t('sub_title')} showBackButton={true} />
      
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={submissions}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={50} color="#ccc" />
              {/* Translate Empty State */}
              <Text style={styles.emptyText}>{t('sub_no_data')}</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  listContent: { padding: 15 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 15, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  locationContainer: { flexDirection: 'row', alignItems: 'center' },
  locationName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginLeft: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: 'bold' },
  dateText: { fontSize: 12, color: '#888', marginBottom: 12 },
  detailBox: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 },
  detailText: { fontSize: 14, color: '#444', marginBottom: 2 },
  label: { fontWeight: 'bold', color: '#666' },
  description: { fontSize: 14, color: '#666', marginTop: 5, fontStyle: 'italic' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#999', fontSize: 16, marginTop: 10 }
});