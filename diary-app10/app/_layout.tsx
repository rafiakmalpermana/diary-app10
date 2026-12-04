import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Provider } from "react-redux";
import { api, ApiError, type User } from "../src/api";
import { signedIn, signedOut } from "../src/authSlice";
import { clearToken, loadToken } from "../src/session";
import { store, useAppDispatch, useAppSelector } from "../src/store";
import { styles } from "../src/ui";

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigator />
      <StatusBar style="auto" />
    </Provider>
  );
}

function RootNavigator() {
  const dispatch = useAppDispatch();
  const ready = useAppSelector((s) => s.auth.ready);
  const token = useAppSelector((s) => s.auth.token);

  // Pulihkan sesi saat aplikasi dibuka: token tersimpan -> validasi ke /api/auth/me
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await loadToken().catch(() => null);
      if (!saved) {
        if (!cancelled) dispatch(signedOut());
        return;
      }
      try {
        const user = await api<User>("/api/auth/me", "GET", undefined, saved);
        if (!cancelled) dispatch(signedIn({ token: saved, user }));
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) await clearToken();
        if (!cancelled) dispatch(signedOut());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(private)" />
      </Stack.Protected>
    </Stack>
  );
}
