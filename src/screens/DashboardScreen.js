import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { BarChart, Donut, Kpi, RankBars } from "../components/Charts";
import { Card, Chip, Empty, ScreenHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { subscribeSales } from "../services/db";
import { brl, spacing } from "../theme";

const PAYMENT_LABELS = {
  dinheiro: "Dinheiro",
  pix: "Pix",
  cartao: "Cartão",
};

function asDate(value) {
  if (value?.toDate) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

export default function DashboardScreen({ navigation }) {
  const { user, profile } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [period, setPeriod] = useState(7);
  const [sales, setSales] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - (period - 1));
    fromDate.setHours(0, 0, 0, 0);
    setError("");
    return subscribeSales(
      user.uid,
      fromDate,
      setSales,
      (reason) => {
        console.error("Falha ao carregar vendas:", reason);
        setError("Não foi possível carregar os dados. Verifique sua conexão.");
      },
    );
  }, [user.uid, period]);

  const summary = useMemo(() => {
    const today = new Date();
    const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const daily = new Map();
    const payments = { dinheiro: 0, pix: 0, cartao: 0 };
    const ranking = new Map();
    let revenue = 0;
    let todaySales = 0;

    for (let offset = period - 1; offset >= 0; offset -= 1) {
      const day = new Date();
      day.setDate(day.getDate() - offset);
      day.setHours(0, 0, 0, 0);
      daily.set(day.toDateString(), {
        label: period === 7
          ? day.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")
          : `${day.getDate()}`,
        value: 0,
      });
    }

    sales.forEach((sale) => {
      const saleDate = asDate(sale.createdAt);
      if (!saleDate) return;
      const total = Number(sale.total || 0);
      revenue += total;
      if (saleDate >= startToday) todaySales += 1;
      const dailySale = daily.get(
        new Date(saleDate.getFullYear(), saleDate.getMonth(), saleDate.getDate()).toDateString(),
      );
      if (dailySale) dailySale.value += total;
      if (payments[sale.payment] !== undefined) payments[sale.payment] += 1;
      (sale.items || []).forEach((item) => {
        ranking.set(item.name, (ranking.get(item.name) || 0) + Number(item.qty || 0));
      });
    });

    return {
      revenue,
      todaySales,
      ticket: sales.length ? revenue / sales.length : 0,
      daily: Array.from(daily.values()),
      payments: Object.entries(payments).map(([key, value]) => ({
        label: PAYMENT_LABELS[key],
        value,
      })),
      ranking: Array.from(ranking, ([name, quantity]) => ({ name, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5),
    };
  }, [sales, period]);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ScreenHeader
          title="Painel"
          subtitle={`Olá, ${profile?.name?.split(" ")[0] || "empreendedor(a)"}`}
        />
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>SEU NEGÓCIO EM FOCO</Text>
            </View>
            <Text style={styles.heroTitle}>Cada venda é um passo à frente.</Text>
            <Text style={styles.heroSubtitle}>Acompanhe seus resultados e cuide do seu negócio.</Text>
          </View>
          <StoreIllustration colors={colors} />
        </View>
      <View style={styles.periodRow}>
        <Text style={styles.sectionCaption}>Resumo dos últimos</Text>
        <View style={styles.periodOptions}>
          {[7, 30].map((days) => (
            <Chip
              key={days}
              label={`${days} dias`}
              selected={period === days}
              onPress={() => setPeriod(days)}
            />
          ))}
        </View>
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.kpiGrid}>
        <Kpi label="Faturamento" value={brl(summary.revenue)} icon="wallet-outline" />
        <Kpi label="Vendas de hoje" value={String(summary.todaySales)} icon="receipt-outline" accent={colors.warning} />
        <Kpi label="Vendas no período" value={String(sales.length)} icon="stats-chart-outline" accent={colors.primaryDark} />
        <Kpi label="Ticket médio" value={brl(summary.ticket)} icon="speedometer-outline" accent={colors.warning} />
      </View>

      {!sales.length && !error ? (
        <Card style={styles.emptyCard}>
          <Empty
            icon="bar-chart-outline"
            title="Seu painel está pronto"
            description="Quando você registrar a primeira venda, os resultados vão aparecer aqui."
            action={
              <Text style={styles.emptyLink} onPress={() => navigation.navigate("Vender")}>
                Fazer primeira venda
              </Text>
            }
          />
        </Card>
      ) : (
        <>
          <Card style={styles.chartCard}>
            <Text style={styles.cardTitle}>Vendas por dia</Text>
            <Text style={styles.cardSubtitle}>Faturamento no período selecionado</Text>
            <BarChart data={summary.daily} />
          </Card>
          <Card style={styles.chartCard}>
            <Text style={styles.cardTitle}>Formas de pagamento</Text>
            <Text style={styles.cardSubtitle}>Como seus clientes estão pagando</Text>
            <Donut data={summary.payments} />
          </Card>
          <Card style={styles.chartCard}>
            <Text style={styles.cardTitle}>Mais vendidos</Text>
            <Text style={styles.cardSubtitle}>Produtos com maior saída</Text>
            <RankBars data={summary.ranking} />
          </Card>
        </>
      )}
      <View style={styles.quickActions}>
        <Text style={styles.sectionHeading}>Acesso rápido</Text>
        <View style={styles.quickButtons}>
          <Chip
            icon={<Ionicons name="add-circle-outline" size={18} color={colors.primaryDark} />}
            label="Nova venda"
            onPress={() => navigation.navigate("Vender")}
          />
          <Chip
            icon={<Ionicons name="cube-outline" size={17} color={colors.primaryDark} />}
            label="Produto"
            onPress={() => navigation.navigate("Produtos")}
          />
        </View>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StoreIllustration({ colors }) {
  return (
    <Svg width={112} height={108} viewBox="0 0 112 108" accessibilityLabel="Ilustração de uma loja">
      <Circle cx="79" cy="33" r="31" fill={colors.heroDecoration} />
      <Rect x="18" y="46" width="70" height="50" rx="8" fill="#FFFDF8" />
      <Path d="M13 47 23 27h60l10 20H13Z" fill={colors.primary} />
      <Path d="M13 47h80c0 8-7 12-14 8-6 4-13 4-20 0-7 4-14 4-20 0-7 4-13 0-13-8Z" fill={colors.primaryDark} />
      <Rect x="26" y="57" width="24" height="20" rx="3" fill="#DBEAFE" />
      <Rect x="57" y="57" width="20" height="39" rx="4" fill={colors.primaryDark} />
      <Circle cx="89" cy="78" r="17" fill={colors.heroBackground} stroke={colors.primary} strokeWidth="3" />
      <Path d="M86 71h5a4 4 0 0 1 0 8h-5a4 4 0 0 0 0 8h6m-3-19v21" fill="none" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: { flex: 1 },
  content: {
    padding: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: 32,
    gap: spacing.md,
  },
  hero: {
    minHeight: 160,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderRadius: 26,
    backgroundColor: colors.heroBackground,
  },
  heroCopy: {
    flex: 1,
    gap: 8,
  },
  heroBadge: {
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: colors.heroDecoration,
  },
  heroBadgeText: {
    color: "#FFF4CC",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  heroTitle: {
    maxWidth: 210,
    color: "#FFFFFF",
    fontSize: 19,
    lineHeight: 24,
    fontWeight: "800",
  },
  heroSubtitle: {
    maxWidth: 205,
    color: "#F4E9D1",
    fontSize: 11,
    lineHeight: 16,
  },
  periodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  sectionCaption: {
    color: colors.secondaryText,
    fontSize: 13,
    fontWeight: "600",
  },
  periodOptions: {
    flexDirection: "row",
    gap: 8,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  chartCard: {
    paddingVertical: 20,
    paddingHorizontal: 18,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  cardSubtitle: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  emptyCard: {
    marginTop: 4,
  },
  emptyLink: {
    color: colors.primaryDark,
    fontWeight: "700",
    padding: 8,
  },
  error: {
    color: colors.danger,
    lineHeight: 20,
  },
  quickActions: {
    gap: 12,
  },
  sectionHeading: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  quickButtons: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  });
}
