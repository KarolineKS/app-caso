import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../config/firebase";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  // signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  // const signInWithGoogle = async () => {
  //   try {
  //     // Verificar se o Google Play Services está disponível
  //     await GoogleSignin.hasPlayServices();

  //     // Fazer login com Google
  //     const userInfo = await GoogleSignin.signIn();

  //     if (!userInfo.data?.idToken) {
  //       throw new Error("Failed to get Google ID token");
  //     }

  //     // Obter credenciais do Google
  //     const googleCredential = GoogleAuthProvider.credential(
  //       userInfo.data.idToken
  //     );

  //     // Fazer login no Firebase com as credenciais do Google
  //     await signInWithCredential(auth, googleCredential);
  //   } catch (error) {
  //     console.error("Google Sign-In Error:", error);
  //     throw error;
  //   }
  // };

  const logout = async () => {
    try {
      // Fazer logout do Google (comentado temporariamente)
      // await GoogleSignin.signOut();
    } catch (error) {
      console.error("Google Sign-Out Error:", error);
    }

    // Fazer logout do Firebase
    await signOut(auth);
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    // signInWithGoogle,
    resetPassword,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
