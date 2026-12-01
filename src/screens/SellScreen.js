import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, Chip, Empty, Input, ScreenHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { createSale, subscribeProducts } from "../services/db";
import { brl, spacing } from "../theme";

const paymentOptions = [
  { key: "dinheiro", label: "Dinheiro", icon: "cash-outline" },
  { key: "pix", label: "Pix", icon: "qr-code-outline" },
  { key: "cartao", label: "Cartão", icon: "card-outline" },
];

export default function SellScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState({});
  const [cartVisible, setCartVisible] = useState(false);
  const [payment, setPayment] = useState("dinheiro");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return subscribeProducts(
      user.uid,
      (items) => {
        setProducts(items.filter((item) => item.active !== false));
        setLoading(false);
      },
      (reason) => {
        console.error("Falha ao carregar produtos para venda:", reason);
        setError("Não foi possível carregar os produtos. Verifique sua conexão.");
        setLoading(false);
      },
    );
  }, [user.uid]);

  const categories = ["Todos", ...new Set(products.map((item) => item.category || "Geral"))];
  const visibleProducts = products.filter((product) => {
    return (
      product.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (category === "Todos" || (product.category || "Geral") === category)
    );
  });
  const cartItems = useMemo(
    () => Object.values(cart).filter((item) => item.qty > 0),
    [cart],
  );
  const cartCount = cartItems.reduce((count, item) => count + item.qty, 0);
  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  function changeQuantity(product, delta) {
    const currentQty = cart[product.id]?.qty || 0;
    const nextQty = currentQty + delta;
    if (delta > 0 && nextQty > Number(product.stock || 0)) {
      setError(`Estoque disponível de ${product.name}: ${product.stock}.`);
      return;
    }
    setError("");
    setCart((current) => {
      const existing = current[product.id];
      const updatedQty = (existing?.qty || 0) + delta;
      if (updatedQty <= 0) {
        const next = { ...current };
        delete next[product.id];
        return next;
      }
      return {
        ...current,
        [product.id]: {
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          category: product.category || "Geral",
          qty: updatedQty,
        },
      };
    });
  }

  async function finishSale() {
    if (!cartItems.length) {
      setError("Adicione pelo menos um produto para finalizar a venda.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await createSale(user.uid, cartItems, payment);
      setCart({});
      setCartVisible(false);
      setSuccess(true);
    } catch (reason) {
      console.error("Falha ao finalizar venda:", reason);
      setError(
        ["insufficient-stock", "product-unavailable"].includes(reason.code)
          ? reason.message
          : "Não foi possível finalizar a venda. Verifique sua conexão e tente novamente.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ScreenHeader
          title="Vender"
          subtitle="Toque nos produtos para adicionar ao carrinho."
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Carrinho com ${cartCount} itens`}
              onPress={() => {
                setSuccess(false);
                setCartVisible(true);
              }}
              style={styles.cartButton}
            >
              <Ionicons name="cart-outline" size={23} color={colors.surface} />
              {cartCount > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cartCount}</Text>
                </View>
              )}
            </Pressable>
          }
        />
        <Input
          placeholder="Buscar produto..."
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          style={styles.search}
        />
        {categories.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {categories.map((item) => (
              <Chip key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
            ))}
          </ScrollView>
        )}
        {!!error && !cartVisible && <Text style={styles.error}>{error}</Text>}
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : products.length === 0 ? (
          <Card>
            <Empty
              icon="cube-outline"
              title="Cadastre seus produtos primeiro"
              description="Depois de montar seu catálogo, você poderá registrar vendas por aqui."
            />
          </Card>
        ) : visibleProducts.length ? (
          <View style={styles.grid}>
            {visibleProducts.map((product) => {
              const quantity = cart[product.id]?.qty || 0;
              const outOfStock = Number(product.stock) <= 0;
              return (
                <Pressable
                  key={product.id}
                  disabled={outOfStock}
                  onPress={() => changeQuantity(product, 1)}
                  style={({ pressed }) => [
                    styles.productCard,
                    pressed && !outOfStock && styles.productPressed,
                    outOfStock && styles.productUnavailable,
                  ]}
                >
                  <View style={styles.productTop}>
                    <View style={styles.productIconBox}>
                      <Ionicons name="pricetag-outline" size={21} color={colors.primaryDark} />
                    </View>
                    {quantity > 0 && (
                      <View style={styles.quantityBadge}>
                        <Text style={styles.quantityBadgeText}>{quantity}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
                  <Text style={styles.productCategory} numberOfLines={1}>{product.category || "Geral"}</Text>
                  <View style={styles.productBottom}>
                    <Text style={styles.productPrice}>{brl(product.price)}</Text>
                    <Text style={[styles.productStock, outOfStock && styles.outOfStock]}>
                      {outOfStock ? "Sem estoque" : `${product.stock} un.`}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Card>
            <Empty icon="search-outline" title="Nenhum produto encontrado" description="Tente outra busca ou categoria." />
          </Card>
        )}
      </ScrollView>

      {!!cartCount && (
        <Pressable onPress={() => setCartVisible(true)} style={styles.floatingCart}>
          <View style={styles.floatingCount}><Text style={styles.floatingCountText}>{cartCount}</Text></View>
          <Text style={styles.floatingText}>Ver carrinho</Text>
          <Text style={styles.floatingTotal}>{brl(total)}</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.surface} />
        </Pressable>
      )}

      <Modal visible={cartVisible} transparent animationType="slide" onRequestClose={() => setCartVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.cartModal}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Seu carrinho</Text>
                <Text style={styles.modalSubtitle}>{cartCount} {cartCount === 1 ? "item" : "itens"}</Text>
              </View>
              <Pressable onPress={() => setCartVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={25} color={colors.secondaryText} />
              </Pressable>
            </View>
            <ScrollView style={styles.cartList} keyboardShouldPersistTaps="handled">
              {!cartItems.length ? (
                <Empty icon="cart-outline" title="Carrinho vazio" description="Adicione produtos para começar uma venda." />
              ) : (
                cartItems.map((item) => {
                  const product = products.find((entry) => entry.id === item.productId) || item;
                  return (
                    <View key={item.productId} style={styles.cartItem}>
                      <View style={styles.cartItemInfo}>
                        <Text style={styles.cartItemName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.cartItemPrice}>{brl(item.price)} cada</Text>
                      </View>
                      <View style={styles.stepper}>
                        <Pressable
                          accessibilityLabel={`Remover uma unidade de ${item.name}`}
                          onPress={() => changeQuantity(product, -1)}
                          style={styles.stepButton}
                        >
                          <Ionicons name="remove" size={18} color={colors.primaryDark} />
                        </Pressable>
                        <Text style={styles.stepValue}>{item.qty}</Text>
                        <Pressable
                          accessibilityLabel={`Adicionar uma unidade de ${item.name}`}
                          onPress={() => changeQuantity(product, 1)}
                          style={styles.stepButton}
                        >
                          <Ionicons name="add" size={18} color={colors.primaryDark} />
                        </Pressable>
                      </View>
                      <Text style={styles.cartLineTotal}>{brl(item.price * item.qty)}</Text>
                    </View>
                  );
                })
              )}
            </ScrollView>
            {!!error && <Text style={styles.error}>{error}</Text>}
            <Text style={styles.paymentTitle}>Forma de pagamento</Text>
            <View style={styles.paymentRow}>
              {paymentOptions.map((option) => (
                <Chip
                  key={option.key}
                  label={option.label}
                  icon={
                    <Ionicons
                      name={option.icon}
                      size={17}
                      color={payment === option.key ? colors.surface : colors.primaryDark}
                    />
                  }
                  selected={payment === option.key}
                  onPress={() => setPayment(option.key)}
                  style={styles.paymentChip}
                />
              ))}
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total da venda</Text>
              <Text style={styles.totalValue}>{brl(total)}</Text>
            </View>
            <Button
              title="Finalizar venda"
              onPress={finishSale}
              loading={saving}
              disabled={!cartItems.length}
              icon={<Ionicons name="checkmark-circle-outline" size={20} color={colors.surface} />}
            />
            <Button title="Continuar vendendo" variant="secondary" onPress={() => setCartVisible(false)} style={styles.cancelButton} />
          </Card>
        </View>
      </Modal>

      <Modal visible={success} transparent animationType="fade" onRequestClose={() => setSuccess(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.successCard}>
            <Ionicons name="checkmark-circle" size={52} color={colors.primaryDark} style={styles.successIcon} />
            <Text style={styles.modalTitle}>Venda concluída!</Text>
            <Text style={styles.modalSubtitle}>O estoque já foi atualizado.</Text>
            <Button title="Nova venda" onPress={() => setSuccess(false)} style={styles.successButton} />
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.md, paddingTop: spacing.lg, paddingBottom: 110 },
  cartButton: {
    width: 48, height: 48, borderRadius: 16, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center",
  },
  cartBadge: {
    position: "absolute", top: -4, right: -4, minWidth: 20, height: 20,
    borderRadius: 10, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center",
    paddingHorizontal: 4,
  },
  cartBadgeText: { color: colors.surface, fontSize: 11, fontWeight: "800" },
  search: { marginBottom: spacing.sm },
  chips: { gap: 8, paddingBottom: spacing.md },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  productCard: {
    width: "48%", minHeight: 180, padding: 14, borderRadius: 22, backgroundColor: colors.surface,
    shadowColor: colors.cardShadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 14, elevation: 2,
  },
  productPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  productUnavailable: { opacity: 0.58 },
  productTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  productIconBox: {
    width: 43, height: 43, borderRadius: 15, backgroundColor: colors.primarySoft,
    alignItems: "center", justifyContent: "center",
  },
  quantityBadge: { minWidth: 25, height: 25, borderRadius: 13, paddingHorizontal: 6, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  quantityBadgeText: { color: colors.surface, fontWeight: "800", fontSize: 12 },
  productName: { color: colors.text, fontSize: 15, fontWeight: "700", minHeight: 38 },
  productCategory: { color: colors.secondaryText, fontSize: 11, marginTop: 3 },
  productBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 },
  productPrice: { color: colors.primaryDark, fontSize: 14, fontWeight: "800" },
  productStock: { color: colors.secondaryText, fontSize: 10 },
  outOfStock: { color: colors.danger, fontWeight: "700" },
  loader: { marginTop: 48 },
  error: { color: colors.danger, marginBottom: 10, lineHeight: 20 },
  floatingCart: {
    position: "absolute", left: spacing.md, right: spacing.md, bottom: 12, minHeight: 58,
    paddingHorizontal: 16, borderRadius: 19, backgroundColor: colors.primaryDark, flexDirection: "row",
    alignItems: "center", gap: 10, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 12, elevation: 8,
  },
  floatingCount: { minWidth: 28, height: 28, borderRadius: 14, backgroundColor: "#FFFFFF30", alignItems: "center", justifyContent: "center", paddingHorizontal: 5 },
  floatingCountText: { color: colors.surface, fontWeight: "800" },
  floatingText: { flex: 1, color: colors.surface, fontWeight: "700" },
  floatingTotal: { color: colors.surface, fontWeight: "800" },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "#10181399" },
  cartModal: { maxHeight: "92%", padding: spacing.lg, paddingBottom: 26, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  modalTitle: { color: colors.text, fontSize: 22, fontWeight: "800" },
  modalSubtitle: { color: colors.secondaryText, fontSize: 13, marginTop: 4 },
  cartList: { maxHeight: 280 },
  cartItem: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 13, borderBottomWidth: 1, borderColor: colors.border },
  cartItemInfo: { flex: 1 },
  cartItemName: { color: colors.text, fontSize: 14, fontWeight: "700" },
  cartItemPrice: { color: colors.secondaryText, fontSize: 11, marginTop: 3 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 7 },
  stepButton: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  stepValue: { width: 20, textAlign: "center", color: colors.text, fontWeight: "700" },
  cartLineTotal: { color: colors.text, fontSize: 12, fontWeight: "700", width: 60, textAlign: "right" },
  paymentTitle: { color: colors.text, fontSize: 14, fontWeight: "700", marginTop: 18, marginBottom: 10 },
  paymentRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  paymentChip: { paddingHorizontal: 12 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 15, borderTopWidth: 1, borderColor: colors.border, marginBottom: 4 },
  totalLabel: { color: colors.secondaryText, fontSize: 14 },
  totalValue: { color: colors.text, fontSize: 22, fontWeight: "800" },
  cancelButton: { marginTop: 9 },
  successCard: { margin: spacing.lg, alignItems: "center", padding: spacing.xl },
  successIcon: { marginBottom: 12 },
  successButton: { width: "100%", marginTop: 20 },
  });
}
