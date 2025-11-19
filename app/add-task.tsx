import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { db } from "../config/firebase";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";
import { TASK_CATEGORIES, TaskCategory } from "../types";

export default function AddTask() {
  const { couple, userProfile, partner } = useCouple();
  const { user } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory>("outros");
  const [assignedTo, setAssignedTo] = useState<string | undefined>(undefined);
  const [points, setPoints] = useState(20);
  const [loading, setLoading] = useState(false);

  const handleAddTask = async () => {
    if (!title.trim()) {
      Alert.alert("Erro", "Por favor, dê um nome para a tarefa");
      return;
    }

    if (!couple || !user) return;

    setLoading(true);
    try {
      await addDoc(collection(db, "tasks"), {
        coupleId: couple.id,
        title: title.trim(),
        description: description.trim() || null,
        category,
        assignedTo: assignedTo || null,
        status: "pendente",
        points,
        recurrence: "unica",
        createdBy: user.uid,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      Alert.alert("Sucesso!", "Tarefa criada com sucesso", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error("Error adding task:", error);
      Alert.alert("Erro", "Não foi possível criar a tarefa");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#8455EC" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nova Tarefa</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Nome da Tarefa *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Lavar a louça"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Descrição (opcional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Adicione detalhes sobre a tarefa..."
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />

          <Text style={styles.label}>Categoria</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScroll}
          >
            {TASK_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.value}
                style={[
                  styles.categoryButton,
                  category === cat.value && {
                    backgroundColor: cat.color + "30",
                    borderColor: cat.color,
                  },
                ]}
                onPress={() => setCategory(cat.value)}
              >
                <Ionicons
                  name={cat.icon as any}
                  size={24}
                  color={category === cat.value ? cat.color : "#999"}
                />
                <Text
                  style={[
                    styles.categoryButtonText,
                    category === cat.value && { color: cat.color },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Atribuir a</Text>
          <View style={styles.assignContainer}>
            <TouchableOpacity
              style={[
                styles.assignButton,
                !assignedTo && styles.assignButtonActive,
              ]}
              onPress={() => setAssignedTo(undefined)}
            >
              <Ionicons
                name="people"
                size={24}
                color={!assignedTo ? "#8455EC" : "#999"}
              />
              <Text
                style={[
                  styles.assignButtonText,
                  !assignedTo && styles.assignButtonTextActive,
                ]}
              >
                Qualquer um
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.assignButton,
                assignedTo === user?.uid && styles.assignButtonActive,
              ]}
              onPress={() => setAssignedTo(user?.uid)}
            >
              <Ionicons
                name="person"
                size={24}
                color={assignedTo === user?.uid ? "#8455EC" : "#999"}
              />
              <Text
                style={[
                  styles.assignButtonText,
                  assignedTo === user?.uid && styles.assignButtonTextActive,
                ]}
              >
                {userProfile?.name || "Você"}
              </Text>
            </TouchableOpacity>

            {partner && (
              <TouchableOpacity
                style={[
                  styles.assignButton,
                  assignedTo === partner.id && styles.assignButtonActive,
                ]}
                onPress={() => setAssignedTo(partner.id)}
              >
                <Ionicons
                  name="heart"
                  size={24}
                  color={assignedTo === partner.id ? "#FF6B9D" : "#999"}
                />
                <Text
                  style={[
                    styles.assignButtonText,
                    assignedTo === partner.id && styles.assignButtonTextActive,
                  ]}
                >
                  {partner.name}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.label}>Pontos</Text>
          <View style={styles.pointsContainer}>
            {[10, 20, 50, 100].map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.pointButton,
                  points === p && styles.pointButtonActive,
                ]}
                onPress={() => setPoints(p)}
              >
                <Ionicons
                  name="star"
                  size={20}
                  color={points === p ? "#FFB800" : "#999"}
                />
                <Text
                  style={[
                    styles.pointButtonText,
                    points === p && styles.pointButtonTextActive,
                  ]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.createButton,
              loading && styles.createButtonDisabled,
            ]}
            onPress={handleAddTask}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="add-circle" size={24} color="#FFF" />
                <Text style={styles.createButtonText}>Criar Tarefa</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingTop: 60,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A1A",
  },
  formContainer: {
    padding: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 12,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  textArea: {
    height: 100,
    paddingTop: 16,
  },
  categoriesScroll: {
    marginBottom: 8,
  },
  categoryButton: {
    alignItems: "center",
    padding: 12,
    marginRight: 12,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    minWidth: 80,
  },
  categoryButtonText: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
    fontWeight: "600",
  },
  assignContainer: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  assignButton: {
    flex: 1,
    minWidth: 100,
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  assignButtonActive: {
    borderColor: "#8455EC",
    backgroundColor: "#F0EFFF",
  },
  assignButtonText: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
    fontWeight: "600",
  },
  assignButtonTextActive: {
    color: "#8455EC",
  },
  pointsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  pointButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    gap: 6,
  },
  pointButtonActive: {
    borderColor: "#FFB800",
    backgroundColor: "#FFF9E6",
  },
  pointButtonText: {
    fontSize: 16,
    color: "#999",
    fontWeight: "bold",
  },
  pointButtonTextActive: {
    color: "#FFB800",
  },
  createButton: {
    flexDirection: "row",
    backgroundColor: "#8455EC",
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginTop: 32,
    shadowColor: "#8455EC",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  createButtonDisabled: {
    opacity: 0.7,
  },
  createButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
