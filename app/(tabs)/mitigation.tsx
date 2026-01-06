import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Linking, TouchableOpacity } from 'react-native';
import { firestoreHelpers } from '../../firebase/firestoreHelpers';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import { useLanguage } from '../../contexts/LanguageContext'; // <--- 1. Import

export default function MitigationScreen() {
  const [strategies, setStrategies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();
  
  // 2. Get translation function
  const { t } = useLanguage(); 

  const loadData = async () => {
    try {
      const data = await firestoreHelpers.getMitigationStrategies();
      setStrategies(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused]);

  const renderStrategy = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="shield-checkmark" size={20} color={Colors.primary} />
        <Text style={styles.title}>{item.title}</Text>
      </View>
      {item.url && (
        <TouchableOpacity style={styles.linkContainer} onPress={() => Linking.openURL(item.url)}>
          {/* 3. Translate Button Text */}
          <Text style={styles.actionText}>
            {t('btn_view_guideline' as any) || 'View Strategy Guideline'} →
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList 
          data={strategies} 
          keyExtractor={item => item.id} 
          renderItem={renderStrategy} 
          contentContainerStyle={{ padding: 15 }} 
          // 4. Translate Empty State
          ListEmptyComponent={
            <Text style={styles.empty}>
              {t('msg_no_mitigation' as any) || 'No mitigation strategies found.'}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f7' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 20, marginBottom: 15, borderLeftWidth: 5, borderLeftColor: Colors.primary },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 16, fontWeight: 'bold', marginLeft: 10, color: '#333' },
  linkContainer: { marginTop: 5 },
  actionText: { color: Colors.primary, fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 40, color: '#999' }
});