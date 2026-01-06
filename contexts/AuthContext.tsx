// contexts/AuthContext.tsx

import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Colors from '../app/constants/Colors'; 
import { ROLES } from '../app/constants/Roles'; 
import { auth, db } from '../firebaseConfig';

export type UserProfile = {
  full_name: string;      
  role_applied: string;  
  assigned_role: string;  
  approval_status: string; 
  phone?: string;
};

export interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  role: string;
  isInitialLoading: boolean;
  logout: () => Promise<void>; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const initialContextState: AuthContextType = {
  user: null,
  userProfile: null,
  role: ROLES.GUEST,
  isInitialLoading: true,
  logout: async () => {},
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthContextType>(initialContextState);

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

       
        const userDocRef = doc(db, 'USER', user.uid);
        
        profileUnsubscribe = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            const profileData = docSnap.data() as UserProfile;
            
            // FIX 2: Only grant the role if they are APPROVED
            // Otherwise, keep them as a GUEST/PUBLIC
            const isApproved = profileData.approval_status === 'approved';
            
            setState(prev => ({
              ...prev,
              userProfile: profileData,
              role: isApproved ? profileData.assigned_role : ROLES.PUBLIC,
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
          setState(prev => ({ ...prev, isInitialLoading: false }));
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

  return (
    <AuthContext.Provider value={{...state, logout: handleLogout}}>
      {!state.isInitialLoading && children}
      {state.isInitialLoading && (
         <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={{marginTop: 10}}>Loading Predictide session...</Text>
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