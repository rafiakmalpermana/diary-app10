import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput } from "react-native";
import { Link } from "expo-router";
import { api, type LoginResult } from "../../src/api";
import { signedIn } from "../../src/authSlice";
import { saveToken } from "../../src/session";
import { useAppDispatch } from "../../src/store";
import { Button, Password, styles } from "../../src/ui";

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError("Email dan password wajib diisi");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await api<LoginResult>("/api/auth/login", "POST", {
        email: email.trim(),
        password,
      });
      await saveToken(result.token);
      // Stack.Protected otomatis memindahkan ke grup (private)
      dispatch(signedIn(result));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.authBox} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Diary App</Text>
        <Text style={styles.subtitle}>Masuk untuk melihat diary pribadimu.</Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="email@contoh.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />

        <Text style={styles.label}>Password</Text>
        <Password
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          onSubmitEditing={submit}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button title="Login" onPress={submit} loading={loading} />

        <Link href="/register" style={styles.link}>
          Belum punya akun? Daftar
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
