import React, { useEffect, useState } from "react";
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
import { removeProduct, saveProduct, subscribeProducts } from "../services/db";
import { brl, spacing } from "../theme";

const emptyForm = { name: "", price: "", stock: "", category: "" };

export default function ProductsScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    return subscribeProducts(
      user.uid,
      (items) => {
        setProducts(items.filter((item) => item.active !== false));
        setLoading(false);
      },
      (reason) => {
        console.error("Falha ao carregar produtos:", reason);
        setError("Não foi possível carregar seus produtos. Verifique sua conexão.");
        setLoading(false);
      },
    );
  }, [user.uid]);

  const categories = ["Todos", ...new Set(products.map((item) => item.category || "Geral"))];
  const visibleProducts = products.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = category === "Todos" || (item.category || "Geral") === category;
    return matchesSearch && matchesCategory;
  });

  function openForm(product = null) {
    setEditing(product);
    setForm(product
      ? {
          name: product.name,
          price: String(product.price),
          stock: String(product.stock),
          category: product.category || "",
        }
      : emptyForm);
    setError("");
    setModalVisible(true);
  }

  async function submit() {
    const price = Number(form.price.replace(",", "."));
    const stock = Number(form.stock);
    if (!form.name.trim() || !form.price.trim() || !form.stock.trim()) {
      setError("Informe nome, preço e estoque.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("O preço precisa ser maior que zero.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError("O estoque deve ser um número inteiro igual ou maior que zero.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await saveProduct(user.uid, { ...form, price, stock }, editing?.id);
      setModalVisible(false);
    } catch (reason) {
      console.error("Falha ao salvar produto:", reason);
      setError("Não foi possível salvar. Verifique sua conexão e tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmRemove() {
    if (!deleteTarget) return;
    setSaving(true);
    setError("");
    try {
      await removeProduct(user.uid, deleteTarget.id);
      setDeleteTarget(null);
    } catch (reason) {
      console.error("Falha ao excluir produto:", reason);
      setError("Não foi possível excluir este produto. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ScreenHeader
          title="Produtos"
          subtitle={`${products.length} ${products.length === 1 ? "item cadastrado" : "itens cadastrados"}`}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Adicionar produto"
              onPress={() => openForm()}
              style={styles.addButton}
            >
              <Ionicons name="add" size={26} color={colors.surface} />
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
        {!!error && !modalVisible && <Text style={styles.error}>{error}</Text>}
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : visibleProducts.length ? (
          <View style={styles.list}>
            {visibleProducts.map((product) => (
              <Card key={product.id} style={styles.productCard}>
                <View style={styles.productInfo}>
                  <View style={styles.productIcon}>
                    <Ionicons name="cube-outline" size={22} color={colors.primaryDark} />
                  </View>
                  <View style={styles.productMain}>
                    <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
                    <Text style={styles.productCategory} numberOfLines={1}>{product.category || "Geral"}</Text>
                  </View>
                  <View style={styles.productPriceBlock}>
                    <Text style={styles.productPrice}>{brl(product.price)}</Text>
                    <Text style={[styles.stock, product.stock <= 5 && styles.lowStock]}>
                      {product.stock} em estoque
                    </Text>
                  </View>
                </View>
                <View style={styles.productActions}>
                  <Pressable onPress={() => openForm(product)} style={styles.actionButton}>
                    <Ionicons name="create-outline" size={19} color={colors.primaryDark} />
                    <Text style={styles.actionText}>Editar</Text>
                  </Pressable>
                  <Pressable onPress={() => setDeleteTarget(product)} style={styles.actionButton}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    <Text style={[styles.actionText, styles.deleteText]}>Excluir</Text>
                  </Pressable>
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <Card style={styles.emptyCard}>
            <Empty
              icon={products.length ? "search-outline" : "cube-outline"}
              title={products.length ? "Nenhum resultado" : "Seu catálogo começa aqui"}
              description={
                products.length
                  ? "Tente mudar a busca ou selecionar outra categoria."
                  : "Cadastre seus produtos para agilizar as vendas e controlar o estoque."
              }
              action={!products.length && <Button title="Cadastrar produto" onPress={() => openForm()} />}
            />
          </Card>
        )}
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editing ? "Editar produto" : "Novo produto"}</Text>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={24} color={colors.secondaryText} />
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Input label="Nome do produto" placeholder="Ex.: Pão francês" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} />
              <View style={styles.fieldsRow}>
                <Input label="Preço (R$)" placeholder="0,00" value={form.price} onChangeText={(value) => setForm((current) => ({ ...current, price: value }))} keyboardType="decimal-pad" style={styles.halfField} />
                <Input label="Estoque" placeholder="0" value={form.stock} onChangeText={(value) => setForm((current) => ({ ...current, stock: value }))} keyboardType="number-pad" style={styles.halfField} />
              </View>
              <Input label="Categoria" placeholder="Ex.: Mercearia" value={form.category} onChangeText={(value) => setForm((current) => ({ ...current, category: value }))} />
              {!!error && <Text style={styles.error}>{error}</Text>}
              <Button title={editing ? "Salvar alterações" : "Cadastrar produto"} onPress={submit} loading={saving} />
              <Button title="Cancelar" variant="secondary" onPress={() => setModalVisible(false)} style={styles.cancelButton} />
            </ScrollView>
          </Card>
        </View>
      </Modal>

      <Modal visible={!!deleteTarget} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmCard}>
            <Text style={styles.modalTitle}>Excluir produto?</Text>
            <Text style={styles.confirmText}>
              {deleteTarget?.name} será removido do catálogo. As vendas anteriores serão preservadas.
            </Text>
            <Button title="Excluir produto" variant="danger" onPress={confirmRemove} loading={saving} />
            <Button title="Manter produto" variant="secondary" onPress={() => setDeleteTarget(null)} style={styles.cancelButton} />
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
  content: { padding: spacing.md, paddingTop: spacing.lg, paddingBottom: 36 },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  search: { marginBottom: spacing.sm },
  chips: { gap: 8, paddingBottom: spacing.md },
  list: { gap: 12, marginTop: 4 },
  productCard: { padding: 14 },
  productInfo: { flexDirection: "row", alignItems: "center", gap: 11 },
  productIcon: {
    width: 45, height: 45, borderRadius: 15, backgroundColor: colors.primarySoft,
    alignItems: "center", justifyContent: "center",
  },
  productMain: { flex: 1, gap: 4 },
  productName: { color: colors.text, fontSize: 15, fontWeight: "700" },
  productCategory: { color: colors.secondaryText, fontSize: 12 },
  productPriceBlock: { alignItems: "flex-end", gap: 4 },
  productPrice: { color: colors.primaryDark, fontSize: 15, fontWeight: "800" },
  stock: { color: colors.secondaryText, fontSize: 11 },
  lowStock: { color: colors.warning, fontWeight: "700" },
  productActions: {
    flexDirection: "row", justifyContent: "flex-end", gap: 8,
    borderTopWidth: 1, borderColor: colors.border, marginTop: 13, paddingTop: 10,
  },
  actionButton: { minHeight: 36, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8 },
  actionText: { color: colors.primaryDark, fontSize: 12, fontWeight: "700" },
  deleteText: { color: colors.danger },
  emptyCard: { marginTop: 10 },
  loader: { marginTop: 48 },
  error: { color: colors.danger, lineHeight: 20, marginBottom: 10 },
  modalBackdrop: {
    flex: 1, justifyContent: "center", padding: spacing.md, backgroundColor: "#10181399",
  },
  modalCard: { maxHeight: "92%", padding: spacing.lg },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md,
  },
  modalTitle: { color: colors.text, fontSize: 21, fontWeight: "800", marginBottom: 8 },
  fieldsRow: { flexDirection: "row", gap: 12 },
  halfField: { flex: 1 },
  cancelButton: { marginTop: 10 },
  confirmCard: { padding: spacing.lg },
  confirmText: { color: colors.secondaryText, lineHeight: 21, marginBottom: spacing.lg },
  });
}
