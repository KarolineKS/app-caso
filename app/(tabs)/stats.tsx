import { Ionicons } from "@expo/vector-icons";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { db } from "../../config/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useCouple } from "../../contexts/CoupleContext";
import { TaskHistory } from "../../types";

interface StatsData {
  userPoints: number;
  partnerPoints: number;
  userTasksCompleted: number;
  partnerTasksCompleted: number;
  totalTasksCompleted: number;
  recentActivity: TaskHistory[];
}

export default function Stats() {
  const { user } = useAuth();
  const { couple, userProfile, partner } = useCouple();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!couple?.id || !user) return;

    const loadStats = async () => {
      try {
        // Buscar histórico de tarefas do casal
        const historyRef = collection(db, "taskHistory");
        const q = query(historyRef, where("coupleId", "==", couple.id));
        const querySnapshot = await getDocs(q);

        const historyData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as TaskHistory[];

        // Calcular estatísticas
        const userTasks = historyData.filter((h) => h.completedBy === user.uid);
        const partnerTasks = historyData.filter(
          (h) => h.completedBy === partner?.id
        );

        const userPoints = userTasks.reduce(
          (sum, task) => sum + task.points,
          0
        );
        const partnerPoints = partnerTasks.reduce(
          (sum, task) => sum + task.points,
          0
        );

        // Ordenar atividade recente
        const recentActivity = historyData
          .sort((a, b) => b.completedAt.toMillis() - a.completedAt.toMillis())
          .slice(0, 10);

        setStats({
          userPoints,
          partnerPoints,
          userTasksCompleted: userTasks.length,
          partnerTasksCompleted: partnerTasks.length,
          totalTasksCompleted: historyData.length,
          recentActivity,
        });
      } catch (error) {
        console.error("Error loading stats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [couple?.id, user, partner?.id]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8455EC" />
        <Text style={{ marginTop: 16, color: "#666" }}>
          Carregando estatísticas...
        </Text>
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="bar-chart" size={80} color="#E0E0E0" />
        <Text style={styles.emptyTitle}>Nenhuma estatística</Text>
        <Text style={styles.emptySubtitle}>
          Complete algumas tarefas para ver suas estatísticas!
        </Text>
        <Text style={{ marginTop: 8, fontSize: 12, color: "#999" }}>
          Casal: {couple?.name || "Carregando..."}
        </Text>
      </View>
    );
  }

  const getWinner = () => {
    if (stats.userPoints > stats.partnerPoints) return "Você";
    if (stats.partnerPoints > stats.userPoints)
      return partner?.name || "Parceiro(a)";
    return "Empate";
  };

  const getWinnerColor = () => {
    if (stats.userPoints > stats.partnerPoints) return "#4CAF50";
    if (stats.partnerPoints > stats.userPoints) return "#FF6B9D";
    return "#FFB800";
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Estatísticas</Text>
        <Text style={styles.subtitle}>
          Acompanhe o progresso de {couple?.name}
        </Text>
      </View>

      {/* Ranking */}
      <View style={styles.rankingCard}>
        <View style={styles.rankingHeader}>
          <Ionicons name="trophy" size={24} color={getWinnerColor()} />
          <Text style={[styles.rankingTitle, { color: getWinnerColor() }]}>
            {getWinner()} está na frente!
          </Text>
        </View>

        <View style={styles.rankingStats}>
          <View style={styles.playerStats}>
            <View style={styles.playerInfo}>
              <View style={[styles.avatar, { backgroundColor: "#F0EFFF" }]}>
                <Ionicons name="person" size={24} color="#8455EC" />
              </View>
              <Text style={styles.playerName}>
                {userProfile?.name || "Você"}
              </Text>
            </View>
            <View style={styles.playerScore}>
              <Text style={styles.scoreNumber}>{stats.userPoints}</Text>
              <Text style={styles.scoreLabel}>pontos</Text>
            </View>
          </View>

          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          <View style={styles.playerStats}>
            <View style={styles.playerInfo}>
              <View style={[styles.avatar, { backgroundColor: "#FFF0F5" }]}>
                <Ionicons name="heart" size={24} color="#FF6B9D" />
              </View>
              <Text style={styles.playerName}>
                {partner?.name || "Parceiro(a)"}
              </Text>
            </View>
            <View style={styles.playerScore}>
              <Text style={styles.scoreNumber}>{stats.partnerPoints}</Text>
              <Text style={styles.scoreLabel}>pontos</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Estatísticas Gerais */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
          <Text style={styles.statNumber}>{stats.totalTasksCompleted}</Text>
          <Text style={styles.statLabel}>Tarefas Concluídas</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="person" size={32} color="#8455EC" />
          <Text style={styles.statNumber}>{stats.userTasksCompleted}</Text>
          <Text style={styles.statLabel}>Suas Tarefas</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="heart" size={32} color="#FF6B9D" />
          <Text style={styles.statNumber}>{stats.partnerTasksCompleted}</Text>
          <Text style={styles.statLabel}>Tarefas do Parceiro</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="star" size={32} color="#FFB800" />
          <Text style={styles.statNumber}>
            {stats.userPoints + stats.partnerPoints}
          </Text>
          <Text style={styles.statLabel}>Total de Pontos</Text>
        </View>
      </View>

      {/* Atividade Recente */}
      <View style={styles.recentActivityCard}>
        <Text style={styles.sectionTitle}>Atividade Recente</Text>
        {stats.recentActivity.length === 0 ? (
          <View style={styles.emptyActivity}>
            <Ionicons name="time" size={48} color="#E0E0E0" />
            <Text style={styles.emptyActivityText}>
              Nenhuma atividade recente
            </Text>
          </View>
        ) : (
          <View style={styles.activityList}>
            {stats.recentActivity.map((activity, index) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={
                      activity.completedBy === user?.uid ? "#8455EC" : "#FF6B9D"
                    }
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>
                    {activity.completedBy === user?.uid
                      ? userProfile?.name || "Você"
                      : partner?.name || "Parceiro(a)"}{" "}
                    completou uma tarefa
                  </Text>
                  <Text style={styles.activityPoints}>
                    +{activity.points} pontos
                  </Text>
                </View>
                <Text style={styles.activityTime}>
                  {activity.completedAt.toDate().toLocaleDateString("pt-BR")}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    padding: 24,
    paddingTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  rankingCard: {
    backgroundColor: "#FFF",
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  rankingHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    justifyContent: "center",
  },
  rankingTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 8,
  },
  rankingStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  playerStats: {
    flex: 1,
    alignItems: "center",
  },
  playerInfo: {
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  playerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  playerScore: {
    alignItems: "center",
  },
  scoreNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1A1A1A",
  },
  scoreLabel: {
    fontSize: 12,
    color: "#666",
  },
  vsContainer: {
    marginHorizontal: 20,
  },
  vsText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#999",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  recentActivityCard: {
    backgroundColor: "#FFF",
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 16,
  },
  emptyActivity: {
    alignItems: "center",
    padding: 32,
  },
  emptyActivityText: {
    fontSize: 14,
    color: "#666",
    marginTop: 12,
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  activityIcon: {
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: "#1A1A1A",
    marginBottom: 2,
  },
  activityPoints: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "600",
  },
  activityTime: {
    fontSize: 12,
    color: "#999",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
});
