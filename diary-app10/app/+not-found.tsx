import { Link, Stack } from "expo-router";
import { Text, View } from "react-native";
import { styles } from "../src/ui";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!", headerShown: true }} />
      <View style={styles.center}>
        <Text style={styles.title}>Halaman tidak ditemukan.</Text>
        <Link href="/" style={styles.link}>
          Kembali ke beranda
        </Link>
      </View>
    </>
  );
}
