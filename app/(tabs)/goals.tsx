import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    addDoc,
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
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Loading from "../../components/Loading";
import { db } from "../../config/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useCouple } from "../../contexts/CoupleContext";
import { Goal } from "../../types";

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalDescription, setNewGoalDescription] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalType, setNewGoalType] = useState<"pontos" | "tarefas" | "missoes" | "diaria">("pontos");
  const [isDaily, setIsDaily] = useState(false);

  const { user } = useAuth();
  const { couple } = useCouple();
  const router = useRouter();

  useEffect(() => {
    if (!couple) return;

    const goalsRef = collection(db, "goals");
    const q = query(
      goalsRef,
      where("coupleId", "==", couple.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const goalsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Goal[];
      
      // Ordenar no JavaScript (não precisa de índice!)
      goalsData.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });
      
      setGoals(goalsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [couple]);

  const handleCreateGoal = async () => {
    if (!newGoalTitle.trim() || !newGoalTarget) {
      Alert.alert("Erro", "Preencha todos os campos");
      return;
    }

    if (!user || !couple) return;

    try {
      const goalData: Omit<Goal, "id"> = {
        coupleId: couple.id,
        title: newGoalTitle.trim(),
        description: newGoalDescription.trim(),
        targetValue: parseInt(newGoalTarget),
        currentValue: 0,
        type: newGoalType,
        status: "em_progresso",
        createdBy: user.uid,
        createdAt: Timestamp.now(),
        isDaily: isDaily,
        lastResetDate: isDaily ? Timestamp.now() : undefined,
      };

      await addDoc(collection(db, "goals"), goalData);
      
      setModalVisible(false);
      setNewGoalTitle("");
      setNewGoalDescription("");
      setNewGoalTarget("");
      setNewGoalType("pontos");
      
      Alert.alert("Meta Criada! 🎯", "Boa sorte para alcançar juntos!");
    } catch (error) {
      console.error("Error creating goal:", error);
      Alert.alert("Erro", "Não foi possível criar a meta");
    }
  };

  const handleCompleteGoal = async (goal: Goal) => {
    Alert.alert(
      "Completar Meta",
      `Parabéns! Vocês alcançaram a meta "${goal.title}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sim, Alcançamos!",
          onPress: async () => {
            try {
              await updateDoc(doc(db, "goals", goal.id), {
                status: "concluida",
                completedAt: Timestamp.now(),
              });
              Alert.alert("🎉 Meta Alcançada!", "Vocês são incríveis!");
            } catch (error) {
              Alert.alert("Erro", "Não foi possível completar a meta");
            }
          },
        },
      ]
    );
  };

  const renderGoalCard = (goal: Goal) => {
    const progress = (goal.currentValue / goal.targetValue) * 100;
    const isCompleted = goal.status === "concluida";

    let typeIcon = "star";
    let typeLabel = "pontos";
    if (goal.type === "tarefas") {
      typeIcon = "checkmark-circle";
      typeLabel = "tarefas";
    } else if (goal.type === "missoes") {
      typeIcon = "rocket";
      typeLabel = "missões";
    } else if (goal.type === "diaria") {
      typeIcon = "today";
      typeLabel = "diária";
    }

    return (
      <Card key={goal.id} style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <View style={styles.typeBadge}>
            <Ionicons name={typeIcon as any} size={16} color="#8455EC" />
            <Text style={styles.typeText}>{typeLabel}</Text>
          </View>
          {goal.isDaily && (
            <View style={styles.dailyBadge}>
              <Ionicons name="refresh" size={16} color="#4CAF50" />
              <Text style={styles.dailyBadgeText}>Reseta diariamente</Text>
            </View>
          )}
          {isCompleted && (
            <View style={styles.completedBadge}>
              <Ionicons name="trophy" size={16} color="#FFB800" />
              <Text style={styles.completedText}>Concluída!</Text>
            </View>
          )}
        </View>

        <Text style={styles.goalTitle}>{goal.title}</Text>
        {goal.description && (
          <Text style={styles.goalDescription}>{goal.description}</Text>
        )}

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(progress, 100)}%`,
                  backgroundColor: isCompleted ? "#4CAF50" : "#8455EC",
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {goal.currentValue} / {goal.targetValue}
          </Text>
        </View>

        <Text style={styles.progressPercentage}>
          {Math.round(progress)}% concluído
        </Text>

        {!isCompleted && progress >= 100 && (
          <Button
            title="Marcar como Alcançada"
            onPress={() => handleCompleteGoal(goal)}
            icon="trophy"
            variant="primary"
          />
        )}
      </Card>
    );
  };

  if (loading) {
    return <Loading text="Carregando metas..." />;
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {goals.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="flag-outline" size={80} color="#E0E0E0" />
            <Text style={styles.emptyTitle}>Nenhuma meta ainda</Text>
            <Text style={styles.emptyText}>
              Criem metas juntos e alcancem objetivos incríveis!
            </Text>
            <Button
              title="Criar Primeira Meta"
              onPress={() => setModalVisible(true)}
              icon="add"
              style={{ marginTop: 20 }}
            />
          </View>
        ) : (
          goals.map(renderGoalCard)
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nova Meta</Text>

            <TextInput
              style={styles.input}
              placeholder="Título da meta"
              value={newGoalTitle}
              onChangeText={setNewGoalTitle}
              placeholderTextColor="#999"
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descrição (opcional)"
              value={newGoalDescription}
              onChangeText={setNewGoalDescription}
              multiline
              placeholderTextColor="#999"
            />

            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[
                  styles.typeOption,
                  newGoalType === "pontos" && styles.typeOptionActive,
                ]}
                onPress={() => setNewGoalType("pontos")}
              >
                <Ionicons
                  name="star"
                  size={20}
                  color={newGoalType === "pontos" ? "#8455EC" : "#999"}
                />
                <Text
                  style={[
                    styles.typeOptionText,
                    newGoalType === "pontos" && styles.typeOptionTextActive,
                  ]}
                >
                  Pontos
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeOption,
                  newGoalType === "tarefas" && styles.typeOptionActive,
                ]}
                onPress={() => setNewGoalType("tarefas")}
              >
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={newGoalType === "tarefas" ? "#8455EC" : "#999"}
                />
                <Text
                  style={[
                    styles.typeOptionText,
                    newGoalType === "tarefas" && styles.typeOptionTextActive,
                  ]}
                >
                  Tarefas
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeOption,
                  newGoalType === "missoes" && styles.typeOptionActive,
                ]}
                onPress={() => setNewGoalType("missoes")}
              >
                <Ionicons
                  name="rocket"
                  size={20}
                  color={newGoalType === "missoes" ? "#8455EC" : "#999"}
                />
                <Text
                  style={[
                    styles.typeOptionText,
                    newGoalType === "missoes" && styles.typeOptionTextActive,
                  ]}
                >
                  Missões
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.dailyCheckbox}
              onPress={() => setIsDaily(!isDaily)}
            >
              <Ionicons
                name={isDaily ? "checkbox" : "square-outline"}
                size={24}
                color={isDaily ? "#4CAF50" : "#999"}
              />
              <View style={styles.dailyCheckboxContent}>
                <Text style={styles.dailyCheckboxLabel}>Meta Diária</Text>
                <Text style={styles.dailyCheckboxDescription}>
                  Reseta automaticamente todo dia
                </Text>
              </View>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Meta a alcançar (número)"
              value={newGoalTarget}
              onChangeText={setNewGoalTarget}
              keyboardType="number-pad"
              placeholderTextColor="#999"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.createButton}
                onPress={handleCreateGoal}
              >
                <Text style={styles.createButtonText}>Criar Meta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  goalCard: {
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#8455EC15",
    borderRadius: 20,
  },
  typeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8455EC",
  },
  dailyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#E8F5E9",
    borderRadius: 20,
  },
  dailyBadgeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4CAF50",
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FFF9E6",
    borderRadius: 20,
  },
  completedText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFB800",
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  goalDescription: {
    fontSize: 15,
    color: "#666",
    lineHeight: 22,
    marginBottom: 16,
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#E0E0E0",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  progressPercentage: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#8455EC",
    marginBottom: 12,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#1A1A1A",
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  typeSelector: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  typeOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  typeOptionActive: {
    borderColor: "#8455EC",
    backgroundColor: "#8455EC15",
  },
  typeOptionText: {
    fontSize: 14,
    color: "#999",
    fontWeight: "600",
  },
  typeOptionTextActive: {
    color: "#8455EC",
  },
  dailyCheckbox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8F9FA",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  dailyCheckboxContent: {
    flex: 1,
  },
  dailyCheckboxLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  dailyCheckboxDescription: {
    fontSize: 13,
    color: "#666",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  createButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: "#8455EC",
    borderRadius: 12,
    alignItems: "center",
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF",
  },
});

