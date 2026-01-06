import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, 
  Platform, Modal, FlatList 
} from 'react-native';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { firestoreHelpers } from '../firebase/firestoreHelpers'; 
import Colors from './constants/Colors';
import { ROLES } from './constants/Roles';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function SignupScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false); // Modal control state
  
  // 2. Get translation function
  const { t } = useLanguage();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  // Map of display labels for roles (Using translations)
  const roleOptions = [
    { label: t('role_fisherman' as any) || 'Fisherman', value: ROLES.FISHERMAN },
    { label: t('role_analyst' as any) || 'Lab Analyst', value: ROLES.ANALYST },
    { label: t('role_admin' as any) || 'Admin', value: ROLES.ADMIN },
    { label: t('role_editor' as any) || 'Editor', value: ROLES.EDITOR },
    { label: t('role_verifier' as any) || 'Data Verifier', value: ROLES.VERIFIER },
  ];

  const handleSignup = async () => {
    if (!email || !password || !fullName || !selectedRole) {
      Alert.alert(
        t('alert_error' as any) || 'Error', 
        t('msg_fill_all' as any) || 'Please fill in all fields and select a role.'
      );
      return;
    }

    setLoading(true);
    try {
      // 1. Create Authentication User
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Save User Data using updated Helper logic
      await firestoreHelpers.saveNewUser(user.uid, {
        full_name: fullName,
        email: email,
        phone_number: phone,
        role_applied: selectedRole, // The role is saved as "pending" for admin review
      });

      Alert.alert(
        t('alert_success' as any) || 'Success', 
        t('msg_signup_success' as any) || 'Account created! Please wait for Admin approval.', 
        [
          { text: 'OK', onPress: () => router.replace('/login') }
        ]
      );

    } catch (error: any) {
      let errorMessage = error.message;
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = t('msg_email_taken' as any) || "That email is already registered.";
      }
      Alert.alert(t('alert_signup_fail' as any) || 'Signup Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>{t('signup_title' as any)}</Text>
        <Text style={styles.subtitle}>{t('signup_subtitle' as any)}</Text>

        <View style={styles.form}>
          <Text style={styles.label}>{t('lbl_fullname' as any)}</Text>
          <TextInput 
            style={styles.input} 
            placeholder={t('ph_fullname' as any)} 
            value={fullName}
            onChangeText={setFullName}
          />

          <Text style={styles.label}>{t('lbl_phone' as any)}</Text>
          <TextInput 
            style={styles.input} 
            placeholder={t('ph_phone' as any)} 
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.label}>{t('lbl_email' as any)}</Text>
          <TextInput 
            style={styles.input} 
            placeholder="email@address.com" 
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>{t('lbl_password' as any)}</Text>
          <TextInput 
            style={styles.input} 
            placeholder="******" 
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Text style={styles.label}>{t('lbl_choose_role' as any)}</Text>
          
          {/* DROPDOWN PICKER BUTTON */}
          <TouchableOpacity 
            style={styles.pickerButton} 
            onPress={() => setModalVisible(true)}
          >
            <View style={styles.pickerInner}>
              <Ionicons name="briefcase-outline" size={18} color={Colors.primary} />
              <Text style={styles.pickerButtonText}>
                {selectedRole ? 
                  roleOptions.find(r => r.value === selectedRole)?.label : 
                  (t('ph_select_role' as any) || 'Select professional role')}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#666" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.button} 
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{t('btn_signup' as any)}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/login')}
            style={styles.linkContainer}
          >
            <Text style={styles.linkText}>{t('link_login' as any)}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ROLE SELECTION MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity 
          style={styles.modalOverlay} 
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>{t('modal_select_role' as any)}</Text>
            <FlatList
              data={roleOptions}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.modalItem} 
                  onPress={() => {
                    setSelectedRole(item.value);
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  scrollContent: { padding: 25, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: Colors.primary, textAlign: 'center' },
  subtitle: { fontSize: 16, color: Colors.subtext, textAlign: 'center', marginBottom: 30 },
  form: { gap: 15 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  input: { 
    backgroundColor: Colors.surface, 
    padding: 15, 
    borderRadius: 10, 
    borderWidth: 1, 
    borderColor: Colors.border, 
    fontSize: 16 
  },
  
  /* Dropdown Styles */
  pickerButton: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: Colors.surface,
  },
  pickerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  pickerButtonText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: Colors.text,
  },

  button: { 
    backgroundColor: Colors.primary, 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginTop: 20 
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  linkContainer: { alignItems: 'center', marginTop: 15 },
  linkText: { color: Colors.primary, fontWeight: '600' },

  /* Modal Styles */
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalContent: { 
    width: '80%', 
    backgroundColor: '#fff', 
    borderRadius: 15, 
    padding: 20, 
    maxHeight: '50%' 
  },
  modalHeader: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333', 
    marginBottom: 15, 
    textAlign: 'center' 
  },
  modalItem: { 
    paddingVertical: 15, 
    borderBottomWidth: 0.5, 
    borderBottomColor: '#eee' 
  },
  modalItemText: { 
    fontSize: 16, 
    color: '#333', 
    textAlign: 'center' 
  }
});