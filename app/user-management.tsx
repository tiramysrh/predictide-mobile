import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { useFocusEffect } from 'expo-router';
import { db } from '../firebaseConfig';
import Colors from './constants/Colors';
import AppHeader from './components/AppHeader';
import { useNotifications } from '../contexts/NotificationContext';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import Language Context

export default function UserManagementScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Get notification function
  const { markUsersAsRead } = useNotifications();
  
  // Get translation function
  const { t } = useLanguage(); // <--- 2. Get 't' function

  // Mark notifications as read when screen opens
  useFocusEffect(
    useCallback(() => {
      markUsersAsRead();
    }, [])
  );

  // Helper to format roles into translated titles
  const formatRole = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin': return t('role_admin');
      case 'lab_analyst': return t('role_analyst');
      case 'fisherman': return t('role_fisherman');
      case 'editor': return t('role_editor');
      case 'verifier': return t('role_verifier');
      default: return role || t('role_public');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'USER'));
      const usersList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersList);
    } catch (error) {
      Alert.alert(t('alert_error'), 'Could not fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleApproveUser = async (userId: string, requestedRole: string) => {
    try {
      const userRef = doc(db, 'USER', userId);
      await updateDoc(userRef, { 
        approval_status: 'approved',
        assigned_role: requestedRole 
      });
      // Translated Alert
      Alert.alert(t('alert_success'), t('msg_user_approved'));
      fetchUsers(); 
    } catch (error) {
      Alert.alert(t('alert_error'), 'Approval failed');
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      const userRef = doc(db, 'USER', userId);
      await updateDoc(userRef, { 
        approval_status: 'rejected',
        assigned_role: 'guest'
      });
      // Translated Alert
      Alert.alert(t('alert_success'), t('msg_user_rejected'));
      fetchUsers(); 
    } catch (error) {
      Alert.alert(t('alert_error'), 'Update failed');
    }
  };

  const renderUserItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.name}>{item.full_name || 'No Name'}</Text>
        
        {/* Translated Label */}
        <Text style={styles.role}>{t('label_applied_for')}: {formatRole(item.role_applied)}</Text>
        
        <Text style={styles.email}>{item.email}</Text>
        
        <Text style={[
          styles.status, 
          { color: item.approval_status === 'approved' ? Colors.safe : Colors.warning }
        ]}>
          {/* Translated Status */}
          Status: {item.approval_status === 'approved' ? `${t('status_active')} (${formatRole(item.assigned_role)})` : t('status_pending')}
        </Text>
      </View>
      
      <View style={styles.actionButtons}>
        {item.approval_status !== 'approved' && (
          <TouchableOpacity 
            style={[styles.btn, styles.btnApprove]} 
            onPress={() => handleApproveUser(item.id, item.role_applied)}
          >
            {/* Translated Button Text */}
            <Text style={styles.btnText}>{t('btn_approve')}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={[styles.btn, styles.btnReject]} 
          onPress={() => handleRejectUser(item.id)}
        >
          {/* Translated Button Text */}
          <Text style={styles.btnText}>{t('btn_reject')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Translated Header */}
      <AppHeader subtitle={t('title_user_mgmt')} showBackButton={true} />
      <View style={styles.body}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} />
        ) : (
          <FlatList
            data={users}
            keyExtractor={(item) => item.id}
            renderItem={renderUserItem}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  body: { padding: 15, flex: 1 },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardContent: { marginBottom: 15 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  role: { fontSize: 14, color: '#666', fontWeight: '600', marginVertical: 4 },
  email: { fontSize: 14, color: '#999' },
  status: { fontSize: 13, marginTop: 8, fontWeight: '500' },
  actionButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  btn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  btnApprove: { backgroundColor: Colors.safe },
  btnReject: { backgroundColor: Colors.danger },
  btnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
});