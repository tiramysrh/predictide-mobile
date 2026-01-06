import React, { useState, useCallback } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps'; 
import { useFocusEffect } from 'expo-router'; 
import { firestoreHelpers } from '../../firebase/firestoreHelpers'; 
import Colors from '../constants/Colors';
import { useLanguage } from '../../contexts/LanguageContext'; // <--- 1. Import

export default function MapScreen() {
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 2. Get translation function
  const { t } = useLanguage();

  // Smart Refresh: Updates map every time you look at it
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadMapData = async () => {
        try {
          const data = await firestoreHelpers.getAllLocations();
          if (isActive) setLocations(data);
        } catch (error) {
          console.log("Map Error:", error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      loadMapData();
      return () => { isActive = false; };
    }, [])
  );

  // Pin Color Logic
  const getMarkerColor = (loc: any) => {
    // Red: Official Confirmed HAB
    if (loc.confirmed_status === 'HAB OCCURRED') return Colors.danger; 
    
    // Orange: AI Prediction OR Lab Warning
    if (loc.predicted_risk === 'High Risk' || loc.status === 'WARNING') return Colors.warning; 
    
    // Green: Safe
    return Colors.safe; 
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 6.0367, // Sabah
          longitude: 116.1186,
          latitudeDelta: 0.8,
          longitudeDelta: 0.8,
        }}
      >
        {locations.map((loc) => {
          // Translate Status for the Description
          const verdictLabel = loc.confirmed_status === 'HAB OCCURRED' ? 'HAB OCCURRED' : 
                               loc.confirmed_status === 'SAFE' ? 'SAFE' : 
                               t('status_pending_ver' as any); // "PENDING VERIFICATION"

          return (
            <Marker
              key={loc.id}
              coordinate={{
                latitude: loc.location_coords?.latitude || loc.geoPoint?.latitude || 0,
                longitude: loc.location_coords?.longitude || loc.geoPoint?.longitude || 0,
              }}
              pinColor={getMarkerColor(loc)}
              
              // --- TRANSLATED NATIVE PROPS ---
              title={loc.name || t('unknown' as any)}
              description={
                // Example: "Verdict: SAFE | AI Risk: Low Risk"
                `${t('lbl_official_verdict' as any)}: ${verdictLabel} | ${t('lbl_ml_risk' as any)}: ${loc.predicted_risk || 'N/A'}`
              }
            />
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});