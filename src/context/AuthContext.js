import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

const AuthContext = createContext(null);

function authErrorMessage(error) {
  const messages = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/user-not-found": "E-mail ou senha incorretos.",
    "auth/wrong-password": "E-mail ou senha incorretos.",
    "auth/email-already-in-use": "Este e-mail já está cadastrado.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
    "auth/invalid-email": "Informe um e-mail válido.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente novamente.",
    "auth/network-request-failed": "Sem conexão. Verifique sua internet e tente novamente.",
  };
  return messages[error.code] || "Não foi possível concluir. Tente novamente.";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const snapshot = await getDoc(doc(db, "users", nextUser.uid));
          setProfile(snapshot.exists() ? snapshot.data() : null);
        } catch (error) {
          console.error("Falha ao carregar perfil:", error);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setInitializing(false);
    });
  }, []);

  async function register({ name, businessName, email, password }) {
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      await updateFirebaseProfile(credential.user, { displayName: name.trim() });
      const newProfile = {
        name: name.trim(),
        businessName: businessName.trim(),
        email: email.trim(),
        phone: "",
        role: "owner",
        createdAt: new Date(),
      };
      await setDoc(doc(db, "users", credential.user.uid), newProfile);
      setProfile(newProfile);
    } catch (error) {
      throw new Error(authErrorMessage(error));
    }
  }

  async function login(email, password) {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new Error(authErrorMessage(error));
    }
  }

  async function recoverPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      throw new Error(authErrorMessage(error));
    }
  }

  async function updateAccount(fields) {
    if (!user) {
      throw new Error("Sua sessão expirou. Entre novamente.");
    }
    const changes = {
      name: fields.name.trim(),
      businessName: fields.businessName.trim(),
      phone: fields.phone.trim(),
    };
    await updateDoc(doc(db, "users", user.uid), changes);
    await updateFirebaseProfile(user, { displayName: changes.name });
    setProfile((current) => ({ ...current, ...changes }));
  }

  async function logout() {
    await signOut(auth);
  }

  const value = useMemo(
    () => ({
      user,
      profile,
      initializing,
      register,
      login,
      recoverPassword,
      updateAccount,
      logout,
    }),
    [user, profile, initializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return context;
}
