import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { useLanguage } from '../../contexts/LanguageContext'; // <--- Import
import Colors from '../constants/Colors';
import { ROLES } from '../constants/Roles';

export default function SideMenu() {
  const router = useRouter();
  const { user, role, userProfile, logout } = useAuth();
  const { pendingUsersCount, labReviewCount, pendingVerifyCount, myFeedbackCount } = useNotifications();
  
  // Get language tools
  const { t, language, setLanguage } = useLanguage(); 

  const handleLogout = async () => {
    try {
      await logout();
      router.dismiss(); 
      router.replace('/login');
    } catch (error) {
      Alert.alert(t('alert_error'), 'Failed to log out');
    }
  };

  const Badge = ({ count }: { count: number }) => {
    if (!count || count <= 0) return null;
    return (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
      </View>
    );
  };

  const MenuCode = ({ icon, labelKey, route, badgeCount = 0 }: { icon: any, labelKey: string, route: string, badgeCount?: number }) => (
    <TouchableOpacity 
      style={styles.menuItem} 
      onPress={() => {
        router.dismiss(); 
        // @ts-ignore
        router.push(route); 
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        <Ionicons name={icon} size={22} color={Colors.text} />
        {/* Translate the label */}
        <Text style={styles.menuText}>{t(labelKey as any)}</Text>
      </View>
      <Badge count={badgeCount} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* LANGUAGE TOGGLE HEADER */}
      <View style={styles.langHeader}>
        <Text style={styles.langLabel}>Language / Bahasa:</Text>
        <TouchableOpacity 
          style={styles.langButton} 
          onPress={() => setLanguage(language === 'en' ? 'ms' : 'en')}
        >
          <Ionicons name="globe-outline" size={18} color="#fff" style={{marginRight: 5}} />
          <Text style={styles.langButtonText}>{language === 'en' ? 'English' : 'Bahasa Melayu'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.profileHeader}>
        <TouchableOpacity 
          style={styles.profileClickArea}
          onPress={() => { router.dismiss(); router.push('/profile'); }}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userProfile?.full_name ? userProfile.full_name.charAt(0) : 'G'}</Text>
          </View>
          <View>
            <Text style={styles.profileName}>{userProfile?.full_name || t('role_guest')}</Text>
            <Text style={styles.profileRole}>
              {userProfile?.approval_status === 'approved' ? t(`role_${role?.toLowerCase()}` as any) : t('access_pending')}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.menuList}>
        <MenuCode icon="home-outline" labelKey="nav_home" route="/(tabs)" />

        {!user && <MenuCode icon="log-in-outline" labelKey="nav_login" route="/login" />}

        {role === ROLES.ADMIN && (
          <>
            <View style={styles.sectionDivider}><Text style={styles.sectionTitle}>{t('section_admin')}</Text></View>
            <MenuCode icon="people-outline" labelKey="menu_user_mgmt" route="/user-management" badgeCount={pendingUsersCount} />
            <MenuCode icon="stats-chart-outline" labelKey="menu_hab_data" route="/hab-data" />
            <MenuCode icon="chatbubbles-outline" labelKey="menu_community" route="/(tabs)/community" />
          </>
        )}

        {role === ROLES.FISHERMAN && (
          <>
            <View style={styles.sectionDivider}><Text style={styles.sectionTitle}>{t('section_fisherman')}</Text></View>
            <MenuCode icon="add-circle-outline" labelKey="menu_submit_report" route="/hab-report" />
            <MenuCode icon="list-outline" labelKey="menu_my_submissions" route="/my-submissions" badgeCount={myFeedbackCount} />
          </>
        )}

        {role === ROLES.ANALYST && (
          <>
            <View style={styles.sectionDivider}><Text style={styles.sectionTitle}>{t('section_analyst')}</Text></View>
            <MenuCode icon="flask-outline" labelKey="menu_update_data" route="/hab-data" />
            <MenuCode icon="document-text-outline" labelKey="menu_review_reports" route="/lab-review" badgeCount={labReviewCount} />
          </>
        )}

        {role === ROLES.VERIFIER && (
          <>
            <View style={styles.sectionDivider}><Text style={styles.sectionTitle}>{t('section_verifier')}</Text></View>
            <MenuCode icon="checkmark-done-circle-outline" labelKey="menu_verify_reports" route="/hab-verification" badgeCount={pendingVerifyCount} />
          </>
        )}

        {role === ROLES.EDITOR && (
          <>
            <View style={styles.sectionDivider}><Text style={styles.sectionTitle}>{t('section_editor')}</Text></View>
            <MenuCode icon="create-outline" labelKey="menu_manage_resources" route="/manage-resources" />
          </>
        )}

        {user && (
          <TouchableOpacity style={[styles.menuItem, styles.logoutButton]} onPress={handleLogout}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="log-out-outline" size={22} color={Colors.danger} />
              <Text style={[styles.menuText, { color: Colors.danger }]}>{t('nav_logout')}</Text>
            </View>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 50 },
  langHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10 },
  langLabel: { fontSize: 12, color: '#666' },
  langButton: { flexDirection: 'row', backgroundColor: Colors.primary, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 15, alignItems: 'center' },
  langButtonText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  profileHeader: { borderBottomWidth: 1, borderBottomColor: '#eee', backgroundColor: '#f9f9f9' },
  profileClickArea: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: Colors.primary || '#2e7d32', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  profileName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  profileRole: { fontSize: 12, color: '#666', textTransform: 'capitalize' },
  menuList: { padding: 10 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, paddingHorizontal: 10, borderRadius: 8 },
  menuText: { marginLeft: 15, fontSize: 16, color: '#333' },
  sectionDivider: { marginTop: 15, marginBottom: 5, paddingHorizontal: 10 },
  sectionTitle: { fontSize: 12, color: '#999', fontWeight: 'bold', textTransform: 'uppercase' },
  logoutButton: { marginTop: 20, borderTopWidth: 1, borderTopColor: '#eee' },
  badge: { backgroundColor: '#ff3b30', borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' }
});