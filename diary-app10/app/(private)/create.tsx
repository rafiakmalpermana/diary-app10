import { useState } from "react";
import { ScrollView } from "react-native";
import { router } from "expo-router";
import type { Draft } from "../../src/api";
import { runDiary } from "../../src/diarySlice";
import { useAppDispatch } from "../../src/store";
import { DiaryForm, styles } from "../../src/ui";

export default function CreateDiaryScreen() {
  const dispatch = useAppDispatch();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (draft: Draft) => {
    setSubmitting(true);
    setError(null);
    try {
      await dispatch(runDiary({ method: "POST", draft })).unwrap();
      router.back();
    } catch (err) {
      setError(typeof err === "string" ? err : "Gagal menyimpan diary");
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <DiaryForm submitLabel="Simpan" submitting={submitting} error={error} onSubmit={submit} />
    </ScrollView>
  );
}
