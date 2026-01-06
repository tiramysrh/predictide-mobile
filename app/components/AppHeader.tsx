import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Platform, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import Colors from '../constants/Colors';

interface AppHeaderProps {
  subtitle: string;
  showBackButton?: boolean;
  backAction?: () => void; // Optional custom back function
}

export default function AppHeader({ subtitle, showBackButton = false, backAction }: AppHeaderProps) {
  const router = useRouter();
  const { role, user } = useAuth();

  const handleBackPress = () => {
    if (backAction) {
      backAction(); // Run custom action if provided
    } else {
      router.back(); // Default behavior
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.leftContainer}>
          {showBackButton ? (
            <TouchableOpacity onPress={handleBackPress} style={styles.iconButton}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
          ) : (
            // This Menu button opens your Side Drawer/Menu
            <TouchableOpacity style={styles.iconButton} onPress={() => router.push('/menu')}>
              <Ionicons name="menu" size={28} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.titleContainer}>
          <Text style={styles.appName}>PREDICTIDE</Text>
          <Text style={styles.pageName}>{subtitle}</Text>
        </View>

        <View style={styles.rightContainer}>
          {/* Profile Icon or Login Link */}
          <TouchableOpacity onPress={() => user ? router.push('/profile') : router.push('/login')}>
            <Ionicons name={user ? "person-circle" : "log-in-outline"} size={30} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: Colors.primary,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: Colors.primary,
  },
  leftContainer: {
    width: 40,
  },
  rightContainer: {
    width: 40,
    alignItems: 'flex-end',
  },
  titleContainer: {
    alignItems: 'center',
  },
  appName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  pageName: {
    color: '#E8F5E9', // Very light green
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  iconButton: {
    padding: 4,
  },
});