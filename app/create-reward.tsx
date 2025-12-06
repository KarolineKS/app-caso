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
import { Reward } from "../types";

export default function CreateReward() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cost, setCost] = useState("");
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const { couple } = useCouple();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const suggestedCosts = [50, 100, 200, 500];

  const handleCreateReward = async () => {
    if (!title.trim()) {
      Alert.alert("Erro", "Digite um título para a recompensa");
      return;
    }

    if (!cost || parseInt(cost) <= 0) {
      Alert.alert("Erro", "Digite um custo válido");
      return;
    }

    if (!user || !couple) {
      Alert.alert("Erro", "Dados não carregados");
      return;
    }

    setLoading(true);
    try {
      const rewardData: Omit<Reward, "id"> = {
        coupleId: couple.id,
        title: title.trim(),
        description: description.trim() || "",
        type: "experiencia",
        icon: "gift",
        pointsCost: parseInt(cost),
        createdBy: user.uid,
        status: "disponivel",
        createdAt: Timestamp.now(),
      };

      await addDoc(collection(db, "rewards"), rewardData);

      Alert.alert("Recompensa Criada! 🎁", "A recompensa está disponível para resgate!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error("Error creating reward:", error);
      Alert.alert("Erro", "Não foi possível criar a recompensa");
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
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#8455EC" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Recompensa</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.headerContainer}>
          <Ionicons name="gift" size={60} color="#FF6B9D" />
          <Text style={styles.subtitle}>
            Crie uma recompensa que pode ser resgatada com pontos
          </Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Título da Recompensa *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Escolher o filme da noite"
              value={title}
              onChangeText={setTitle}
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Descrição (opcional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descreva a recompensa..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Custo em Pontos *</Text>
            <View style={styles.costSuggestions}>
              {suggestedCosts.map((suggestedCost) => (
                <TouchableOpacity
                  key={suggestedCost}
                  style={[
                    styles.costButton,
                    cost === suggestedCost.toString() && styles.costButtonActive,
                  ]}
                  onPress={() => setCost(suggestedCost.toString())}
                >
                  <Ionicons
                    name="star"
                    size={16}
                    color={
                      cost === suggestedCost.toString() ? "#FFB800" : "#999"
                    }
                  />
                  <Text
                    style={[
                      styles.costButtonText,
                      cost === suggestedCost.toString() && styles.costButtonTextActive,
                    ]}
                  >
                    {suggestedCost}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.orText}>ou digite um valor personalizado:</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o custo"
              value={cost}
              onChangeText={setCost}
              keyboardType="number-pad"
              placeholderTextColor="#999"
            />
          </View>

          {title && cost && parseInt(cost) > 0 && (
            <View style={styles.previewCard}>
              <Text style={styles.previewTitle}>Prévia da Recompensa</Text>
              <View style={styles.previewContent}>
                <Ionicons name="gift" size={32} color="#FF6B9D" />
                <View style={styles.previewInfo}>
                  <Text style={styles.previewRewardTitle}>{title}</Text>
                  {description && (
                    <Text style={styles.previewDescription}>{description}</Text>
                  )}
                  <View style={styles.previewCost}>
                    <Ionicons name="star" size={16} color="#FFB800" />
                    <Text style={styles.previewCostText}>{cost} pontos</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          <Button
            title="Criar Recompensa"
            onPress={handleCreateReward}
            loading={loading}
            icon="gift"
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
    marginTop: 16,
    paddingHorizontal: 20,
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
    height: 80,
    textAlignVertical: "top",
  },
  costSuggestions: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  costButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    backgroundColor: "#FFF",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  costButtonActive: {
    borderColor: "#FFB800",
    backgroundColor: "#FFF9E6",
  },
  costButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999",
  },
  costButtonTextActive: {
    color: "#FFB800",
  },
  orText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 12,
  },
  previewCard: {
    backgroundColor: "#FFF0F5",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: "#FF6B9D",
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF6B9D",
    marginBottom: 16,
  },
  previewContent: {
    flexDirection: "row",
    gap: 16,
  },
  previewInfo: {
    flex: 1,
  },
  previewRewardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  previewDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  previewCost: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  previewCostText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFB800",
  },
});

