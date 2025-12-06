import { useRouter } from "expo-router";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import {
    AssignSelector,
    Button,
    CategorySelector,
    PageHeader,
    PointsSelector,
    RecurrenceSelector,
    ScreenWrapper,
} from "../components";
import { db } from "../config/firebase";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";
import { TaskCategory, TaskRecurrence } from "../types";

export default function AddTask() {
  const { couple } = useCouple();
  const { user } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory>("outros");
  const [assignedTo, setAssignedTo] = useState<string>("anyone");
  const [recurrence, setRecurrence] = useState<TaskRecurrence>("unica");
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
      let finalAssignedTo = null;

      if (assignedTo === "anyone") {
        finalAssignedTo = null;
      } else if (assignedTo && assignedTo !== "anyone") {
        finalAssignedTo = assignedTo;
      }

      await addDoc(collection(db, "tasks"), {
        coupleId: couple.id,
        title: title.trim(),
        description: description.trim() || null,
        category,
        assignedTo: finalAssignedTo,
        status: "pendente",
        points,
        recurrence,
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
    <ScreenWrapper
      contentContainerStyle={styles.scrollContent}
      scrollViewProps={{ contentContainerStyle: { paddingBottom: 40 } }}
    >
      <PageHeader title="Nova Tarefa" />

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
          title="Criar Tarefa"
          onPress={handleAddTask}
          loading={loading}
          icon="add-circle"
          size="large"
          style={styles.createButton}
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
  createButton: {
    marginTop: 32,
  },
});
