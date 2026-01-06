import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, Alert 
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { firestoreHelpers } from '../firebase/firestoreHelpers';
import { useAuth } from '../contexts/AuthContext';
import AppHeader from './components/AppHeader';
import Colors from './constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext'; // <--- 1. Import

export default function PostDetailsScreen() {
  const { id, userName, content, date } = useLocalSearchParams();
  const { user, userProfile } = useAuth();
  
  // 2. Get translation function
  const { t } = useLanguage();

  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchComments = async () => {
    try {
      const data = await firestoreHelpers.getComments(id as string);
      setComments(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComments(); }, [id]);

  const handleSendComment = async () => {
    if (!newComment.trim()) return;
    
    // Check if user is logged in
    if (!user) {
      Alert.alert(
        t('alert_login_req' as any) || "Login Required", 
        t('msg_login_req' as any) || "You must be logged in to comment."
      );
      return;
    }

    setSending(true);
    try {
      // --- FIX IS HERE ---
      // We pass 3 arguments: (PostID, CommentText, UserEmail)
      await firestoreHelpers.addComment(
        id as string, 
        newComment, 
        user.email || (t('lbl_anonymous' as any) || 'Anonymous')
      );
      
      setNewComment('');
      fetchComments(); // Refresh list immediately
    } catch (error) {
      Alert.alert(t('alert_error' as any) || "Error", t('msg_comment_fail' as any) || "Failed to post comment.");
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <AppHeader subtitle={t('thread_title' as any)} showBackButton={true} />
      
      {/* ORIGINAL POST SECTION */}
      <View style={styles.originalPost}>
        <View style={styles.postHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {userName ? (userName as string).charAt(0) : 'U'}
            </Text>
          </View>
          <View>
            <Text style={styles.author}>{userName || (t('lbl_anonymous' as any))}</Text>
            <Text style={styles.date}>{date || (t('date_recently' as any))}</Text>
          </View>
        </View>
        <Text style={styles.postText}>{content}</Text>
      </View>

      <View style={styles.divider} />
      <Text style={styles.sectionTitle}>{t('lbl_comments' as any)} ({comments.length})</Text>

      {/* COMMENTS LIST */}
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={comments}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.commentCard}>
              {/* Display email or 'Anonymous' since that is what we saved */}
              <Text style={styles.commentAuthor}>{item.userEmail || (t('lbl_anonymous' as any))}</Text>
              <Text style={styles.commentText}>{item.text}</Text>
              <Text style={styles.commentDate}>
                {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : ''}
              </Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>{t('msg_no_comments' as any)}</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {/* INPUT AREA */}
      <View style={styles.inputArea}>
        <TextInput 
          style={styles.input} 
          placeholder={t('ph_write_reply' as any)} 
          value={newComment} 
          onChangeText={setNewComment} 
          multiline
        />
        <TouchableOpacity onPress={handleSendComment} disabled={sending}>
          {sending ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <Ionicons name="send" size={24} color={Colors.primary} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  originalPost: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee', backgroundColor: '#f9f9f9' },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  author: { fontWeight: 'bold', fontSize: 16, color: '#333' },
  date: { fontSize: 12, color: '#888' },
  postText: { fontSize: 16, lineHeight: 24, color: '#333' },
  
  divider: { height: 8, backgroundColor: '#f0f0f0' },
  sectionTitle: { padding: 15, fontSize: 14, fontWeight: 'bold', color: '#666' },
  
  commentCard: { padding: 15, marginHorizontal: 15, marginBottom: 10, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#eee' },
  commentAuthor: { fontWeight: 'bold', fontSize: 13, color: '#333', marginBottom: 2 },
  commentText: { fontSize: 14, color: '#555' },
  commentDate: { fontSize: 10, color: '#999', marginTop: 5, textAlign: 'right' },
  
  inputArea: { flexDirection: 'row', padding: 15, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eee', backgroundColor: '#fff' },
  input: { flex: 1, marginRight: 10, backgroundColor: '#f5f5f5', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, maxHeight: 100 },
  empty: { textAlign: 'center', marginTop: 30, color: '#999', fontStyle: 'italic' }
});