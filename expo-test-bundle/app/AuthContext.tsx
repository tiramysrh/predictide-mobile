// contexts/AuthContext.tsx

import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native'; // <--- FIX 1: ADDED MISSING RN IMPORTS
import Colors from '../app/constants/Colors'; // <-- TRY THIS PATH
import { ROLES } from '../app/constants/Roles'; // <-- TRY THIS PATH
import { auth, db } from '../firebaseConfig';

// Define the structure of the user profile stored in Firestore
export type UserProfile = {
  fullName: string;
  role: string;
  phone?: string;
};

// Define the structure of the Auth Context (FIX 2: ADDED LOGOUT TO TYPE)
export interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  role: string;
  isInitialLoading: boolean;
  logout: () => Promise<void>; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Define the initial state (before we know anything)
const initialContextState: AuthContextType = {
  user: null,
  userProfile: null,
  role: ROLES.GUEST,
  isInitialLoading: true,
  logout: async () => {}, // Dummy function for initial state
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthContextType>(initialContextState);

  // --- LOGOUT IMPLEMENTATION (FIX 3) ---
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  useEffect(() => {
    let profileUnsubscribe: (() => void) | undefined;

    const authUnsubscribe = onAuthStateChanged(auth, async (user) => {
      if (profileUnsubscribe) profileUnsubscribe();
      
      if (user) {
        setState(prev => ({ ...prev, user }));

        const userDocRef = doc(db, 'users', user.uid);
        
        profileUnsubscribe = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            const profileData = docSnap.data() as UserProfile;
            setState(prev => ({
              ...prev,
              userProfile: profileData,
              role: profileData.role,
              isInitialLoading: false,
            }));
          } else {
            setState(prev => ({
              ...prev,
              userProfile: null,
              role: ROLES.PUBLIC,
              isInitialLoading: false,
            }));
          }
        }, (error) => {
          console.error("Error fetching user profile:", error);
          setState(prev => ({
              ...prev,
              role: ROLES.GUEST,
              isInitialLoading: false,
          }));
        });
        
      } else {
        setState(prev => ({
          ...prev,
          user: null,
          userProfile: null,
          role: ROLES.GUEST,
          isInitialLoading: false,
        }));
      }
    });

    return () => {
      authUnsubscribe();
      if (profileUnsubscribe) profileUnsubscribe();
    };
  }, []);

  // FIX 4: Pass the actual logout function to the context provider
  return (
    <AuthContext.Provider value={{...state, logout: handleLogout}}>
      {!state.isInitialLoading && children}
      {state.isInitialLoading && (
         <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={{marginTop: 10}}>Loading user session...</Text>
         </View>
      )}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};