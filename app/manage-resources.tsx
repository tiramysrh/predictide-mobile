import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, FlatList, ActivityIndicator } from 'react-native';
import { firestoreHelpers } from '../firebase/firestoreHelpers';
import Colors from './constants/Colors';
import AppHeader from './components/AppHeader';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function ManageResourcesScreen() {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('Education'); 
  const [type, setType] = useState('Article/Web'); 
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 2. Get translation function
  const { t } = useLanguage();

  const fetchAllResources = async () => {
    setLoading(true);
    try {
      const edu = await firestoreHelpers.getEducationArticles();
      const mit = await firestoreHelpers.getMitigationStrategies();
      // Tag them so we know which collection to delete from
      const eduTagged = edu.map(item => ({ ...item, col: 'EDUCATION_HUB' }));
      const mitTagged = mit.map(item => ({ ...item, col: 'MITIGATION_STRATEGIES' }));
      setResources([...eduTagged, ...mitTagged]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAllResources(); }, []);

  const handlePublish = async () => {
    if (!title || !url) return Alert.alert(t('alert_required' as any) || "Required", t('msg_fill_inputs' as any) || "Fill title and URL");
    try {
      const data = { title, url, type };
      
      // ✅ Now works because we added these functions to firestoreHelpers.ts
      if (category === 'Education') await firestoreHelpers.addEducationArticle(data);
      else await firestoreHelpers.addMitigationStrategy(data);
      
      Alert.alert(t('alert_success' as any) || "Success", t('msg_published' as any) || "Published!");
      setTitle(''); setUrl('');
      fetchAllResources();
    } catch (e) { 
      Alert.alert(t('alert_error' as any) || "Error", t('msg_publish_fail' as any) || "Failed to publish"); 
      console.error(e);
    }
  };

  const handleDelete = async (col: string, id: string) => {
    Alert.alert(
      t('alert_delete' as any) || "Delete", 
      t('msg_confirm_delete' as any) || "Are you sure?", 
      [
        { text: t('btn_cancel' as any) || "Cancel" },
        { 
          text: t('btn_delete_confirm' as any) || "Delete", 
          style: 'destructive', 
          onPress: async () => {
            // ✅ Now works: helper accepts collection name and ID
            await firestoreHelpers.deleteResource(col, id);
            fetchAllResources();
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader subtitle={t('manage_res_title' as any)} showBackButton={true} />
      
      <View style={styles.form}>
        <Text style={styles.label}>{t('lbl_add_res' as any)}</Text>
        <TextInput 
          style={styles.input} 
          placeholder={t('ph_res_title' as any)} 
          value={title} 
          onChangeText={setTitle} 
        />
        <TextInput 
          style={styles.input} 
          placeholder={t('ph_res_url' as any)} 
          value={url} 
          onChangeText={setUrl} 
        />
        
        <View style={styles.toggleRow}>
          <TouchableOpacity style={[styles.toggle, category === 'Education' && styles.active]} onPress={() => setCategory('Education')}>
            <Text style={category === 'Education' && styles.activeText}>{t('cat_edu' as any)}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toggle, category === 'Mitigation' && styles.active]} onPress={() => setCategory('Mitigation')}>
            <Text style={category === 'Mitigation' && styles.activeText}>{t('cat_mit' as any)}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toggleRow}>
          <TouchableOpacity style={[styles.toggle, type === 'Article/Web' && styles.active]} onPress={() => setType('Article/Web')}>
            <Text style={type === 'Article/Web' && styles.activeText}>
              <Ionicons name="document-text-outline" /> {t('type_art' as any)}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toggle, type === 'Video' && styles.active]} onPress={() => setType('Video')}>
            <Text style={type === 'Video' && styles.activeText}>
              <Ionicons name="logo-youtube" /> {t('type_vid' as any)}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.publishBtn} onPress={handlePublish}>
          <Text style={styles.publishBtnText}>{t('btn_publish' as any)}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.listHeader}>{t('lbl_recent_res' as any)}</Text>
      {loading ? <ActivityIndicator color={Colors.primary} /> : (
        <FlatList
          data={resources}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.resourceCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardCat}>
                  {/* Dynamic Category Translation */}
                  {(item.col === 'EDUCATION_HUB' ? t('cat_edu' as any) : t('cat_mit' as any)).toUpperCase()} 
                  {' • '} 
                  {/* Dynamic Type Translation */}
                  {item.type === 'Video' ? t('type_vid' as any) : t('type_art' as any)}
                </Text>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardUrl} numberOfLines={1}>{item.url}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDelete(item.col, item.id)}>
                <Ionicons name="trash-outline" size={24} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  form: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  label: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 10, fontSize: 16 },
  toggleRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  toggle: { flex: 1, padding: 12, borderWidth: 1, borderColor: Colors.primary, borderRadius: 8, alignItems: 'center' },
  active: { backgroundColor: Colors.primary },
  activeText: { color: '#fff', fontWeight: 'bold' },
  publishBtn: { backgroundColor: Colors.primary, padding: 15, borderRadius: 8, marginTop: 10, alignItems: 'center' },
  publishBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  listHeader: { padding: 20, fontSize: 16, fontWeight: 'bold', color: '#666' },
  resourceCard: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 20, padding: 15, borderRadius: 12, marginBottom: 10, alignItems: 'center', elevation: 2 },
  cardCat: { fontSize: 10, fontWeight: 'bold', color: '#999', marginBottom: 2 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  cardUrl: { fontSize: 12, color: Colors.primary, marginTop: 2 }
});