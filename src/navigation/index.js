import React from "react";
import { Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { LoginScreen, RegisterScreen } from "../screens/AuthScreens";
import DashboardScreen from "../screens/DashboardScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ProductsScreen from "../screens/ProductsScreen";
import SellScreen from "../screens/SellScreen";
import { useTheme } from "../context/ThemeContext";

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const tabIcons = {
  Painel: ["grid-outline", "grid"],
  Vender: ["cart-outline", "cart"],
  Produtos: ["cube-outline", "cube"],
  Perfil: ["person-outline", "person"],
};

function MainTabs() {
  const { colors } = useTheme();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={tabIcons[route.name][focused ? 1 : 0]} size={size} color={color} />
        ),
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700", marginBottom: 3 },
        tabBarStyle: {
          height: Platform.OS === "ios" ? 86 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 22 : 8,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        },
      })}
    >
      <Tabs.Screen name="Painel" component={DashboardScreen} />
      <Tabs.Screen name="Vender" component={SellScreen} />
      <Tabs.Screen name="Produtos" component={ProductsScreen} />
      <Tabs.Screen name="Perfil" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function AppNavigation() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primaryDark,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.warning,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="App" component={MainTabs} />
        ) : (
          <>
            <Stack.Screen name="Entrar" component={LoginScreen} />
            <Stack.Screen name="Cadastro" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
