import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "../config/firebase";

function userCollection(uid, collectionName) {
  return collection(db, "users", uid, collectionName);
}

export function subscribeProducts(uid, callback, onError) {
  const productsQuery = query(
    userCollection(uid, "products"),
    orderBy("name", "asc"),
  );
  return onSnapshot(
    productsQuery,
    (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError,
  );
}

export function saveProduct(uid, product, productId) {
  const productRef = productId
    ? doc(db, "users", uid, "products", productId)
    : doc(userCollection(uid, "products"));
  const values = {
    name: product.name.trim(),
    price: Number(product.price),
    stock: Number(product.stock),
    category: product.category.trim() || "Geral",
    active: true,
    updatedAt: serverTimestamp(),
  };
  return runTransaction(db, async (transaction) => {
    if (productId) {
      transaction.update(productRef, values);
    } else {
      transaction.set(productRef, { ...values, createdAt: serverTimestamp() });
    }
  });
}

export function removeProduct(uid, productId) {
  return runTransaction(db, async (transaction) => {
    transaction.delete(doc(db, "users", uid, "products", productId));
  });
}

export function createSale(uid, items, payment) {
  const saleRef = doc(userCollection(uid, "sales"));
  const productRefs = items.map((item) =>
    doc(db, "users", uid, "products", item.productId),
  );
  return runTransaction(db, async (transaction) => {
    const snapshots = await Promise.all(
      productRefs.map((productRef) => transaction.get(productRef)),
    );

    snapshots.forEach((snapshot, index) => {
      const item = items[index];
      if (!snapshot.exists()) {
        const error = new Error(`O produto "${item.name}" não está mais disponível.`);
        error.code = "product-unavailable";
        throw error;
      }
      const available = Number(snapshot.data().stock || 0);
      if (available < item.qty) {
        const error = new Error(
          `Estoque insuficiente para "${item.name}". Disponível: ${available}.`,
        );
        error.code = "insufficient-stock";
        throw error;
      }
    });

    const saleItems = items.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: Number(item.price),
      qty: Number(item.qty),
      category: item.category || "Geral",
    }));
    const total = saleItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    snapshots.forEach((snapshot, index) => {
      transaction.update(productRefs[index], {
        stock: increment(-items[index].qty),
      });
    });
    transaction.set(saleRef, {
      items: saleItems,
      total,
      payment,
      createdAt: serverTimestamp(),
    });
  });
}

export function subscribeSales(uid, fromDate, callback, onError) {
  const salesQuery = query(
    userCollection(uid, "sales"),
    where("createdAt", ">=", fromDate),
    orderBy("createdAt", "desc"),
  );
  return onSnapshot(
    salesQuery,
    (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError,
  );
}
