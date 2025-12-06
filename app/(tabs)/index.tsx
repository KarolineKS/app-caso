import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    increment,
    onSnapshot,
    query,
    Timestamp,
    updateDoc,
    where,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import Loading from "../../components/Loading";
import { db } from "../../config/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useCouple } from "../../contexts/CoupleContext";
import { Mission, Task, TASK_CATEGORIES, TaskCategory } from "../../types";

export default function Home() {
  const { couple, userProfile, partner } = useCouple();
  const { user } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"todas" | "minhas" | "parceiro">(
    "todas"
  );
  const [recurrenceFilter, setRecurrenceFilter] = useState<"todas" | "unica" | "diaria" | "semanal" | "mensal">("todas");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Contar missões pendentes
  const pendingMissionsCount = missions.filter(
    (m) => m.assignedTo === user?.uid && m.status === "pendente"
  ).length;

  useEffect(() => {
    if (!couple?.id) return;

    const tasksRef = collection(db, "tasks");
    const q = query(tasksRef, where("coupleId", "==", couple.id));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Task[];

      // Ordenar: pendentes primeiro, depois por data
      tasksData.sort((a, b) => {
        if (a.status === "concluida" && b.status !== "concluida") return 1;
        if (a.status !== "concluida" && b.status === "concluida") return -1;
        return b.createdAt.toMillis() - a.createdAt.toMillis();
      });

      setTasks(tasksData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [couple?.id]);

  // Carregar missões para contador de notificação
  useEffect(() => {
    if (!couple?.id) return;

    const missionsRef = collection(db, "missions");
    const q = query(missionsRef, where("coupleId", "==", couple.id));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const missionsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Mission[];
      setMissions(missionsData);
    });

    return () => unsubscribe();
  }, [couple?.id]);

  const handleCompleteTask = async (task: Task) => {
    if (!user || !userProfile) {
      Alert.alert("Erro", "Dados do usuário não carregados");
      return;
    }

    try {
      // 1. Atualizar status da tarefa
      const taskRef = doc(db, "tasks", task.id);
      await updateDoc(taskRef, {
        status: "concluida",
        completedAt: Timestamp.now(),
        completedBy: user.uid,
      });

      // 2. Adicionar pontos ao usuário
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        points: increment(task.points),
      });

      // 3. Registrar no histórico (opcional, não falha se der erro)
      try {
        await addDoc(collection(db, "taskHistory"), {
          taskId: task.id,
          coupleId: couple!.id,
          completedBy: user.uid,
          completedAt: Timestamp.now(),
          points: task.points,
        });
      } catch (historyError) {
      }

      Alert.alert("Parabéns! 🎉", `Você ganhou ${task.points} pontos!`);
    } catch (error: any) {
      console.error("Error completing task:", error);
      console.error("Error details:", error.message, error.code);
      Alert.alert(
        "Erro ao Concluir Tarefa", 
        error.message || "Não foi possível concluir a tarefa. Verifique sua conexão e tente novamente."
      );
    }
  };

  const handleUncompleteTask = async (task: Task) => {
    if (!user) {
      Alert.alert("Erro", "Usuário não autenticado");
      return;
    }

    try {
      // 1. Atualizar status da tarefa
      const taskRef = doc(db, "tasks", task.id);
      await updateDoc(taskRef, {
        status: "pendente",
        completedAt: null,
        completedBy: null,
      });

      // 2. Remover pontos
      if (task.completedBy) {
        const userRef = doc(db, "users", task.completedBy);
        await updateDoc(userRef, {
          points: increment(-task.points),
        });
      }

      Alert.alert("Tarefa Desfeita", "Os pontos foram removidos");
    } catch (error: any) {
      console.error("Error uncompleting task:", error);
      console.error("Error details:", error.message, error.code);
      Alert.alert(
        "Erro", 
        error.message || "Não foi possível desfazer a tarefa"
      );
    }
  };

  const handleDeleteTask = async (task: Task) => {
    Alert.alert(
      "Excluir Tarefa",
      `Tem certeza que deseja excluir "${task.title}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              // Se a tarefa está concluída, remover os pontos primeiro
              if (task.status === "concluida" && task.completedBy) {
                const userRef = doc(db, "users", task.completedBy);
                await updateDoc(userRef, {
                  points: increment(-task.points),
                });
              }

              // Excluir a tarefa
              const taskRef = doc(db, "tasks", task.id);
              await deleteDoc(taskRef);

              Alert.alert("Sucesso!", "Tarefa excluída com sucesso");
              setModalVisible(false);
            } catch (error: any) {
              console.error("Error deleting task:", error);
              Alert.alert(
                "Erro",
                error.message || "Não foi possível excluir a tarefa"
              );
            }
          },
        },
      ]
    );
  };

  const getCategoryInfo = (category: TaskCategory) => {
    return (
      TASK_CATEGORIES.find((c) => c.value === category) || TASK_CATEGORIES[7]
    );
  };

  const getAssignedName = (assignedTo?: string) => {
    if (!assignedTo) return "Qualquer um";
    if (assignedTo === user?.uid) return "Você";
    return partner?.name || "Parceiro(a)";
  };

  const getCompletedByName = (completedBy?: string) => {
    if (!completedBy) return "";
    if (completedBy === user?.uid) return "Você";
    return partner?.name || "Parceiro(a)";
  };

  const filteredTasks = tasks.filter((task) => {
    // Filtro por pessoa
    if (filter === "minhas" && task.assignedTo !== user?.uid) return false;
    if (filter === "parceiro" && task.assignedTo !== partner?.id) return false;
    
    // Filtro por recorrência
    if (recurrenceFilter !== "todas" && task.recurrence !== recurrenceFilter) return false;
    
    return true;
  });

  const renderTask = ({ item }: { item: Task }) => {
    const categoryInfo = getCategoryInfo(item.category);
    const isCompleted = item.status === "concluida";

    return (
      <TouchableOpacity
        style={[styles.taskCard, isCompleted && styles.taskCardCompleted]}
        onPress={() => {
          setSelectedTask(item);
          setModalVisible(true);
        }}
      >
        <View style={styles.taskHeader}>
          <View
            style={[
              styles.categoryBadge,
              { backgroundColor: categoryInfo.color + "20" },
            ]}
          >
            <Ionicons
              name={categoryInfo.icon as any}
              size={16}
              color={categoryInfo.color}
            />
            <Text style={[styles.categoryText, { color: categoryInfo.color }]}>
              {categoryInfo.label}
            </Text>
          </View>

          <View style={styles.pointsBadge}>
            <Ionicons name="star" size={14} color="#FFB800" />
            <Text style={styles.pointsText}>{item.points}</Text>
          </View>
        </View>

        <Text
          style={[styles.taskTitle, isCompleted && styles.taskTitleCompleted]}
        >
          {item.title}
        </Text>

        {item.description && (
          <Text style={styles.taskDescription}>{item.description}</Text>
        )}

        <View style={styles.taskFooter}>
          <View style={styles.assignedContainer}>
            <Ionicons name="person-outline" size={14} color="#666" />
            <Text style={styles.assignedText}>
              {getAssignedName(item.assignedTo)}
            </Text>
          </View>

          {isCompleted ? (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.completedText}>
                {getCompletedByName(item.completedBy)}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.completeButton}
              onPress={() => handleCompleteTask(item)}
            >
              <Ionicons name="checkmark" size={20} color="#FFF" />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <Loading message="Carregando tarefas..." showIcon={false} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "todas" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("todas")}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === "todas" && styles.filterButtonTextActive,
            ]}
          >
            Todas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "minhas" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("minhas")}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === "minhas" && styles.filterButtonTextActive,
            ]}
          >
            Minhas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "parceiro" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("parceiro")}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === "parceiro" && styles.filterButtonTextActive,
            ]}
          >
            {partner?.name || "Parceiro(a)"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filtro por Recorrência */}
      <View style={styles.recurrenceFilterContainer}>
        <Text style={styles.recurrenceFilterLabel}>Filtrar por:</Text>
        <View style={styles.recurrenceFilterButtons}>
          <TouchableOpacity
            style={[
              styles.recurrenceFilterButton,
              recurrenceFilter === "todas" && styles.recurrenceFilterButtonActive,
            ]}
            onPress={() => setRecurrenceFilter("todas")}
          >
            <Ionicons
              name="apps"
              size={16}
              color={recurrenceFilter === "todas" ? "#8455EC" : "#666"}
            />
            <Text
              style={[
                styles.recurrenceFilterText,
                recurrenceFilter === "todas" && styles.recurrenceFilterTextActive,
              ]}
            >
              Todas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.recurrenceFilterButton,
              recurrenceFilter === "diaria" && styles.recurrenceFilterButtonActive,
            ]}
            onPress={() => setRecurrenceFilter("diaria")}
          >
            <Ionicons
              name="today"
              size={16}
              color={recurrenceFilter === "diaria" ? "#4CAF50" : "#666"}
            />
            <Text
              style={[
                styles.recurrenceFilterText,
                recurrenceFilter === "diaria" && styles.recurrenceFilterTextActive,
                recurrenceFilter === "diaria" && { color: "#4CAF50" },
              ]}
            >
              Diárias
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.recurrenceFilterButton,
              recurrenceFilter === "semanal" && styles.recurrenceFilterButtonActive,
            ]}
            onPress={() => setRecurrenceFilter("semanal")}
          >
            <Ionicons
              name="calendar"
              size={16}
              color={recurrenceFilter === "semanal" ? "#FF9800" : "#666"}
            />
            <Text
              style={[
                styles.recurrenceFilterText,
                recurrenceFilter === "semanal" && styles.recurrenceFilterTextActive,
                recurrenceFilter === "semanal" && { color: "#FF9800" },
              ]}
            >
              Semanais
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.recurrenceFilterButton,
              recurrenceFilter === "mensal" && styles.recurrenceFilterButtonActive,
            ]}
            onPress={() => setRecurrenceFilter("mensal")}
          >
            <Ionicons
              name="calendar-outline"
              size={16}
              color={recurrenceFilter === "mensal" ? "#2196F3" : "#666"}
            />
            <Text
              style={[
                styles.recurrenceFilterText,
                recurrenceFilter === "mensal" && styles.recurrenceFilterTextActive,
                recurrenceFilter === "mensal" && { color: "#2196F3" },
              ]}
            >
              Mensais
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.recurrenceFilterButton,
              recurrenceFilter === "unica" && styles.recurrenceFilterButtonActive,
            ]}
            onPress={() => setRecurrenceFilter("unica")}
          >
            <Ionicons
              name="flash"
              size={16}
              color={recurrenceFilter === "unica" ? "#8455EC" : "#666"}
            />
            <Text
              style={[
                styles.recurrenceFilterText,
                recurrenceFilter === "unica" && styles.recurrenceFilterTextActive,
              ]}
            >
              Únicas
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {filteredTasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="checkmark-done-circle" size={80} color="#E0E0E0" />
          <Text style={styles.emptyTitle}>Nenhuma tarefa</Text>
          <Text style={styles.emptySubtitle}>
            Adicione uma tarefa usando o botão abaixo!
          </Text>
          <Text style={{ marginTop: 8, fontSize: 12, color: "#999" }}>
            Casal: {couple?.name || "Carregando..."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/add-task" as any)}
      >
        <Ionicons name="add" size={32} color="#FFF" />
      </TouchableOpacity>

      {/* Modal de Detalhes da Tarefa */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedTask && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedTask.title}</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={28} color="#666" />
                  </TouchableOpacity>
                </View>

                {selectedTask.description && (
                  <Text style={styles.modalDescription}>
                    {selectedTask.description}
                  </Text>
                )}

                <View style={styles.modalInfo}>
                  <View style={styles.modalInfoRow}>
                    <Ionicons
                      name={getCategoryInfo(selectedTask.category).icon as any}
                      size={20}
                      color={getCategoryInfo(selectedTask.category).color}
                    />
                    <Text style={styles.modalInfoText}>
                      {getCategoryInfo(selectedTask.category).label}
                    </Text>
                  </View>

                  <View style={styles.modalInfoRow}>
                    <Ionicons name="person" size={20} color="#666" />
                    <Text style={styles.modalInfoText}>
                      Atribuída a: {getAssignedName(selectedTask.assignedTo)}
                    </Text>
                  </View>

                  <View style={styles.modalInfoRow}>
                    <Ionicons name="star" size={20} color="#FFB800" />
                    <Text style={styles.modalInfoText}>
                      {selectedTask.points} pontos
                    </Text>
                  </View>

                  {selectedTask.status === "concluida" && (
                    <View style={styles.modalInfoRow}>
                      <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                      <Text style={styles.modalInfoText}>
                        Concluída por {getCompletedByName(selectedTask.completedBy)}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.modalActions}>
                  {selectedTask.status === "concluida" ? (
                    <TouchableOpacity
                      style={styles.modalButtonSecondary}
                      onPress={() => {
                        handleUncompleteTask(selectedTask);
                        setModalVisible(false);
                      }}
                    >
                      <Ionicons name="refresh" size={20} color="#FF6B9D" />
                      <Text style={styles.modalButtonSecondaryText}>
                        Desfazer
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.modalButtonPrimary}
                      onPress={() => {
                        handleCompleteTask(selectedTask);
                        setModalVisible(false);
                      }}
                    >
                      <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                      <Text style={styles.modalButtonPrimaryText}>
                        Marcar como Concluída
                      </Text>
                    </TouchableOpacity>
                  )}

                  {/* Botões de Editar e Excluir */}
                  <View style={styles.modalSecondaryActions}>
                    <TouchableOpacity
                      style={styles.modalButtonEdit}
                      onPress={() => {
                        setModalVisible(false);
                        router.push(`/edit-task?taskId=${selectedTask.id}` as any);
                      }}
                    >
                      <Ionicons name="create-outline" size={20} color="#8455EC" />
                      <Text style={styles.modalButtonEditText}>Editar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.modalButtonDelete}
                      onPress={() => handleDeleteTask(selectedTask)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#F44336" />
                      <Text style={styles.modalButtonDeleteText}>Excluir</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  filterContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#FFF",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  filterButtonActive: {
    backgroundColor: "#8455EC",
    borderColor: "#8455EC",
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  filterButtonTextActive: {
    color: "#FFF",
  },
  recurrenceFilterContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  recurrenceFilterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 12,
  },
  recurrenceFilterButtons: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  recurrenceFilterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#FFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  recurrenceFilterButtonActive: {
    borderColor: "#8455EC",
    backgroundColor: "#F0EFFF",
  },
  recurrenceFilterText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  recurrenceFilterTextActive: {
    color: "#8455EC",
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  taskCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  taskCardCompleted: {
    opacity: 0.7,
    backgroundColor: "#F8F9FA",
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pointsText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFB800",
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  taskTitleCompleted: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  taskDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  assignedContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  assignedText: {
    fontSize: 12,
    color: "#666",
  },
  completeButton: {
    backgroundColor: "#4CAF50",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  completedText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "600",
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
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#8455EC",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#8455EC",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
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
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  modalTitle: {
    flex: 1,
    fontSize: 24,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginRight: 16,
  },
  modalDescription: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
    marginBottom: 24,
  },
  modalInfo: {
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 12,
  },
  modalInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalInfoText: {
    fontSize: 15,
    color: "#1A1A1A",
  },
  modalActions: {
    gap: 12,
  },
  modalButtonPrimary: {
    flexDirection: "row",
    backgroundColor: "#8455EC",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  modalButtonPrimaryText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF",
  },
  modalButtonSecondary: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: "#FF6B9D",
  },
  modalButtonSecondaryText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FF6B9D",
  },
  modalSecondaryActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  modalButtonEdit: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#FFF",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#8455EC",
  },
  modalButtonEditText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#8455EC",
  },
  modalButtonDelete: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#FFF",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#F44336",
  },
  modalButtonDeleteText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#F44336",
  },
});
