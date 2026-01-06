/// app/index.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { firestoreHelpers } from '../firebase';

type HabStatusItem = {
  id?: string;
  status?: string | null;
  note?: string | null;
  dateUpdated?: string | number | null;
  // add more fields if your Firestore document contains them
};

const LOCATIONS = ['Bay Area', 'North Coast', 'South Lagoon', 'Estuary'] as const;
type Location = typeof LOCATIONS[number];

function statusColor(status?: string | null) {
  if (!status) return '#95a5a6';
  const s = String(status).toLowerCase();
  if (s.includes('safe')) return '#2ecc71';
  if (s.includes('danger') || s.includes('red')) return '#e74c3c';
  if (s.includes('warning') || s.includes('orange') || s.includes('caution')) return '#e67e22';
  return '#95a5a6';
}

function formatDate(value?: string | number | null) {
  if (!value) return 'No recent update';
  try {
    const d = typeof value === 'number' ? new Date(value) : new Date(String(value));
    if (Number.isNaN(d.getTime())) return 'No recent update';
    return `Updated ${d.toLocaleString()}`;
  } catch {
    return 'No recent update';
  }
}

export default function Home(): JSX.Element {
  const [selectedLocation, setSelectedLocation] = useState<Location>(LOCATIONS[0]);
  const [statusItems, setStatusItems] = useState<HabStatusItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsub = firestoreHelpers.listenHabStatusByLocation(
      selectedLocation,
      (items: HabStatusItem[]) => {
        setStatusItems(items ?? []);
        setLoading(false);
        setRefreshing(false);
      },
      
    );

    // If your helper returns a promise or doesn't accept a callback for errors,
    // you can wrap it here or adjust accordingly.

    return () => {
      if (unsub && typeof unsub === 'function') unsub();
    };
  }, [selectedLocation]);

  const item = statusItems && statusItems.length ? statusItems[0] : null;
  const color = statusColor(item?.status);

  const onRefresh = () => {
    setRefreshing(true);
    // Re-run listener: toggling selectedLocation briefly forces re-subscribe.
    // Simpler: call the listener helper if it supports a manual refresh method.
    // We'll re-set the same location which causes effect to re-run in some setups.
    setTimeout(() => setRefreshing(false), 800);
  };

  useEffect(() => {
    if (error) {
      // show a non-blocking alert for now
      Alert.alert('Data error', error, [{ text: 'OK', onPress: () => setError(null) }], {
        cancelable: true,
      });
    }
  }, [error]);

  const locationButtons = useMemo(
    () =>
      LOCATIONS.map((loc) => {
        const selected = selectedLocation === loc;
        return (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={loc}
            onPress={() => setSelectedLocation(loc)}
            style={[
              styles.locationBtn,
              selected && { borderColor: '#1d6f50', backgroundColor: '#eef9f1' },
            ]}
            activeOpacity={0.8}
          >
            <Text style={[styles.locationText, selected && { color: '#1d6f50' }]}>{loc}</Text>
          </TouchableOpacity>
        );
      }),
    [selectedLocation]
  );

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Predictide</Text>
        <Text style={styles.subtitle}>A Mobile App for Harmful Algae Bloom Monitoring</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Choose location</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginVertical: 8 }}
          accessibilityRole="toolbar"
        >
          {locationButtons}
        </ScrollView>

        <Text style={[styles.label, { marginTop: 8 }]}>Current status</Text>

        <View style={[styles.statusCard, { borderLeftColor: color }]}>
          {loading ? (
            <View style={styles.centerRow}>
              <ActivityIndicator size="small" />
              <Text style={{ marginLeft: 10 }}>Loading status…</Text>
            </View>
          ) : (
            <>
              <View style={styles.statusRow}>
                <View style={[styles.statusPill, { backgroundColor: color }]} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={styles.statusText}>{item?.status ?? 'No data'}</Text>
                  <Text style={styles.statusMeta}>{formatDate(item?.dateUpdated)}</Text>
                </View>
              </View>

              <Text style={styles.statusDesc}>{item?.note ?? 'No additional information available for this location.'}</Text>
            </>
          )}
        </View>

        {/* optional: list recent items if available */}
        {statusItems && statusItems.length > 1 && (
          <View style={{ marginTop: 12 }}>
            <Text style={[styles.label, { marginBottom: 8 }]}>Recent updates</Text>
            {statusItems.map((s) => (
              <View key={s.id ?? String(s.dateUpdated ?? Math.random())} style={styles.recentItem}>
                <View style={[styles.recentPill, { backgroundColor: statusColor(s.status) }]} />
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text style={{ fontWeight: '600' }}>{s.status ?? 'No status'}</Text>
                  <Text style={{ color: '#666', fontSize: 12 }}>{formatDate(s.dateUpdated)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 18, paddingTop: 36, backgroundColor: '#f6faf6', minHeight: '100%' },
  header: { marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', color: '#1d6f50' },
  subtitle: { color: '#666', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  label: { fontSize: 13, color: '#333', fontWeight: '600' },
  locationBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e6e6e6',
    marginRight: 10,
  },
  locationText: { color: '#333' },
  statusCard: { marginTop: 8, padding: 12, borderRadius: 8, borderLeftWidth: 6, backgroundColor: '#fff' },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusPill: { width: 18, height: 18, borderRadius: 9 },
  statusText: { fontSize: 18, fontWeight: '700' },
  statusMeta: { color: '#666', fontSize: 12, marginTop: 4 },
  statusDesc: { marginTop: 12, color: '#444' },
  centerRow: { flexDirection: 'row', alignItems: 'center' },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomColor: '#efefef',
    borderBottomWidth: 1,
  },
  recentPill: { width: 12, height: 12, borderRadius: 6 },
});