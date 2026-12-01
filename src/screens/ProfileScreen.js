import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, Input, ScreenHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { spacing } from "../theme";

export default function ProfileScreen() {
  const { user, profile, updateAccount, logout } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = createStyles(colors);
  const [form, setForm] = useState({
    name: profile?.name || "",
    businessName: profile?.businessName || "",
    phone: profile?.phone || "",
  });
  const [editing, setEditing] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function openEditor() {
    setForm({
      name: profile?.name || "",
      businessName: profile?.businessName || "",
      phone: profile?.phone || "",
    });
    setMessage("");
    setEditing(true);
  }

  async function save() {
    if (!form.name.trim() || !form.businessName.trim()) {
      setMessage("Informe seu nome e o nome do negócio.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await updateAccount(form);
      setEditing(false);
    } catch (error) {
      console.error("Falha ao atualizar perfil:", error);
      setMessage(error.message || "Não foi possível salvar seu perfil.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmLogout() {
    setBusy(true);
    try {
      await logout();
      setLogoutVisible(false);
    } catch (error) {
      console.error("Falha ao sair:", error);
      setMessage("Não foi possível encerrar a sessão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  const initial = (profile?.name || user?.email || "U").trim().charAt(0).toUpperCase();

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <ScreenHeader title="Perfil" subtitle="Seus dados e preferências." />
      {!!message && !editing && <Text style={styles.error}>{message}</Text>}
      <Card style={styles.profileCard}>
        <View style={styles.profileTop}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{initial}</Text></View>
          <View style={styles.identity}>
            <Text style={styles.name} numberOfLines={1}>{profile?.name || "Seu perfil"}</Text>
            <Text style={styles.email} numberOfLines={1}>{profile?.email || user?.email}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Editar perfil" onPress={openEditor} style={styles.editIcon}>
            <Ionicons name="create-outline" size={21} color={colors.primaryDark} />
          </Pressable>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Informações do negócio</Text>
      <Card style={styles.detailsCard}>
        <ProfileDetail colors={colors} icon="storefront-outline" label="Negócio" value={profile?.businessName || "Não informado"} />
        <View style={styles.separator} />
        <ProfileDetail colors={colors} icon="call-outline" label="Telefone" value={profile?.phone || "Não informado"} />
        <View style={styles.separator} />
        <ProfileDetail colors={colors} icon="mail-outline" label="E-mail" value={profile?.email || user?.email || "Não informado"} />
      </Card>

      <Text style={styles.sectionTitle}>Aparência</Text>
      <Card style={styles.themeCard}>
        <View style={styles.themeRow}>
          <View style={styles.themeIcon}>
            <Ionicons name={isDark ? "moon" : "sunny"} size={20} color={colors.primaryDark} />
          </View>
          <View style={styles.themeCopy}>
            <Text style={styles.themeTitle}>Modo escuro</Text>
            <Text style={styles.themeDescription}>
              {isDark ? "Confortável para ambientes escuros" : "Ative uma aparência mais suave à noite"}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Ativar modo escuro"
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isDark ? colors.primaryDark : colors.surface}
          />
        </View>
      </Card>

      <View style={styles.tip}>
        <Ionicons name="leaf-outline" size={26} color={colors.primaryDark} />
        <View style={styles.tipTextWrap}>
          <Text style={styles.tipTitle}>Pequenos passos, grandes negócios</Text>
          <Text style={styles.tipText}>Mantenha seus produtos e vendas sempre atualizados.</Text>
        </View>
      </View>
      <Button
        title="Sair da conta"
        variant="danger"
        onPress={() => {
          setMessage("");
          setLogoutVisible(true);
        }}
        icon={<Ionicons name="log-out-outline" size={19} color={colors.danger} />}
        style={styles.logoutButton}
      />

      <Modal visible={editing} transparent animationType="slide" onRequestClose={() => setEditing(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Editar perfil</Text>
              <Pressable onPress={() => setEditing(false)} hitSlop={12}>
                <Ionicons name="close" size={24} color={colors.secondaryText} />
              </Pressable>
            </View>
            <Input label="Seu nome" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} autoComplete="name" />
            <Input label="Nome do negócio" value={form.businessName} onChangeText={(value) => setForm((current) => ({ ...current, businessName: value }))} />
            <Input label="Telefone" placeholder="(00) 00000-0000" value={form.phone} onChangeText={(value) => setForm((current) => ({ ...current, phone: value }))} keyboardType="phone-pad" />
            {!!message && <Text style={styles.error}>{message}</Text>}
            <Button title="Salvar alterações" onPress={save} loading={busy} />
            <Button title="Cancelar" variant="secondary" onPress={() => setEditing(false)} style={styles.cancelButton} />
          </Card>
        </View>
      </Modal>

      <Modal visible={logoutVisible} transparent animationType="fade" onRequestClose={() => setLogoutVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmCard}>
            <Text style={styles.modalTitle}>Deseja sair?</Text>
            <Text style={styles.confirmText}>Você poderá entrar novamente com seu e-mail e senha.</Text>
            <Button title="Sair da conta" variant="danger" onPress={confirmLogout} loading={busy} />
            <Button title="Continuar conectado" variant="secondary" onPress={() => setLogoutVisible(false)} style={styles.cancelButton} />
          </Card>
        </View>
      </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfileDetail({ icon, label, value, colors }) {
  const styles = createStyles(colors);
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}><Ionicons name={icon} size={19} color={colors.primaryDark} /></View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.md, paddingTop: spacing.lg, paddingBottom: 36 },
  profileCard: { padding: 17 },
  profileTop: { flexDirection: "row", alignItems: "center", gap: 13 },
  avatar: {
    width: 58, height: 58, borderRadius: 20, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center",
  },
  avatarText: { color: colors.surface, fontSize: 24, fontWeight: "800" },
  identity: { flex: 1, gap: 5 },
  name: { color: colors.text, fontSize: 17, fontWeight: "800" },
  email: { color: colors.secondaryText, fontSize: 12 },
  editIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: "800", marginTop: 25, marginBottom: 12 },
  detailsCard: { paddingHorizontal: 16, paddingVertical: 4 },
  detailRow: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: 12 },
  detailIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  detailContent: { flex: 1, gap: 4 },
  detailLabel: { color: colors.secondaryText, fontSize: 11 },
  detailValue: { color: colors.text, fontSize: 14, fontWeight: "600" },
  separator: { height: 1, backgroundColor: colors.border, marginLeft: 51 },
  themeCard: { paddingVertical: 10, paddingHorizontal: 14 },
  themeRow: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: 12 },
  themeIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  themeCopy: { flex: 1, gap: 4 },
  themeTitle: { color: colors.text, fontSize: 14, fontWeight: "700" },
  themeDescription: { color: colors.secondaryText, fontSize: 11 },
  tip: { flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: colors.primarySoft, borderRadius: 20, padding: 16, marginTop: 22 },
  tipTextWrap: { flex: 1, gap: 4 },
  tipTitle: { color: colors.primaryDark, fontSize: 13, fontWeight: "800" },
  tipText: { color: colors.secondaryText, fontSize: 12, lineHeight: 18 },
  logoutButton: { marginTop: 24, backgroundColor: colors.dangerSoft },
  error: { color: colors.danger, lineHeight: 20, marginBottom: 12 },
  modalBackdrop: { flex: 1, justifyContent: "center", padding: spacing.md, backgroundColor: "#10181399" },
  modalCard: { maxHeight: "92%", padding: spacing.lg },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md },
  modalTitle: { color: colors.text, fontSize: 21, fontWeight: "800", marginBottom: 8 },
  cancelButton: { marginTop: 10 },
  confirmCard: { padding: spacing.lg },
  confirmText: { color: colors.secondaryText, lineHeight: 21, marginBottom: spacing.lg },
  });
}
