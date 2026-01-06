import { Redirect } from 'expo-router';

export default function Index() {
  // Immediately redirect to the main tabs (Homepage)
  return <Redirect href="/(tabs)" />;
}