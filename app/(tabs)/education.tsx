import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Linking, TouchableOpacity } from 'react-native';
import { firestoreHelpers } from '../../firebase/firestoreHelpers';
import { useIsFocused } from '@react-navigation/native';
import Colors from '../constants/Colors';
import { useLanguage } from '../../contexts/LanguageContext'; // <--- 1. Import

export default function EducationScreen() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();
  
  // 2. Get translation function
  const { t } = useLanguage(); 

  const loadData = async () => {
    try {
      const data = await firestoreHelpers.getEducationArticles();
      setArticles(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused]);

  const renderArticle = ({ item }: { item: any }) => (
    <View style={styles.card}>
      {/* 3. Translate Type Tags */}
      <Text style={styles.typeTag}>
        {item.type === 'video' ? t('lbl_video' as any) || 'VIDEO' : t('lbl_article' as any) || 'ARTICLE'}
      </Text>
      
      <Text style={styles.title}>{item.title}</Text>
      {item.url && (
        <TouchableOpacity onPress={() => Linking.openURL(item.url)}>
          <Text style={styles.linkText} numberOfLines={1}>{item.url}</Text>
          {/* 4. Translate Action Button */}
          <Text style={styles.actionText}>{t('btn_view_content' as any) || 'View Content'} →</Text>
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
          data={articles} 
          keyExtractor={item => item.id} 
          renderItem={renderArticle} 
          contentContainerStyle={{ padding: 15 }} 
          // 5. Translate Empty State
          ListEmptyComponent={
            <Text style={styles.empty}>
              {t('msg_no_edu' as any) || 'No education resources found.'}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  typeTag: { fontSize: 10, fontWeight: 'bold', color: Colors.primary, marginBottom: 4, textTransform: 'uppercase' },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  linkText: { fontSize: 12, color: '#999', marginBottom: 8 },
  actionText: { color: Colors.primary, fontWeight: 'bold', fontSize: 14 },
  empty: { textAlign: 'center', marginTop: 40, color: '#999' }
});