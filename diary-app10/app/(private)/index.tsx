import { useCallback, useEffect } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { signedOut } from "../../src/authSlice";
import { runDiary } from "../../src/diarySlice";
import { clearToken } from "../../src/session";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { styles } from "../../src/ui";

export default function DiaryListScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { items, status, error } = useAppSelector((s) => s.diary);

  const refresh = useCallback(() => {
    dispatch(runDiary({ method: "GET" }));
  }, [dispatch]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = async () => {
    await clearToken();
    dispatch(signedOut());
  };

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <Text style={styles.greeting} numberOfLines={1}>
          Halo, {user?.name ?? "-"}
        </Text>
        <Pressable style={styles.toolbarBtn} onPress={() => router.push("/create")}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.toolbarBtnText}>Tambah</Text>
        </Pressable>
        <Pressable style={[styles.toolbarBtn, styles.toolbarBtnOutline]} onPress={logout}>
          <Ionicons name="log-out-outline" size={18} color="#dc2626" />
          <Text style={[styles.toolbarBtnText, { color: "#dc2626" }]}>Logout</Text>
        </Pressable>
      </View>

      {error ? <Text style={[styles.error, { marginHorizontal: 16 }]}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl refreshing={status === "loading"} onRefresh={refresh} />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          status !== "loading" ? (
            <Text style={styles.empty}>Belum ada diary. Tekan "Tambah" untuk menulis.</Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push({ pathname: "/detail/[id]", params: { id: String(item.id) } })
            }
          >
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMeta}>
              {item.diary_date}
              {item.mood ? ` · ${item.mood}` : ""}
            </Text>
            <Text style={styles.cardBody} numberOfLines={2}>
              {item.body}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}
