import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, onSnapshot, query, Timestamp, where } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
// Check your import path for roles (lowercase or uppercase)
import { ROLES } from '../app/constants/Roles'; 
import { db } from '../firebaseConfig';
import { useAuth } from './AuthContext';

type NotificationContextType = {
  pendingUsersCount: number;
  recentPostsCount: number;
  labReviewCount: number;
  pendingVerifyCount: number;
  myFeedbackCount: number;
  markCommunityAsRead: () => void;
  markFeedbackAsRead: () => void;
  markUsersAsRead: () => void; // <--- NEW FUNCTION
};

const NotificationContext = createContext<NotificationContextType>({
  pendingUsersCount: 0,
  recentPostsCount: 0,
  labReviewCount: 0,
  pendingVerifyCount: 0,
  myFeedbackCount: 0,
  markCommunityAsRead: () => {},
  markFeedbackAsRead: () => {},
  markUsersAsRead: () => {}, // <--- NEW DEFAULT
});

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, role } = useAuth();
  
  // Counts
  const [pendingUsersCount, setPendingUsersCount] = useState(0);
  const [recentPostsCount, setRecentPostsCount] = useState(0);
  const [labReviewCount, setLabReviewCount] = useState(0);
  const [pendingVerifyCount, setPendingVerifyCount] = useState(0);
  const [myFeedbackCount, setMyFeedbackCount] = useState(0);

  // Last Read Timestamps
  const [lastReadCommunity, setLastReadCommunity] = useState<Date>(new Date());
  const [lastReadFeedback, setLastReadFeedback] = useState<Date>(new Date());
  const [lastReadUsers, setLastReadUsers] = useState<Date>(new Date()); // <--- NEW STATE

  // 1. Load "Last Read" times from storage on app launch
  useEffect(() => {
    const loadTimestamps = async () => {
      try {
        const commTime = await AsyncStorage.getItem('lastReadCommunity');
        const feedTime = await AsyncStorage.getItem('lastReadFeedback');
        const userTime = await AsyncStorage.getItem('lastReadUsers'); // <--- LOAD NEW
        
        // If no timestamp found, default to 24 hours ago
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        setLastReadCommunity(commTime ? new Date(commTime) : yesterday);
        setLastReadFeedback(feedTime ? new Date(feedTime) : yesterday);
        setLastReadUsers(userTime ? new Date(userTime) : yesterday); // <--- SET NEW
      } catch (e) {
        console.error("Failed to load notification timestamps", e);
      }
    };
    loadTimestamps();
  }, []);

  // 2. Mark as Read Functions
  const markCommunityAsRead = async () => {
    const now = new Date();
    setLastReadCommunity(now);
    setRecentPostsCount(0); 
    await AsyncStorage.setItem('lastReadCommunity', now.toISOString());
  };

  const markFeedbackAsRead = async () => {
    const now = new Date();
    setLastReadFeedback(now);
    setMyFeedbackCount(0); 
    await AsyncStorage.setItem('lastReadFeedback', now.toISOString());
  };

  // <--- NEW FUNCTION
  const markUsersAsRead = async () => {
    const now = new Date();
    setLastReadUsers(now);
    setPendingUsersCount(0); 
    await AsyncStorage.setItem('lastReadUsers', now.toISOString());
  };

  // 3. Real-time Listeners
  useEffect(() => {
    if (!user) return;

    const unsubs: (() => void)[] = [];

    // --- ADMIN: Pending Users (UPDATED LOGIC) ---
    if (role === ROLES.ADMIN) {
      // Still get all pending users, but filter in memory based on time
      const q = query(collection(db, 'USER'), where('approval_status', '==', 'pending'));
      
      unsubs.push(onSnapshot(q, snap => {
        const newPending = snap.docs.filter(doc => {
          const createdAt = doc.data().created_at?.toDate();
          // Only show badge if user was created AFTER last visit
          return createdAt && createdAt > lastReadUsers;
        });
        setPendingUsersCount(newPending.length);
      }));
    }

    // --- ANALYST: Reports needing review (Task based, keep as is) ---
    if (role === ROLES.ANALYST) {
      const qLab = query(collection(db, 'HAB_REPORT'), where('lab_review_status', '!=', 'done'));
      unsubs.push(onSnapshot(qLab, snap => setLabReviewCount(snap.size)));
    }

    // --- VERIFIER: Reports needing verification (Task based, keep as is) ---
    if (role === ROLES.VERIFIER) {
      const qVerify = query(collection(db, 'HAB_REPORT'), where('approval_status', '==', 'pending'));
      unsubs.push(onSnapshot(qVerify, snap => setPendingVerifyCount(snap.size)));
    }

    // --- COMMUNITY: New posts ---
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const qPosts = query(collection(db, 'COMMUNITY_DISCUSSION'), where('created_at', '>', Timestamp.fromDate(lastWeek)));
    
    unsubs.push(onSnapshot(qPosts, snap => {
      const unread = snap.docs.filter(doc => {
        const createdAt = doc.data().created_at?.toDate();
        return createdAt && createdAt > lastReadCommunity;
      });
      setRecentPostsCount(unread.length);
    }));

    // --- FISHERMAN: Feedback ---
    if (role === ROLES.FISHERMAN) {
      const qMySubs = query(
        collection(db, 'HAB_REPORT'), 
        where('uid', '==', user.uid),
        where('approval_status', 'in', ['approved', 'rejected']) 
      );
      
      unsubs.push(onSnapshot(qMySubs, snap => {
        const unread = snap.docs.filter(doc => {
          const updatedTime = doc.data().verified_at?.toDate() || doc.data().report_date?.toDate();
          return updatedTime && updatedTime > lastReadFeedback;
        });
        setMyFeedbackCount(unread.length);
      }));
    }

    return () => unsubs.forEach(unsub => unsub());
  }, [user, role, lastReadCommunity, lastReadFeedback, lastReadUsers]); // Added lastReadUsers dependency

  return (
    <NotificationContext.Provider value={{
      pendingUsersCount,
      recentPostsCount,
      labReviewCount,
      pendingVerifyCount,
      myFeedbackCount,
      markCommunityAsRead,
      markFeedbackAsRead,
      markUsersAsRead // <--- EXPORT NEW FUNCTION
    }}>
      {children}
    </NotificationContext.Provider>
  );
};