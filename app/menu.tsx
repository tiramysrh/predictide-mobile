import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import SideMenu from './components/SideMenu';

export default function MenuScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* The Actual Menu Content */}
      <View style={styles.menuArea}>
        <SideMenu />
      </View>

      {/* Transparent side area to close menu if clicked */}
      <TouchableOpacity style={styles.transparentArea} onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.5)', // Dimmed background
  },
  menuArea: {
    width: '80%', // Menu takes up 80% of screen
    backgroundColor: '#fff',
    height: '100%',
  },
  transparentArea: {
    width: '20%',
    height: '100%',
  },
});