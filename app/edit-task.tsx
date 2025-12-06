import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, Timestamp, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import {
    AssignSelector,
    Button,
    CategorySelector,
    Loading,
    PageHeader,
    PointsSelector,
    RecurrenceSelector,
    ScreenWrapper,
} from "../components";
import { db } from "../config/firebase";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";
import { Task, TaskCategory, TaskRecurrence } from "../types";

export default function EditTask() {
  const { taskId } = useLocalSearchParams<{ taskId: string }>();
  const { couple } = useCouple();
  const { user } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory>("outros");
  const [assignedTo, setAssignedTo] = useState<string>("anyone");
  const [recurrence, setRecurrence] = useState<TaskRecurrence>("unica");
  const [points, setPoints] = useState(20);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTask();
  }, [taskId]);

  const loadTask = async () => {
    if (!taskId) {
      Alert.alert("Erro", "Tarefa não encontrada");
      router.back();
      return;
    }

    try {
      const taskRef = doc(db, "tasks", taskId);
      const taskSnap = await getDoc(taskRef);

      if (!taskSnap.exists()) {
        Alert.alert("Erro", "Tarefa não encontrada");
        router.back();
        return;
      }

      const taskData = taskSnap.data() as Task;

      setTitle(taskData.title);
      setDescription(taskData.description || "");
      setCategory(taskData.category);
      setPoints(taskData.points);
      setRecurrence(taskData.recurrence || "unica");

      if (!taskData.assignedTo) {
        setAssignedTo("anyone");
      } else {
        setAssignedTo(taskData.assignedTo);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error loading task:", error);
      Alert.alert("Erro", "Não foi possível carregar a tarefa");
      router.back();
    }
  };

  const handleUpdateTask = async () => {
    if (!title.trim()) {
      Alert.alert("Erro", "Por favor, dê um nome para a tarefa");
      return;
    }

    if (!taskId) return;

    setSaving(true);
    try {
      let finalAssignedTo = null;

      if (assignedTo === "anyone") {
        finalAssignedTo = null;
      } else if (assignedTo && assignedTo !== "anyone") {
        finalAssignedTo = assignedTo;
      }

      const taskRef = doc(db, "tasks", taskId);
      await updateDoc(taskRef, {
        title: title.trim(),
        description: description.trim() || null,
        category,
        assignedTo: finalAssignedTo,
        points,
        recurrence,
        updatedAt: Timestamp.now(),
      });

      Alert.alert("Sucesso!", "Tarefa atualizada com sucesso", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error("Error updating task:", error);
      Alert.alert("Erro", "Não foi possível atualizar a tarefa");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Loading
        message="Carregando tarefa..."
      />
    );
  }

  return (
    <ScreenWrapper
      contentContainerStyle={styles.scrollContent}
      scrollViewProps={{ contentContainerStyle: { paddingBottom: 40 } }}
    >
      <PageHeader title="Editar Tarefa" />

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

        <CategorySelector
          selectedCategory={category}
          onSelect={setCategory}
        />

        <AssignSelector selectedAssign={assignedTo} onSelect={setAssignedTo} />

        <RecurrenceSelector
          selectedRecurrence={recurrence}
          onSelect={setRecurrence}
        />

        <PointsSelector selectedPoints={points} onSelect={setPoints} />

        <Button
          title="Salvar Alterações"
          onPress={handleUpdateTask}
          loading={saving}
          icon="checkmark-circle"
          size="large"
          style={styles.updateButton}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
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
  updateButton: {
    marginTop: 32,
  },
});
