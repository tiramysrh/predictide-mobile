import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import AppHeader from '../components/AppHeader'; // Adjusted path based on your folder structure
import Colors from '../constants/Colors';
import { useNotifications } from '../../contexts/NotificationContext';
import { useLanguage } from '../../contexts/LanguageContext'; 

export default function TabLayout() {
  const { recentPostsCount } = useNotifications();
  const { t } = useLanguage(); 

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: '#A0A0A0',
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: Platform.OS === 'android' ? 70 : 90,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#EEEEEE',
          paddingBottom: Platform.OS === 'android' ? 15 : 30,
          paddingTop: 10,
          elevation: 20,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        header: () => null,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav_home' as any), 
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
          // We pass the translated title to the AppHeader
          header: () => <AppHeader subtitle={t('nav_home' as any)} />,
          headerShown: true,
        }}
      />
      
      <Tabs.Screen
        name="map"
        options={{
          title: t('nav_map' as any), 
          tabBarIcon: ({ color }) => <Ionicons name="map" size={24} color={color} />,
          header: () => <AppHeader subtitle={t('header_map' as any)} />,
          headerShown: true,
        }}
      />

      <Tabs.Screen
        name="education"
        options={{
          title: t('nav_edu' as any), 
          tabBarIcon: ({ color }) => <Ionicons name="book" size={24} color={color} />,
          header: () => <AppHeader subtitle={t('header_edu' as any)} />,
          headerShown: true,
        }}
      />

      <Tabs.Screen
        name="mitigation"
        options={{
          title: t('nav_mit' as any), 
          tabBarIcon: ({ color }) => <Ionicons name="shield-checkmark" size={24} color={color} />,
          header: () => <AppHeader subtitle={t('header_mit' as any)} />,
          headerShown: true,
        }}
      />

      <Tabs.Screen
        name="community"
        options={{
          // Use the specific short label we added to translations
          title: t('nav_community_short' as any), 
          tabBarBadge: recentPostsCount > 0 ? recentPostsCount : undefined,
          tabBarBadgeStyle: { backgroundColor: Colors.danger || 'red', fontSize: 10 },
          tabBarIcon: ({ color }) => <Ionicons name="people" size={24} color={color} />,
          // Use the full title for the Header
          header: () => <AppHeader subtitle={t('menu_community' as any)} />,
          headerShown: true,
        }}
      />
    </Tabs>
  );
}