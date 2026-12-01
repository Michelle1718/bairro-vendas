import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { spacing } from "../theme";

function Brand() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.brand}>
      <View style={styles.brandIcon}>
        <Ionicons name="storefront-outline" size={32} color={colors.primaryDark} />
      </View>
      <Text style={styles.brandName}>Bairro Vendas</Text>
      <Text style={styles.brandTagline}>Seu negócio organizado, todo dia.</Text>
    </View>
  );
}

function ThemeToggle() {
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = createStyles(colors);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
      onPress={toggleTheme}
      style={styles.themeToggle}
    >
      <Ionicons name={isDark ? "sunny-outline" : "moon-outline"} size={20} color={colors.primaryDark} />
    </Pressable>
  );
}

export function LoginScreen({ navigation }) {
  const { login, recoverPassword } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resetVisible, setResetVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  async function submit() {
    setError("");
    if (!email.trim() || !password) {
      setError("Preencha seu e-mail e sua senha.");
      return;
    }
    setBusy(true);
    try {
      await login(email, password);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setResetMessage("");
    if (!resetEmail.trim()) {
      setResetMessage("Informe o e-mail da sua conta.");
      return;
    }
    try {
      await recoverPassword(resetEmail);
      setResetMessage("Enviamos um link de recuperação para seu e-mail.");
    } catch (reason) {
      setResetMessage(reason.message);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ThemeToggle />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Brand />
          <Card style={styles.form}>
            <Text style={styles.formTitle}>Que bom ter você por aqui</Text>
            <Text style={styles.formSubtitle}>Entre para acompanhar seu negócio.</Text>
            <Input
              label="E-mail"
              placeholder="voce@exemplo.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Input
              label="Senha"
              placeholder="Sua senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              onSubmitEditing={submit}
            />
            {!!error && <Text style={styles.formError}>{error}</Text>}
            <Button title="Entrar" onPress={submit} loading={busy} />
            <Button
              title="Esqueci minha senha"
              variant="secondary"
              onPress={() => {
                setResetEmail(email);
                setResetMessage("");
                setResetVisible(true);
              }}
              style={styles.secondaryAction}
            />
          </Card>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Ainda não tem conta?</Text>
            <Text style={styles.link} onPress={() => navigation.navigate("Cadastro")}>
              Criar conta grátis
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={resetVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <Text style={styles.formTitle}>Recuperar senha</Text>
            <Text style={styles.formSubtitle}>Vamos enviar um link para o seu e-mail.</Text>
            <Input
              label="E-mail"
              placeholder="voce@exemplo.com"
              value={resetEmail}
              onChangeText={setResetEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            {!!resetMessage && <Text style={styles.resetMessage}>{resetMessage}</Text>}
            <Button title="Enviar link" onPress={reset} />
            <Button
              title="Fechar"
              variant="secondary"
              onPress={() => setResetVisible(false)}
              style={styles.secondaryAction}
            />
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [form, setForm] = useState({
    name: "",
    businessName: "",
    email: "",
    password: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const setField = (field) => (value) => setForm((current) => ({ ...current, [field]: value }));

  async function submit() {
    setError("");
    if (!form.name.trim() || !form.businessName.trim() || !form.email.trim() || !form.password) {
      setError("Preencha todos os campos para continuar.");
      return;
    }
    if (form.password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    setBusy(true);
    try {
      await register(form);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ThemeToggle />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Brand />
          <Card style={styles.form}>
            <Text style={styles.formTitle}>Comece gratuitamente</Text>
            <Text style={styles.formSubtitle}>Organize as vendas do seu negócio.</Text>
            <Input label="Seu nome" placeholder="Como podemos chamar você?" value={form.name} onChangeText={setField("name")} autoComplete="name" />
            <Input label="Nome do negócio" placeholder="Ex.: Mercearia da Ana" value={form.businessName} onChangeText={setField("businessName")} />
            <Input label="E-mail" placeholder="voce@exemplo.com" value={form.email} onChangeText={setField("email")} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
            <Input label="Senha" placeholder="Pelo menos 6 caracteres" value={form.password} onChangeText={setField("password")} secureTextEntry autoComplete="new-password" />
            {!!error && <Text style={styles.formError}>{error}</Text>}
            <Button title="Criar minha conta" onPress={submit} loading={busy} />
          </Card>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Já tem uma conta?</Text>
            <Text style={styles.link} onPress={() => navigation.goBack()}>
              Entrar
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
    paddingTop: spacing.xl,
    maxWidth: 540,
    width: "100%",
    alignSelf: "center",
  },
  themeToggle: {
    position: "absolute",
    zIndex: 1,
    top: 12,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  brand: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  brandIcon: {
    width: 68,
    height: 68,
    borderRadius: 24,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  brandName: {
    color: colors.text,
    fontSize: 27,
    fontWeight: "800",
  },
  brandTagline: {
    color: colors.secondaryText,
    marginTop: 5,
  },
  form: {
    padding: spacing.lg,
  },
  formTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "800",
  },
  formSubtitle: {
    color: colors.secondaryText,
    fontSize: 14,
    marginTop: 5,
    marginBottom: spacing.lg,
  },
  formError: {
    color: colors.danger,
    marginBottom: 14,
    lineHeight: 20,
  },
  resetMessage: {
    color: colors.secondaryText,
    marginBottom: 14,
    lineHeight: 20,
  },
  secondaryAction: {
    marginTop: 10,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    padding: spacing.lg,
  },
  footerText: {
    color: colors.secondaryText,
  },
  link: {
    color: colors.primaryDark,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: "#10181399",
    justifyContent: "center",
  },
  modalCard: {
    padding: spacing.lg,
  },
  });
}
