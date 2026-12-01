import React from "react";
import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { Card } from "./src/components/ui";
import { firebaseReady } from "./src/config/firebase";
import AppNavigation from "./src/navigation";
import { spacing } from "./src/theme";

function Root() {
  const { initializing } = useAuth();
  const { colors, isDark } = useTheme();
  const styles = createStyles(colors);

  if (initializing) {
    return (
      <>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <AppNavigation />
    </>
  );
}

function AppContent() {
  const { colors, ready } = useTheme();
  const styles = createStyles(colors);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!firebaseReady) {
    return (
      <View style={styles.setupScreen}>
        <Card style={styles.setupCard}>
          <View style={styles.setupIcon}>
            <Ionicons name="settings-outline" size={30} color={colors.primaryDark} />
          </View>
          <Text style={styles.setupTitle}>Conecte seu Firebase</Text>
          <Text style={styles.setupText}>
            Confira se o .env está preenchido com as credenciais do Firebase e reinicie o Expo com npx expo start -c.
          </Text>
          <Text style={styles.setupHint}>
            Habilite o login por e-mail/senha e crie o banco Firestore no console do Firebase.
          </Text>
        </Card>
      </View>
    );
  }

  return <AuthProvider><Root /></AuthProvider>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  setupScreen: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  setupCard: {
    alignItems: "center",
    padding: spacing.xl,
  },
  setupIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
    marginBottom: spacing.md,
  },
  setupTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  setupText: {
    color: colors.secondaryText,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  setupHint: {
    color: colors.primaryDark,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.md,
    textAlign: "center",
  },
  });
}
