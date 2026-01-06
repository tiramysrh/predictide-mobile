import ThemedText from "../components/themed-text";
import { Link } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

export default function AppModal() {
  return (
    <View style={styles.container}>
      {/* Use asChild to wrap a Pressable so we don't pass unknown props to Link */}
      <Link href="/" asChild>
        <Pressable style={styles.link}>
          <ThemedText type="title">This is a modal</ThemedText>
        </Pressable>
      </Link>

      <Link href="/" asChild>
        <Pressable style={styles.link}>
          <ThemedText type="link">Go to home screen</ThemedText>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: "center", alignItems: "center" },
  link: { marginTop: 12, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 }
});