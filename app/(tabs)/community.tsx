import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, ActivityIndicator, Alert, Keyboard 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { firestoreHelpers } from '../../firebase/firestoreHelpers';
import Colors from '../constants/Colors';
import { useLanguage } from '../../contexts/LanguageContext'; // <--- 1. Import

export default function CommunityScreen() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const { markCommunityAsRead } = useNotifications(); 
  const { t } = useLanguage(); // <--- 2. Get translation tool

  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      markCommunityAsRead();
    }, [])
  );

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const data = await firestoreHelpers.getCommunityPosts();
      setPosts(data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!newPost.trim()) return;
    setSubmitting(true);
    try {
      await firestoreHelpers.addCommunityPost({
        content: newPost,
        userId: user?.uid || '',
        userName: userProfile?.full_name || t('unknown'),
        role: userProfile?.assigned_role || 'Public'
      });
      setNewPost('');
      Keyboard.dismiss();
      fetchPosts();
    } catch (error) {
      Alert.alert(t('alert_error'), "Could not submit your post.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = async (postId: string, likedBy: string[]) => {
    const userId = user?.uid || '';
    if (!userId) return; 
    
    const isAlreadyLiked = likedBy?.includes(userId);
    try {
      await firestoreHelpers.toggleLike(postId, userId, !!isAlreadyLiked);
      fetchPosts(); 
    } catch (error) {
      console.error("Like toggle failed:", error);
    }
  };

  const renderPost = ({ item }: { item: any }) => {
    const isLiked = item.likedBy && Array.isArray(item.likedBy) && item.likedBy.includes(user?.uid);
    
    return (
      <View style={styles.postCard}>
        <View style={styles.postHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.userName ? item.userName.charAt(0) : 'U'}</Text>
          </View>
          <View>
            <Text style={styles.authorName}>{item.userName || t('unknown')}</Text>
            <Text style={styles.postMetadata}>
              {item.role || 'Member'} • {item.created_at?.toDate ? item.created_at.toDate().toLocaleDateString() : t('community_just_now')}
            </Text>
          </View>
        </View>
        
        <Text style={styles.postText}>{item.content}</Text>
        
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => handleToggleLike(item.id, item.likedBy || [])}
          >
            <Ionicons 
              name={isLiked ? "heart" : "heart-outline"} 
              size={22} 
              color={isLiked ? "#E0245E" : "#666"} 
            />
            <Text style={[styles.actionText, isLiked && { color: "#E0245E" }]}>
              {item.likesCount || 0}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => router.push({
              pathname: "/post-details",
              params: { 
                id: item.id, 
                userName: item.userName, 
                content: item.content,
                date: item.created_at?.toDate ? item.created_at.toDate().toLocaleDateString() : t('community_just_now')
              }
            })} 
          >
            <Ionicons name="chatbubble-outline" size={20} color="#666" />
            <Text style={styles.actionText}>{item.commentCount || 0}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputSection}>
        <TextInput
          style={styles.input}
          placeholder={t('community_placeholder')} // Translated placeholder
          value={newPost}
          onChangeText={setNewPost}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handlePost} disabled={submitting}>
          {submitting ? <ActivityIndicator color="#fff" /> : <Ionicons name="send" size={20} color="#fff" />}
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={item => item.id}
          renderItem={renderPost}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={{textAlign: 'center', marginTop: 20, color: '#999'}}>
              {t('community_no_posts')}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  inputSection: { flexDirection: 'row', padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#f1f3f4', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, maxHeight: 100, fontSize: 14 },
  sendBtn: { marginLeft: 12, backgroundColor: Colors.primary, width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  listContent: { padding: 15, paddingBottom: 100 },
  postCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  authorName: { fontWeight: 'bold', fontSize: 15, color: '#202124' },
  postMetadata: { fontSize: 11, color: '#70757a', marginTop: 1 },
  postText: { fontSize: 15, lineHeight: 22, color: '#3c4043', marginBottom: 15 },
  actionRow: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: '#f1f3f4', paddingTop: 12 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 32 },
  actionText: { marginLeft: 6, fontSize: 13, color: '#5f6368', fontWeight: '500' }
});