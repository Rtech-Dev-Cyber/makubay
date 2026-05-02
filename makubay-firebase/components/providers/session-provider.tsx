"use client";

// Re-export FirebaseAuthProvider under the same name so app/layout.tsx needs no changes
export { FirebaseAuthProvider as SessionProviderWrapper } from "./firebase-auth-provider";
