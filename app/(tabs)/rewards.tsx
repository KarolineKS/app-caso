import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    collection,
    doc,
    onSnapshot,
    query,
    Timestamp,
    updateDoc,
    where,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Loading from "../../components/Loading";
import { db } from "../../config/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useCouple } from "../../contexts/CoupleContext";
import { Reward } from "../../types";

export default function Rewards() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const { couple, userProfile } = useCouple();
  const router = useRouter();

  useEffect(() => {
    if (!couple) return;

    const rewardsRef = collection(db, "rewards");
    const q = query(rewardsRef, where("coupleId", "==", couple.id));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rewardsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Reward[];

      // Ordenar no JavaScript (não precisa de índice!)
      rewardsData.sort((a, b) => {
        // Disponíveis primeiro, depois resgatadas
        if (a.status === "disponivel" && b.status !== "disponivel") return -1;
        if (a.status !== "disponivel" && b.status === "disponivel") return 1;
        
        // Dentro de cada grupo, ordenar por custo
        return a.pointsCost - b.pointsCost;
      });

      setRewards(rewardsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [couple]);

  const handleRedeemReward = async (reward: Reward) => {
    if (!user || !userProfile) return;

    if (userProfile.points < reward.pointsCost) {
      Alert.alert(
        "Pontos Insuficientes",
        `Você precisa de ${reward.pointsCost} pontos, mas tem apenas ${userProfile.points}.`
      );
      return;
    }

    Alert.alert(
      "Resgatar Recompensa",
      `Deseja resgatar "${reward.title}" por ${reward.pointsCost} pontos?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Resgatar",
          onPress: async () => {
            try {
              // Atualizar recompensa
              await updateDoc(doc(db, "rewards", reward.id), {
                status: "resgatada",
                redeemedBy: user.uid,
                redeemedAt: Timestamp.now(),
              });

              // Atualizar pontos do usuário
              await updateDoc(doc(db, "users", user.uid), {
                points: userProfile.points - reward.pointsCost,
              });

              Alert.alert("🎉 Parabéns!", "Recompensa resgatada com sucesso!");
            } catch (error) {
              console.error("Error redeeming reward:", error);
              Alert.alert("Erro", "Não foi possível resgatar a recompensa");
            }
          },
        },
      ]
    );
  };

  const renderRewardCard = (reward: Reward) => {
    const isRedeemed = reward.status === "resgatada";
    const canAfford = (userProfile?.points || 0) >= reward.pointsCost;

    return (
      <Card key={reward.id} style={styles.rewardCard}>
        <View style={styles.rewardHeader}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="gift"
              size={32}
              color={isRedeemed ? "#999" : "#FF6B9D"}
            />
          </View>
          {isRedeemed && (
            <View style={styles.redeemedBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.redeemedText}>Resgatada</Text>
            </View>
          )}
        </View>

        <Text style={[styles.rewardTitle, isRedeemed && styles.redeemedTitle]}>
          {reward.title}
        </Text>

        {reward.description && (
          <Text
            style={[
              styles.rewardDescription,
              isRedeemed && styles.redeemedDescription,
            ]}
          >
            {reward.description}
          </Text>
        )}

        <View style={styles.costContainer}>
          <Ionicons name="star" size={20} color="#FFB800" />
          <Text style={styles.costText}>{reward.pointsCost} pontos</Text>
        </View>

        {!isRedeemed && (
          <Button
            title={canAfford ? "Resgatar" : "Pontos Insuficientes"}
            onPress={() => handleRedeemReward(reward)}
            icon="gift"
            variant={canAfford ? "primary" : "secondary"}
            disabled={!canAfford}
          />
        )}

        {isRedeemed && reward.redeemedAt && (
          <Text style={styles.redeemedDate}>
            Resgatada em{" "}
            {reward.redeemedAt.toDate().toLocaleDateString("pt-BR")}
          </Text>
        )}
      </Card>
    );
  };

  if (loading) {
    return <Loading text="Carregando recompensas..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.pointsCard}>
        <Ionicons name="star" size={24} color="#FFB800" />
        <Text style={styles.pointsText}>
          {userProfile?.points || 0} pontos
        </Text>
      </View>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/create-reward" as any)}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {rewards.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="gift-outline" size={80} color="#E0E0E0" />
            <Text style={styles.emptyTitle}>Nenhuma recompensa ainda</Text>
            <Text style={styles.emptyText}>
              Criem recompensas que podem ser resgatadas com pontos!
            </Text>
            <Button
              title="Criar Primeira Recompensa"
              onPress={() => router.push("/create-reward" as any)}
              icon="add"
              style={{ marginTop: 20 }}
            />
          </View>
        ) : (
          rewards.map(renderRewardCard)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  pointsCard: {
    position: "absolute",
    top: 60,
    left: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF9E6",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#FFE5B4",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  pointsText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFB800",
  },
  addButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#8455EC",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 10,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 80,
  },
  rewardCard: {
    marginBottom: 16,
  },
  rewardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF0F5",
    justifyContent: "center",
    alignItems: "center",
  },
  redeemedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#E8F5E9",
    borderRadius: 20,
  },
  redeemedText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4CAF50",
  },
  rewardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  redeemedTitle: {
    color: "#999",
    textDecorationLine: "line-through",
  },
  rewardDescription: {
    fontSize: 15,
    color: "#666",
    lineHeight: 22,
    marginBottom: 16,
  },
  redeemedDescription: {
    color: "#999",
  },
  costContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  costText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFB800",
  },
  redeemedDate: {
    fontSize: 13,
    color: "#999",
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 12,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 40,
  },
});

