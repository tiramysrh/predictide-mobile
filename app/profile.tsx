import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { firestoreHelpers } from '../firebase/firestoreHelpers';
import AppHeader from './components/AppHeader';
import Colors from './constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function ProfileScreen() {
  const { user, userProfile, logout, role } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ totalReports: 0, totalPosts: 0 });
  const [loading, setLoading] = useState(true);

  // 2. Get translation function
  const { t } = useLanguage();

  useEffect(() => {
    if (user) {
      firestoreHelpers.getUserStats(user.uid).then(data => {
        setStats(data);
        setLoading(false);
      });
    }
  }, [user]);

  const handleLogout = async () => {
    Alert.alert(
      t('nav_logout' as any) || "Logout", 
      t('msg_logout_confirm' as any) || "Are you sure you want to sign out?", 
      [
        { text: t('btn_cancel' as any) || "Cancel", style: "cancel" },
        { 
          text: t('nav_logout' as any) || "Logout", 
          style: "destructive", 
          onPress: async () => {
            await logout();
            router.replace('/login');
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader subtitle={t('profile_title' as any)} showBackButton={true} />
      
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarTextLarge}>
              {userProfile?.full_name ? userProfile.full_name.charAt(0) : 'U'}
            </Text>
          </View>
          <Text style={styles.userName}>{userProfile?.full_name || 'User Name'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          
          <View style={[styles.roleBadge, { backgroundColor: userProfile?.approval_status === 'approved' ? '#e8f5e9' : '#fff3e0' }]}>
            <Text style={[styles.roleText, { color: userProfile?.approval_status === 'approved' ? '#2e7d32' : '#f57c00' }]}>
              {/* Use existing translation key for access_pending if not approved */}
              {userProfile?.approval_status === 'approved' ? role : (t('access_pending' as any) || 'Access Pending')}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{loading ? '-' : stats.totalReports}</Text>
            <Text style={styles.statLabel}>{t('lbl_my_reports' as any)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{loading ? '-' : stats.totalPosts}</Text>
            <Text style={styles.statLabel}>{t('lbl_forum_posts' as any)}</Text>
          </View>
        </View>

        <View style={styles.menuSection}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => router.push('/my-submissions')}
          >
            <Ionicons name="list-outline" size={22} color={Colors.primary} />
            <Text style={styles.menuItemText}>{t('menu_view_subs' as any)}</Text>
            <Ionicons name="chevron-forward" size={18} color="#ccc" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color={Colors.danger} />
            <Text style={[styles.menuItemText, { color: Colors.danger }]}>{t('nav_logout' as any)}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { padding: 20 },
  profileCard: { backgroundColor: '#fff', borderRadius: 20, padding: 30, alignItems: 'center', elevation: 3, marginBottom: 20 },
  avatarLarge: { width: 90, height: 90, borderRadius: 45, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarTextLarge: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  userEmail: { fontSize: 14, color: '#888', marginTop: 4 },
  roleBadge: { marginTop: 15, paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20 },
  roleText: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  statsRow: { flexDirection: 'row', gap: 15, marginBottom: 20 },
  statBox: { flex: 1, backgroundColor: '#fff', borderRadius: 15, padding: 20, alignItems: 'center', elevation: 2 },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: Colors.primary },
  statLabel: { fontSize: 12, color: '#666', marginTop: 5 },
  menuSection: { backgroundColor: '#fff', borderRadius: 15, overflow: 'hidden', elevation: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 18, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  menuItemText: { flex: 1, marginLeft: 15, fontSize: 16, color: '#333' },
  logoutItem: { borderBottomWidth: 0 },
});