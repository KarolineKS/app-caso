import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    addDoc,
    collection,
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
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Loading from "../../components/Loading";
import { db } from "../../config/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useCouple } from "../../contexts/CoupleContext";
import { Task, TASK_CATEGORIES, TaskCategory } from "../../types";

export default function Home() {
  const { couple, userProfile, partner } = useCouple();
  const { user } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"todas" | "minhas" | "parceiro">(
    "todas"
  );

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

  const handleCompleteTask = async (task: Task) => {
    if (!user || !userProfile) return;

    try {
      const taskRef = doc(db, "tasks", task.id);
      await updateDoc(taskRef, {
        status: "concluida",
        completedAt: Timestamp.now(),
        completedBy: user.uid,
      });

      // Adicionar pontos ao usuário
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        points: increment(task.points),
      });

      // Registrar no histórico
      await addDoc(collection(db, "taskHistory"), {
        taskId: task.id,
        coupleId: couple!.id,
        completedBy: user.uid,
        completedAt: Timestamp.now(),
        points: task.points,
      });

      Alert.alert("Parabéns! 🎉", `Você ganhou ${task.points} pontos!`);
    } catch (error) {
      console.error("Error completing task:", error);
      Alert.alert("Erro", "Não foi possível concluir a tarefa");
    }
  };

  const handleUncompleteTask = async (task: Task) => {
    if (!user) return;

    try {
      const taskRef = doc(db, "tasks", task.id);
      await updateDoc(taskRef, {
        status: "pendente",
        completedAt: null,
        completedBy: null,
      });

      // Remover pontos
      if (task.completedBy) {
        const userRef = doc(db, "users", task.completedBy);
        await updateDoc(userRef, {
          points: increment(-task.points),
        });
      }
    } catch (error) {
      console.error("Error uncompleting task:", error);
      Alert.alert("Erro", "Não foi possível desfazer a tarefa");
    }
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
    if (filter === "minhas") return task.assignedTo === user?.uid;
    if (filter === "parceiro") return task.assignedTo === partner?.id;
    return true;
  });

  const renderTask = ({ item }: { item: Task }) => {
    const categoryInfo = getCategoryInfo(item.category);
    const isCompleted = item.status === "concluida";

    return (
      <TouchableOpacity
        style={[styles.taskCard, isCompleted && styles.taskCardCompleted]}
        onPress={() => {
          if (isCompleted) {
            handleUncompleteTask(item);
          } else {
            handleCompleteTask(item);
          }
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
});
