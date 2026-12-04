import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { today, type Draft } from "./api";

type PasswordProps = Omit<TextInputProps, "secureTextEntry">;

export function Password(props: PasswordProps) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.passwordWrap}>
      <TextInput
        {...props}
        style={[styles.input, styles.passwordInput, props.style]}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Pressable
        onPress={() => setVisible((v) => !v)}
        style={styles.eye}
        accessibilityRole="button"
        accessibilityLabel={visible ? "Sembunyikan password" : "Tampilkan password"}
        hitSlop={8}
      >
        <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={22} color="#555" />
      </Pressable>
    </View>
  );
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  loading?: boolean;
};

export function Button({ title, onPress, variant = "primary", disabled, loading }: ButtonProps) {
  const bg =
    variant === "danger" ? styles.btnDanger : variant === "secondary" ? styles.btnSecondary : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        bg,
        (disabled || loading) && styles.btnDisabled,
        pressed && styles.btnPressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "secondary" ? "#4f46e5" : "#fff"} />
      ) : (
        <Text style={[styles.btnText, variant === "secondary" && styles.btnTextSecondary]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

type DiaryFormProps = {
  initial?: Draft;
  submitLabel: string;
  submitting: boolean;
  error?: string | null;
  onSubmit: (draft: Draft) => void;
};

export function DiaryForm({ initial, submitLabel, submitting, error, onSubmit }: DiaryFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [diaryDate, setDiaryDate] = useState(initial?.diary_date ?? today());
  const [body, setBody] = useState(initial?.body ?? "");
  const [mood, setMood] = useState(initial?.mood ?? "");
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = () => {
    const draft: Draft = {
      title: title.trim(),
      diary_date: diaryDate.trim(),
      body: body.trim(),
      mood: mood.trim(),
    };
    if (!draft.title) return setLocalError("Judul wajib diisi");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.diary_date))
      return setLocalError("Tanggal harus berformat YYYY-MM-DD");
    if (!draft.body) return setLocalError("Isi diary wajib diisi");
    setLocalError(null);
    onSubmit(draft);
  };

  const shownError = localError ?? error;

  return (
    <View style={styles.form}>
      <Text style={styles.label}>Judul</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        maxLength={150}
        placeholder="Judul diary"
      />

      <Text style={styles.label}>Tanggal (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={diaryDate}
        onChangeText={setDiaryDate}
        maxLength={10}
        placeholder="2026-01-31"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Mood</Text>
      <TextInput
        style={styles.input}
        value={mood}
        onChangeText={setMood}
        maxLength={20}
        placeholder="senang, sedih, biasa..."
      />

      <Text style={styles.label}>Isi</Text>
      <TextInput
        style={[styles.input, styles.textarea]}
        value={body}
        onChangeText={setBody}
        multiline
        textAlignVertical="top"
        placeholder="Tulis ceritamu hari ini..."
      />

      {shownError ? <Text style={styles.error}>{shownError}</Text> : null}

      <Button title={submitLabel} onPress={submit} loading={submitting} />
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f5f5fa",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#f5f5fa",
  },
  container: {
    padding: 20,
    gap: 12,
  },
  authBox: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
    backgroundColor: "#f5f5fa",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1f1f3a",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
    marginBottom: 12,
  },
  form: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d0d0e0",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#fff",
    color: "#111",
  },
  textarea: {
    minHeight: 160,
  },
  passwordWrap: {
    position: "relative",
    justifyContent: "center",
  },
  passwordInput: {
    paddingRight: 48,
  },
  eye: {
    position: "absolute",
    right: 12,
    padding: 4,
  },
  btn: {
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  btnSecondary: {
    backgroundColor: "#eef",
    borderWidth: 1,
    borderColor: "#4f46e5",
  },
  btnDanger: {
    backgroundColor: "#dc2626",
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnPressed: {
    opacity: 0.8,
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  btnTextSecondary: {
    color: "#4f46e5",
  },
  link: {
    color: "#4f46e5",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 12,
  },
  error: {
    color: "#dc2626",
    fontSize: 14,
    marginTop: 4,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  greeting: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#1f1f3a",
  },
  toolbarBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#4f46e5",
  },
  toolbarBtnOutline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#dc2626",
  },
  toolbarBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1f1f3a",
  },
  cardMeta: {
    fontSize: 13,
    color: "#777",
    marginTop: 4,
  },
  cardBody: {
    fontSize: 14,
    color: "#444",
    marginTop: 8,
  },
  empty: {
    textAlign: "center",
    color: "#888",
    marginTop: 48,
    fontSize: 15,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1f1f3a",
  },
  detailBody: {
    fontSize: 16,
    lineHeight: 24,
    color: "#333",
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
});
