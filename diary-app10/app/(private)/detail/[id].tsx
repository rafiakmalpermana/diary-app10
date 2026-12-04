import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Platform, ScrollView, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { api, ApiError, type Diary } from "../../../src/api";
import { signedOut } from "../../../src/authSlice";
import { runDiary } from "../../../src/diarySlice";
import { clearToken } from "../../../src/session";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { Button, styles } from "../../../src/ui";

export default function DiaryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const diaryId = Number(id);
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const fromStore = useAppSelector((s) => s.diary.items.find((d) => d.id === diaryId));

  const [diary, setDiary] = useState<Diary | null>(fromStore ?? null);
  const [loading, setLoading] = useState(!fromStore);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Sinkronkan dengan store (misal setelah diedit)
  useEffect(() => {
    if (fromStore) setDiary(fromStore);
  }, [fromStore]);

  // Ambil dari server bila belum ada di store (mis. deep link)
  useEffect(() => {
    if (fromStore) return;
    let cancelled = false;
    (async () => {
      try {
        const d = await api<Diary>(`/api/diaries/${diaryId}`, "GET", undefined, token);
        if (!cancelled) setDiary(d);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          await clearToken();
          dispatch(signedOut());
          return;
        }
        if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat diary");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diaryId, token]);

  const doDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(runDiary({ method: "DELETE", id: diaryId })).unwrap();
      router.back();
    } catch (err) {
      setError(typeof err === "string" ? err : "Gagal menghapus diary");
      setDeleting(false);
    }
  };

  const confirmDelete = () => {
    const msg = "Yakin ingin menghapus diary ini? Tindakan ini tidak bisa dibatalkan.";
    if (Platform.OS === "web") {
      if (window.confirm(msg)) doDelete();
      return;
    }
    Alert.alert("Hapus Diary", msg, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: doDelete },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  if (!diary) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error ?? "Diary tidak ditemukan"}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.detailTitle}>{diary.title}</Text>
      <Text style={styles.cardMeta}>
        {diary.diary_date}
        {diary.mood ? ` · Mood: ${diary.mood}` : ""}
      </Text>
      <Text style={styles.detailBody}>{diary.body}</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.row}>
        <View style={styles.flex1}>
          <Button
            title="Edit"
            variant="secondary"
            onPress={() =>
              router.push({ pathname: "/edit/[id]", params: { id: String(diary.id) } })
            }
          />
        </View>
        <View style={styles.flex1}>
          <Button title="Hapus" variant="danger" onPress={confirmDelete} loading={deleting} />
        </View>
      </View>
    </ScrollView>
  );
}
