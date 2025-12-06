import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import React, { useState } from "react";
import {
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "../components/Button";
import { db } from "../config/firebase";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";
import { Mission, MISSION_DIFFICULTIES, MissionDifficulty } from "../types";

export default function CreateMission() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState<MissionDifficulty>("media");
  const [hasDeadline, setHasDeadline] = useState(false);
  const [days, setDays] = useState("7");
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const { couple, partner } = useCouple();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const selectedDifficulty = MISSION_DIFFICULTIES.find((d) => d.value === difficulty);

  const handleCreateMission = async () => {
    if (!title.trim()) {
      Alert.alert("Erro", "Digite um título para a missão");
      return;
    }

    if (!description.trim()) {
      Alert.alert("Erro", "Digite uma descrição da missão");
      return;
    }

    if (!user || !couple || !partner) {
      Alert.alert("Erro", "Dados não carregados");
      return;
    }

    setLoading(true);
    try {
      const missionData: Omit<Mission, "id"> = {
        coupleId: couple.id,
        title: title.trim(),
        description: description.trim(),
        difficulty,
        assignedBy: user.uid,
        assignedTo: partner.id,
        status: "pendente",
        points: selectedDifficulty?.basePoints || 50,
        deadline: hasDeadline
          ? Timestamp.fromDate(
              new Date(Date.now() + parseInt(days || "7") * 24 * 60 * 60 * 1000)
            )
          : undefined,
        createdAt: Timestamp.now(),
      };

      await addDoc(collection(db, "missions"), missionData);

      Alert.alert(
        "Missão Criada! 🎯",
        `Você atribuiu uma missão ${selectedDifficulty?.label.toLowerCase()} para ${partner.name}!`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error) {
      console.error("Error creating mission:", error);
      Alert.alert("Erro", "Não foi possível criar a missão");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#8455EC" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Criar Missão</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.headerContainer}>
          <Ionicons name="rocket" size={60} color="#8455EC" />
          <Text style={styles.subtitle}>
            Atribua uma missão especial para {partner?.name || "seu parceiro(a)"}
          </Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Título da Missão *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Preparar jantar romântico"
              value={title}
              onChangeText={setTitle}
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Descrição *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descreva os detalhes da missão..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Dificuldade</Text>
            <View style={styles.difficultyContainer}>
              {MISSION_DIFFICULTIES.map((diff) => (
                <TouchableOpacity
                  key={diff.value}
                  style={[
                    styles.difficultyOption,
                    difficulty === diff.value && {
                      borderColor: diff.color,
                      backgroundColor: `${diff.color}15`,
                    },
                  ]}
                  onPress={() => setDifficulty(diff.value)}
                >
                  <Ionicons
                    name={diff.icon as any}
                    size={24}
                    color={difficulty === diff.value ? diff.color : "#999"}
                  />
                  <Text
                    style={[
                      styles.difficultyLabel,
                      difficulty === diff.value && { color: diff.color },
                    ]}
                  >
                    {diff.label}
                  </Text>
                  <Text
                    style={[
                      styles.difficultyPoints,
                      difficulty === diff.value && { color: diff.color },
                    ]}
                  >
                    {diff.basePoints} pts
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.checkboxRow}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => setHasDeadline(!hasDeadline)}
              >
                <Ionicons
                  name={hasDeadline ? "checkbox" : "square-outline"}
                  size={24}
                  color={hasDeadline ? "#8455EC" : "#999"}
                />
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>Definir prazo</Text>
            </View>

            {hasDeadline && (
              <View style={styles.deadlineInput}>
                <Text style={styles.deadlineText}>Prazo em dias:</Text>
                <TextInput
                  style={styles.daysInput}
                  value={days}
                  onChangeText={setDays}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
            )}
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Resumo da Missão</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Para:</Text>
              <Text style={styles.summaryValue}>{partner?.name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Dificuldade:</Text>
              <Text style={[styles.summaryValue, { color: selectedDifficulty?.color }]}>
                {selectedDifficulty?.label}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Recompensa:</Text>
              <Text style={styles.summaryValue}>
                {selectedDifficulty?.basePoints} pontos
              </Text>
            </View>
            {hasDeadline && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Prazo:</Text>
                <Text style={styles.summaryValue}>{days} dias</Text>
              </View>
            )}
          </View>

          <Button
            title="Criar Missão"
            onPress={handleCreateMission}
            loading={loading}
            icon="rocket"
            size="large"
          />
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
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginTop: 8,
  },
  formContainer: {
    width: "100%",
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 8,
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
    textAlignVertical: "top",
  },
  difficultyContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  difficultyOption: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  difficultyLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
    marginTop: 8,
  },
  difficultyPoints: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxLabel: {
    fontSize: 16,
    color: "#1A1A1A",
  },
  deadlineInput: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  deadlineText: {
    fontSize: 16,
    color: "#1A1A1A",
    marginRight: 12,
  },
  daysInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#8455EC",
    textAlign: "center",
  },
  summaryCard: {
    backgroundColor: "#8455EC15",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: "#8455EC",
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8455EC",
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 15,
    color: "#666",
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
  },
});

