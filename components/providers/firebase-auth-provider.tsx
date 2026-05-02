"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase";

export interface AuthUser {
  uid: string;
  mongoId: string;
  email: string;
  name: string;
  image: string | null;
  role: "buyer" | "seller" | "admin";
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  /** Call after Firebase sign-in to sync the session cookie */
  syncSession: (firebaseUser: FirebaseUser) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  syncSession: async () => {},
  signOut: async () => {},
});

export function FirebaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  /** Exchange Firebase ID token for our session cookie + get MongoDB user info */
  const syncSession = useCallback(async (firebaseUser: FirebaseUser) => {
    const idToken = await firebaseUser.getIdToken();
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(firebaseAuth);
    await fetch("/api/auth/session", { method: "DELETE" });
    setUser(null);
  }, []);

  useEffect(() => {
    // On first load, check if there's already a server session
    fetch("/api/auth/session")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    // Keep Firebase auth state in sync (handles token refresh)
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!fbUser) {
        // Firebase signed out — clear session
        await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
        setUser(null);
        setLoading(false);
      }
      // We don't setUser from Firebase directly — we rely on the server session
      // so that role/mongoId are always available.
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, syncSession, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
