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
import { Mission, MISSION_DIFFICULTIES } from "../../types";

type MissionTab = "recebidas" | "enviadas";

export default function Missions() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<MissionTab>("recebidas");

  const { user } = useAuth();
  const { couple, partner } = useCouple();
  const router = useRouter();

  useEffect(() => {
    if (!couple || !user) return;

    const missionsRef = collection(db, "missions");
    const q = query(
      missionsRef,
      where("coupleId", "==", couple.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const missionsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Mission[];
      
      // Ordenar no JavaScript (não precisa de índice!)
      missionsData.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });
      
      setMissions(missionsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [couple, user]);

  const filteredMissions = missions.filter((mission) =>
    activeTab === "recebidas"
      ? mission.assignedTo === user?.uid
      : mission.assignedBy === user?.uid
  );

  const handleAcceptMission = async (mission: Mission) => {
    try {
      await updateDoc(doc(db, "missions", mission.id), {
        status: "aceita",
        acceptedAt: Timestamp.now(),
      });
      Alert.alert("Missão Aceita! 🎯", "Boa sorte na missão!");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível aceitar a missão");
    }
  };

  const handleCompleteMission = async (mission: Mission) => {
    Alert.alert(
      "Completar Missão",
      `Você completou a missão "${mission.title}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sim, Completei!",
          onPress: async () => {
            try {
              await updateDoc(doc(db, "missions", mission.id), {
                status: "concluida",
                completedAt: Timestamp.now(),
              });
              // TODO: Adicionar pontos ao usuário
              Alert.alert(
                "Missão Completada! 🎉",
                `Você ganhou ${mission.points} pontos!`
              );
            } catch (error) {
              Alert.alert("Erro", "Não foi possível completar a missão");
            }
          },
        },
      ]
    );
  };

  const handleRejectMission = async (mission: Mission) => {
    Alert.alert(
      "Recusar Missão",
      "Tem certeza que deseja recusar esta missão?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Recusar",
          style: "destructive",
          onPress: async () => {
            try {
              await updateDoc(doc(db, "missions", mission.id), {
                status: "recusada",
              });
            } catch (error) {
              Alert.alert("Erro", "Não foi possível recusar a missão");
            }
          },
        },
      ]
    );
  };

  const renderMissionCard = (mission: Mission) => {
    const difficulty = MISSION_DIFFICULTIES.find(
      (d) => d.value === mission.difficulty
    );
    const isReceived = mission.assignedTo === user?.uid;

    return (
      <Card key={mission.id} style={styles.missionCard}>
        <View style={styles.missionHeader}>
          <View style={styles.difficultyBadge}>
            <Ionicons
              name={difficulty?.icon as any}
              size={16}
              color={difficulty?.color}
            />
            <Text style={[styles.difficultyText, { color: difficulty?.color }]}>
              {difficulty?.label}
            </Text>
          </View>
          <View style={styles.pointsBadge}>
            <Ionicons name="star" size={14} color="#FFB800" />
            <Text style={styles.pointsText}>{mission.points}</Text>
          </View>
        </View>

        <Text style={styles.missionTitle}>{mission.title}</Text>
        <Text style={styles.missionDescription}>{mission.description}</Text>

        <View style={styles.missionInfo}>
          <View style={styles.infoRow}>
            <Ionicons name="person" size={16} color="#666" />
            <Text style={styles.infoText}>
              {isReceived ? `De: ${partner?.name}` : `Para: ${partner?.name}`}
            </Text>
          </View>
          {mission.deadline && (
            <View style={styles.infoRow}>
              <Ionicons name="time" size={16} color="#666" />
              <Text style={styles.infoText}>
                {Math.ceil(
                  (mission.deadline.toDate().getTime() - Date.now()) /
                    (1000 * 60 * 60 * 24)
                )}{" "}
                dias
              </Text>
            </View>
          )}
        </View>

        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {mission.status === "pendente" && "⏳ Pendente"}
            {mission.status === "aceita" && "✅ Aceita"}
            {mission.status === "em_progresso" && "🔄 Em Progresso"}
            {mission.status === "concluida" && "🎉 Concluída"}
            {mission.status === "recusada" && "❌ Recusada"}
          </Text>
        </View>

        {isReceived && mission.status === "pendente" && (
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.rejectButton}
              onPress={() => handleRejectMission(mission)}
            >
              <Ionicons name="close" size={20} color="#FF3B30" />
              <Text style={styles.rejectButtonText}>Recusar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={() => handleAcceptMission(mission)}
            >
              <Ionicons name="checkmark" size={20} color="#FFF" />
              <Text style={styles.acceptButtonText}>Aceitar</Text>
            </TouchableOpacity>
          </View>
        )}

        {isReceived && mission.status === "aceita" && (
          <Button
            title="Marcar como Concluída"
            onPress={() => handleCompleteMission(mission)}
            icon="checkmark-circle"
          />
        )}
      </Card>
    );
  };

  if (loading) {
    return <Loading text="Carregando missões..." />;
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/create-mission" as any)}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "recebidas" && styles.tabActive]}
          onPress={() => setActiveTab("recebidas")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "recebidas" && styles.tabTextActive,
            ]}
          >
            Recebidas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "enviadas" && styles.tabActive]}
          onPress={() => setActiveTab("enviadas")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "enviadas" && styles.tabTextActive,
            ]}
          >
            Enviadas
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredMissions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="rocket-outline" size={80} color="#E0E0E0" />
            <Text style={styles.emptyTitle}>
              {activeTab === "recebidas"
                ? "Nenhuma missão recebida"
                : "Nenhuma missão enviada"}
            </Text>
            <Text style={styles.emptyText}>
              {activeTab === "recebidas"
                ? "Aguarde missões do seu parceiro(a)"
                : "Crie uma missão para seu parceiro(a)"}
            </Text>
          </View>
        ) : (
          filteredMissions.map(renderMissionCard)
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
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  tabActive: {
    borderBottomWidth: 3,
    borderBottomColor: "#8455EC",
  },
  tabText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#8455EC",
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  missionCard: {
    marginBottom: 16,
  },
  missionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  difficultyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F8F9FA",
    borderRadius: 20,
  },
  difficultyText: {
    fontSize: 13,
    fontWeight: "600",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FFF9E6",
    borderRadius: 20,
  },
  pointsText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFB800",
  },
  missionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  missionDescription: {
    fontSize: 15,
    color: "#666",
    lineHeight: 22,
    marginBottom: 12,
  },
  missionInfo: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoText: {
    fontSize: 14,
    color: "#666",
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    marginBottom: 12,
  },
  statusText: {
    fontSize: 13,
    color: "#666",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    backgroundColor: "#FFF",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FF3B30",
  },
  rejectButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FF3B30",
  },
  acceptButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    backgroundColor: "#8455EC",
    borderRadius: 12,
  },
  acceptButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFF",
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
  },
});

