import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { api, ApiError, type Diary, type Draft } from "../../../src/api";
import { signedOut } from "../../../src/authSlice";
import { runDiary } from "../../../src/diarySlice";
import { clearToken } from "../../../src/session";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { DiaryForm, styles } from "../../../src/ui";

export default function EditDiaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const diaryId = Number(id);
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const fromStore = useAppSelector((s) => s.diary.items.find((d) => d.id === diaryId));

  const [diary, setDiary] = useState<Diary | null>(fromStore ?? null);
  const [loading, setLoading] = useState(!fromStore);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (diary) return;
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

  const submit = async (draft: Draft) => {
    setSubmitting(true);
    setError(null);
    try {
      await dispatch(runDiary({ method: "PUT", id: diaryId, draft })).unwrap();
      router.back();
    } catch (err) {
      setError(typeof err === "string" ? err : "Gagal menyimpan perubahan");
      setSubmitting(false);
    }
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
      <DiaryForm
        initial={{
          title: diary.title,
          diary_date: diary.diary_date,
          body: diary.body,
          mood: diary.mood,
        }}
        submitLabel="Simpan Perubahan"
        submitting={submitting}
        error={error}
        onSubmit={submit}
      />
    </ScrollView>
  );
}
