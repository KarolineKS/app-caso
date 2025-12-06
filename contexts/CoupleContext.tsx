import {
    collection,
    doc,
    getDocs,
    onSnapshot,
    query,
    setDoc,
    Timestamp,
    updateDoc,
    where
} from "firebase/firestore";
import React, { createContext, useContext, useEffect, useState } from "react";
import { db } from "../config/firebase";
import { Couple, User } from "../types";
import { useAuth } from "./AuthContext";

interface CoupleContextType {
  couple: Couple | null;
  userProfile: User | null;
  partner: User | null;
  loading: boolean;
  createCouple: (coupleName: string, userName: string) => Promise<string>;
  joinCouple: (inviteCode: string, userName: string) => Promise<void>;
  updateUserName: (name: string) => Promise<void>;
}

const CoupleContext = createContext<CoupleContextType>({} as CoupleContextType);

export const useCouple = () => {
  const context = useContext(CoupleContext);
  if (!context) {
    throw new Error("useCouple must be used within a CoupleProvider");
  }
  return context;
};

export const CoupleProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [couple, setCouple] = useState<Couple | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [partner, setPartner] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Gerar código de convite único
  const generateInviteCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  // Carregar perfil do usuário em tempo real
  useEffect(() => {
    if (!user) {
      setUserProfile(null);
      setCouple(null);
      setPartner(null);
      setLoading(false);
      return;
    }

    // Listener em tempo real para o perfil do usuário
    const userDocRef = doc(db, "users", user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, async (userDoc) => {
      try {
        if (userDoc.exists()) {
          const userData = { id: userDoc.id, ...userDoc.data() } as User;
          setUserProfile(userData);
        } else {
          // Criar perfil inicial
          const newUser: User = {
            id: user.uid,
            email: user.email!,
            name: user.email!.split("@")[0],
            createdAt: Timestamp.now(),
            points: 0,
          };
          await setDoc(userDocRef, newUser);
          setUserProfile(newUser);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error loading user profile:", error);
        setLoading(false);
      }
    });

    return () => unsubscribeUser();
  }, [user]);

  // Carregar dados do casal e parceiro em tempo real
  useEffect(() => {
    if (!userProfile?.coupleId) {
      setCouple(null);
      setPartner(null);
      return;
    }

    // Listener em tempo real para o casal
    const coupleDocRef = doc(db, "couples", userProfile.coupleId);
    const unsubscribeCouple = onSnapshot(coupleDocRef, (coupleDoc) => {
      if (coupleDoc.exists()) {
        const coupleData = {
          id: coupleDoc.id,
          ...coupleDoc.data(),
        } as Couple;
        setCouple(coupleData);

        // Encontrar e carregar o parceiro
        const partnerId = coupleData.members.find((id) => id !== user?.uid);

        if (partnerId) {
          // Listener em tempo real para o parceiro
          const partnerDocRef = doc(db, "users", partnerId);
          const unsubscribePartner = onSnapshot(partnerDocRef, (partnerDoc) => {
            if (partnerDoc.exists()) {
              const partnerData = {
                id: partnerDoc.id,
                ...partnerDoc.data(),
              } as User;
              setPartner(partnerData);
            }
          });

          return () => unsubscribePartner();
        } else {
          setPartner(null);
        }
      } else {
        setCouple(null);
        setPartner(null);
      }
    });

    return () => unsubscribeCouple();
  }, [userProfile?.coupleId, user?.uid]);

  const createCouple = async (coupleName: string, userName: string) => {
    if (!user) throw new Error("User not authenticated");

    // Verificar se já tem casal
    if (userProfile?.coupleId || couple) {
      throw new Error("Você já faz parte de um casal!");
    }

    const inviteCode = generateInviteCode();
    const coupleData: Couple = {
      id: "",
      name: coupleName,
      members: [user.uid],
      inviteCode,
      createdAt: Timestamp.now(),
    };

    // Criar documento do casal
    const coupleRef = doc(collection(db, "couples"));
    coupleData.id = coupleRef.id;
    await setDoc(coupleRef, coupleData);

    // Atualizar usuário
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, {
      coupleId: coupleRef.id,
      name: userName,
    });

    setCouple(coupleData);
    setUserProfile({ ...userProfile!, name: userName, coupleId: coupleRef.id });

    return inviteCode;
  };

  const joinCouple = async (inviteCode: string, userName: string) => {
    if (!user) throw new Error("User not authenticated");

    // Verificar se já tem casal
    if (userProfile?.coupleId || couple) {
      throw new Error("Você já faz parte de um casal!");
    }

    // Buscar casal pelo código
    const couplesRef = collection(db, "couples");
    const q = query(couplesRef, where("inviteCode", "==", inviteCode));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error("Código de convite inválido");
    }

    const coupleDoc = querySnapshot.docs[0];
    const coupleData = { id: coupleDoc.id, ...coupleDoc.data() } as Couple;

    if (coupleData.members.length >= 2) {
      throw new Error("Este casal já está completo");
    }

    // Adicionar usuário ao casal
    await updateDoc(doc(db, "couples", coupleData.id), {
      members: [...coupleData.members, user.uid],
    });

    // Atualizar usuário
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, {
      coupleId: coupleData.id,
      name: userName,
    });

    setCouple({ ...coupleData, members: [...coupleData.members, user.uid] });
    setUserProfile({
      ...userProfile!,
      name: userName,
      coupleId: coupleData.id,
    });
  };

  const updateUserName = async (name: string) => {
    if (!user) throw new Error("User not authenticated");

    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, { name });
    setUserProfile({ ...userProfile!, name });
  };

  const value = {
    couple,
    userProfile,
    partner,
    loading,
    createCouple,
    joinCouple,
    updateUserName,
  };

  return (
    <CoupleContext.Provider value={value}>{children}</CoupleContext.Provider>
  );
};
