import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
} from "react-native";
import { Link, router } from "expo-router";
import { api, type User } from "../../src/api";
import { Button, Password, styles } from "../../src/ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const n = name.trim();
    const e = email.trim();
    if (!n) return setError("Nama wajib diisi");
    if (!EMAIL_RE.test(e)) return setError("Email tidak valid");
    if (password.length < 8) return setError("Password minimal 8 karakter");
    if (password !== confirm) return setError("Konfirmasi password tidak sama");

    setLoading(true);
    setError(null);
    try {
      await api<User>("/api/auth/register", "POST", { name: n, email: e, password });
      if (Platform.OS === "web") {
        window.alert("Registrasi berhasil, silakan login.");
      } else {
        Alert.alert("Berhasil", "Registrasi berhasil, silakan login.");
      }
      router.replace("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registrasi gagal");
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.authBox} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Buat Akun</Text>

        <Text style={styles.label}>Nama</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Nama lengkap"
          maxLength={100}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="email@contoh.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={254}
        />

        <Text style={styles.label}>Password (min. 8 karakter)</Text>
        <Password value={password} onChangeText={setPassword} placeholder="Password" />

        <Text style={styles.label}>Konfirmasi Password</Text>
        <Password
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Ulangi password"
          onSubmitEditing={submit}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button title="Daftar" onPress={submit} loading={loading} />

        <Link href="/login" replace style={styles.link}>
          Sudah punya akun? Login
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
