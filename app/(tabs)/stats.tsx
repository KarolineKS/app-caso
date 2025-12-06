import { Ionicons } from "@expo/vector-icons";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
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
  userTasksThisWeek: number;
  partnerTasksThisWeek: number;
  userTasksThisMonth: number;
  partnerTasksThisMonth: number;
  recentActivity: TaskHistory[];
}

export default function Stats() {
  const { user } = useAuth();
  const { couple, userProfile, partner } = useCouple();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const flameAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const barAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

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

        // Calcular tarefas desta semana
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const userTasksThisWeek = userTasks.filter(
          (t) => t.completedAt.toDate() >= oneWeekAgo
        ).length;
        const partnerTasksThisWeek = partnerTasks.filter(
          (t) => t.completedAt.toDate() >= oneWeekAgo
        ).length;

        // Calcular tarefas deste mês
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        const userTasksThisMonth = userTasks.filter(
          (t) => t.completedAt.toDate() >= oneMonthAgo
        ).length;
        const partnerTasksThisMonth = partnerTasks.filter(
          (t) => t.completedAt.toDate() >= oneMonthAgo
        ).length;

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
          userTasksThisWeek,
          partnerTasksThisWeek,
          userTasksThisMonth,
          partnerTasksThisMonth,
          recentActivity,
        });

        // Iniciar animações
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
        ]).start();

        // Animar barras progressivamente
        barAnimations.forEach((anim, index) => {
          Animated.timing(anim, {
            toValue: 1,
            duration: 1000,
            delay: index * 150,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }).start();
        });

      } catch (error) {
        console.error("Error loading stats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [couple?.id, user, partner?.id]);

  // Animação pulsante do troféu
  useEffect(() => {
    if (stats) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(trophyAnim, {
            toValue: 1.2,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(trophyAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [stats]);

  // Animação da chama
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(flameAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(flameAnim, {
          toValue: 0,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Pulse no vencedor
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Shake no perdedor
  useEffect(() => {
    if (stats && stats.userPoints < stats.partnerPoints) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnim, {
            toValue: 2,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: -2,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 0,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.delay(3500),
        ])
      ).start();
    }
  }, [stats]);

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

  const pointDiff = Math.abs(stats.userPoints - stats.partnerPoints);
  const isUserWinning = stats.userPoints > stats.partnerPoints;
  const isTied = stats.userPoints === stats.partnerPoints;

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

  const getMotivationalPhrase = () => {
    if (isTied) return "🤝 Empate Perfeito!";
    if (isUserWinning) {
      if (pointDiff > 100) return "🔥 Dominação Total!";
      if (pointDiff > 50) return "💪 Você está Arrasando!";
      return "⚡ Você está na Frente!";
    } else {
      if (pointDiff > 100) return "😅 Hora de Correr Atrás!";
      if (pointDiff > 50) return "💪 Você Consegue Alcançar!";
      return "⚔️ Batalha Acirrada!";
    }
  };

  const getBadge = (points: number) => {
    if (points >= 500) return { emoji: "👑", name: "CAMPEÃO", color: "#FFB800" };
    if (points >= 300) return { emoji: "🥇", name: "OURO", color: "#FFD700" };
    if (points >= 150) return { emoji: "🥈", name: "PRATA", color: "#C0C0C0" };
    if (points >= 50) return { emoji: "🥉", name: "BRONZE", color: "#CD7F32" };
    return { emoji: "🌟", name: "INICIANTE", color: "#8455EC" };
  };

  const userBadge = getBadge(stats.userPoints);
  const partnerBadge = getBadge(stats.partnerPoints);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Frase Motivacional */}
      <Animated.View
        style={[
          styles.motivationalCard,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Text style={styles.motivationalText}>{getMotivationalPhrase()}</Text>
        {!isTied && (
          <Text style={styles.pointDiffText}>
            Diferença: {pointDiff} pontos
          </Text>
        )}
      </Animated.View>

      {/* Ranking com Badges */}
      <Animated.View 
        style={[
          styles.rankingCard,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          }
        ]}
      >
        <View style={styles.rankingHeader}>
          <Animated.View style={{ transform: [{ scale: trophyAnim }] }}>
            <Ionicons name="trophy" size={28} color={getWinnerColor()} />
          </Animated.View>
          <Text style={[styles.rankingTitle, { color: getWinnerColor() }]}>
            {getWinner()} está na frente!
          </Text>
          {getWinner() !== "Empate" && (
            <Animated.View 
              style={{
                transform: [{
                  translateY: flameAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -5],
                  }),
                }],
                opacity: flameAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.6, 1],
                }),
              }}
            >
              <Text style={{ fontSize: 24 }}>🔥</Text>
            </Animated.View>
          )}
        </View>

        <View style={styles.rankingStats}>
          <View style={styles.playerStats}>
            <Animated.View
              style={{
                transform: [
                  { scale: isUserWinning && !isTied ? pulseAnim : 1 },
                  { translateX: !isUserWinning && !isTied ? shakeAnim : 0 },
                ],
              }}
            >
              <View style={styles.playerInfo}>
                <View style={[
                  styles.avatar,
                  { backgroundColor: isUserWinning && !isTied ? "#8455EC20" : "#F0EFFF" }
                ]}>
                  <Text style={styles.playerEmoji}>
                    {isUserWinning && !isTied ? "🔥" : "💪"}
                  </Text>
                </View>
                <Text style={styles.playerName}>
                  {userProfile?.name || "Você"}
                </Text>
              </View>
              <View style={styles.playerScore}>
                <Text style={[
                  styles.scoreNumber,
                  isUserWinning && !isTied && { color: "#8455EC", fontSize: 32 }
                ]}>
                  {stats.userPoints}
                </Text>
                <Text style={styles.scoreLabel}>pontos</Text>
              </View>
              <View style={[styles.badgeContainer, { backgroundColor: userBadge.color + "15" }]}>
                <Text style={styles.badgeEmoji}>{userBadge.emoji}</Text>
                <Text style={[styles.badgeName, { color: userBadge.color }]}>
                  {userBadge.name}
                </Text>
              </View>
            </Animated.View>
          </View>

          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          <View style={styles.playerStats}>
            <Animated.View
              style={{
                transform: [
                  { scale: !isUserWinning && !isTied ? pulseAnim : 1 },
                ],
              }}
            >
              <View style={styles.playerInfo}>
                <View style={[
                  styles.avatar,
                  { backgroundColor: !isUserWinning && !isTied ? "#FF6B9D20" : "#FFF0F5" }
                ]}>
                  <Text style={styles.playerEmoji}>
                    {!isUserWinning && !isTied ? "🔥" : "❤️"}
                  </Text>
                </View>
                <Text style={styles.playerName}>
                  {partner?.name || "Parceiro(a)"}
                </Text>
              </View>
              <View style={styles.playerScore}>
                <Text style={[
                  styles.scoreNumber,
                  !isUserWinning && !isTied && { color: "#FF6B9D", fontSize: 32 }
                ]}>
                  {stats.partnerPoints}
                </Text>
                <Text style={styles.scoreLabel}>pontos</Text>
              </View>
              <View style={[styles.badgeContainer, { backgroundColor: partnerBadge.color + "15" }]}>
                <Text style={styles.badgeEmoji}>{partnerBadge.emoji}</Text>
                <Text style={[styles.badgeName, { color: partnerBadge.color }]}>
                  {partnerBadge.name}
                </Text>
              </View>
            </Animated.View>
          </View>
        </View>
      </Animated.View>

      {/* Estatísticas Gerais */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
          <Text style={styles.statNumber}>{stats.totalTasksCompleted}</Text>
          <Text style={styles.statLabel}>Tarefas Totais</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="star" size={32} color="#FFB800" />
          <Text style={styles.statNumber}>
            {stats.userPoints + stats.partnerPoints}
          </Text>
          <Text style={styles.statLabel}>Total de Pontos</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="calendar" size={32} color="#2196F3" />
          <Text style={styles.statNumber}>
            {stats.userTasksThisWeek + stats.partnerTasksThisWeek}
          </Text>
          <Text style={styles.statLabel}>Esta Semana</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="trending-up" size={32} color="#FF9800" />
          <Text style={styles.statNumber}>
            {stats.userTasksThisMonth + stats.partnerTasksThisMonth}
          </Text>
          <Text style={styles.statLabel}>Este Mês</Text>
        </View>
      </View>

      {/* Comparação Detalhada */}
      <View style={styles.comparisonCard}>
        <Text style={styles.sectionTitle}>Comparação Detalhada</Text>
        
        {/* Total de Tarefas */}
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>Total de Tarefas</Text>
          <View style={styles.comparisonBars}>
            <View style={styles.comparisonBarContainer}>
              <Animated.View 
                style={[
                  styles.comparisonBar, 
                  { 
                    width: barAnimations[0].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', `${(stats.userTasksCompleted / stats.totalTasksCompleted) * 100}%`],
                    }),
                    backgroundColor: "#8455EC" 
                  }
                ]}
              />
              <Text style={styles.comparisonBarText}>{stats.userTasksCompleted}</Text>
            </View>
            <View style={styles.comparisonBarContainer}>
              <Animated.View 
                style={[
                  styles.comparisonBar, 
                  { 
                    width: barAnimations[1].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', `${(stats.partnerTasksCompleted / stats.totalTasksCompleted) * 100}%`],
                    }),
                    backgroundColor: "#FF6B9D" 
                  }
                ]}
              />
              <Text style={styles.comparisonBarText}>{stats.partnerTasksCompleted}</Text>
            </View>
          </View>
        </View>

        {/* Esta Semana */}
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>Esta Semana</Text>
          <View style={styles.comparisonBars}>
            <View style={styles.comparisonBarContainer}>
              <Animated.View 
                style={[
                  styles.comparisonBar, 
                  { 
                    width: barAnimations[2].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', `${(stats.userTasksThisWeek / (stats.userTasksThisWeek + stats.partnerTasksThisWeek || 1)) * 100}%`],
                    }),
                    backgroundColor: "#8455EC" 
                  }
                ]}
              />
              <Text style={styles.comparisonBarText}>{stats.userTasksThisWeek}</Text>
            </View>
            <View style={styles.comparisonBarContainer}>
              <Animated.View 
                style={[
                  styles.comparisonBar, 
                  { 
                    width: barAnimations[3].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', `${(stats.partnerTasksThisWeek / (stats.userTasksThisWeek + stats.partnerTasksThisWeek || 1)) * 100}%`],
                    }),
                    backgroundColor: "#FF6B9D" 
                  }
                ]}
              />
              <Text style={styles.comparisonBarText}>{stats.partnerTasksThisWeek}</Text>
            </View>
          </View>
        </View>

        {/* Este Mês */}
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>Este Mês</Text>
          <View style={styles.comparisonBars}>
            <View style={styles.comparisonBarContainer}>
              <Animated.View 
                style={[
                  styles.comparisonBar, 
                  { 
                    width: barAnimations[4].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', `${(stats.userTasksThisMonth / (stats.userTasksThisMonth + stats.partnerTasksThisMonth || 1)) * 100}%`],
                    }),
                    backgroundColor: "#8455EC" 
                  }
                ]}
              />
              <Text style={styles.comparisonBarText}>{stats.userTasksThisMonth}</Text>
            </View>
            <View style={styles.comparisonBarContainer}>
              <Animated.View 
                style={[
                  styles.comparisonBar, 
                  { 
                    width: barAnimations[5].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', `${(stats.partnerTasksThisMonth / (stats.userTasksThisMonth + stats.partnerTasksThisMonth || 1)) * 100}%`],
                    }),
                    backgroundColor: "#FF6B9D" 
                  }
                ]}
              />
              <Text style={styles.comparisonBarText}>{stats.partnerTasksThisMonth}</Text>
            </View>
          </View>
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: "#8455EC" }]} />
            <Text style={styles.legendText}>{userProfile?.name || "Você"}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: "#FF6B9D" }]} />
            <Text style={styles.legendText}>{partner?.name || "Parceiro(a)"}</Text>
          </View>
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
  motivationalCard: {
    backgroundColor: "#FFF",
    margin: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    shadowColor: "#8455EC",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 2,
    borderColor: "#8455EC20",
  },
  motivationalText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#8455EC",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  pointDiffText: {
    fontSize: 13,
    color: "#666",
    marginTop: 6,
    fontWeight: "600",
  },
  rankingHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    justifyContent: "center",
  },
  rankingTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginLeft: 8,
    letterSpacing: 0.3,
  },
  playerEmoji: {
    fontSize: 28,
  },
  badgeContainer: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    alignItems: "center",
  },
  badgeEmoji: {
    fontSize: 18,
  },
  badgeName: {
    fontSize: 9,
    fontWeight: "800",
    marginTop: 2,
    letterSpacing: 0.5,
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
    width: 56,
    height: 56,
    borderRadius: 28,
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
    fontSize: 28,
    fontWeight: "900",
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
  comparisonCard: {
    backgroundColor: "#FFF",
    margin: 16,
    marginTop: 0,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  comparisonRow: {
    marginBottom: 20,
  },
  comparisonLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  comparisonBars: {
    gap: 8,
  },
  comparisonBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 32,
  },
  comparisonBar: {
    height: "100%",
    borderRadius: 6,
    minWidth: 40,
    justifyContent: "center",
  },
  comparisonBarText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1A1A1A",
    marginLeft: 8,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 13,
    color: "#666",
  },
});
