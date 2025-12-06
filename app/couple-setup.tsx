import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";

export default function CoupleSetup() {
  const [mode, setMode] = useState<"choose" | "create" | "join">("choose");
  const [coupleName, setCoupleName] = useState("");
  const [userName, setUserName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [loading, setLoading] = useState(false);

  const { createCouple, joinCouple, couple, userProfile } = useCouple();
  const { logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Se já tem um casal carregado, redirecionar
  React.useEffect(() => {
    if (couple) {
      router.replace("/(tabs)");
    }
  }, [couple]);

  const handleLogout = async () => {
    Alert.alert(
      "Sair",
      "Deseja fazer logout?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            try {
              await logout();
              router.replace("/login");
            } catch (error) {
              Alert.alert("Erro", "Não foi possível fazer logout");
            }
          },
        },
      ]
    );
  };

  const handleCreateCouple = async () => {
    if (!coupleName.trim() || !userName.trim()) {
      Alert.alert("Erro", "Preencha todos os campos");
      return;
    }

    setLoading(true);
    try {
      const code = await createCouple(coupleName, userName);
      setGeneratedCode(code);
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Erro ao criar casal");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCouple = async () => {
    if (!inviteCode.trim() || !userName.trim()) {
      Alert.alert("Erro", "Preencha todos os campos");
      return;
    }

    setLoading(true);
    try {
      await joinCouple(inviteCode.toUpperCase(), userName);
      Alert.alert("Sucesso!", "Você entrou no casal!", [
        { text: "OK", onPress: () => router.replace("/(tabs)") },
      ]);
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Erro ao entrar no casal");
    } finally {
      setLoading(false);
    }
  };

  if (generatedCode) {
    return (
      <View style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
          </View>

          <Text style={styles.successTitle}>Casal Criado!</Text>
          <Text style={styles.successSubtitle}>
            Compartilhe o código abaixo com seu parceiro(a):
          </Text>

          <View style={styles.codeContainer}>
            <Text style={styles.codeText}>{generatedCode}</Text>
          </View>

          <Button
            title="Continuar"
            onPress={() => router.replace("/(tabs)")}
            size="large"
          />
        </View>
      </View>
    );
  }

  // Se o usuário já tem coupleId mas o casal não carregou (erro de permissão)
  if (mode === "choose" && userProfile?.coupleId && !couple) {
    return (
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
            <Text style={styles.logoutText}>Sair</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerContainer}>
            <View style={styles.logoContainer}>
              <Image
                source={require("../assets/images/logo-caso.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.errorIcon}>
              <Ionicons name="warning" size={60} color="#FF9500" />
            </View>
            <Text style={styles.title}>Ops! Há um problema</Text>
            <Text style={styles.subtitle}>
              Você já faz parte de um casal, mas não conseguimos carregá-lo.
            </Text>
            <Text style={[styles.subtitle, { marginTop: 16, fontSize: 15 }]}>
              Possíveis soluções:
            </Text>
          </View>

          <View style={styles.solutionsContainer}>
            <View style={styles.solutionItem}>
              <Ionicons name="refresh-circle-outline" size={24} color="#8455EC" />
              <Text style={styles.solutionText}>
                1. Tente fazer logout e login novamente
              </Text>
            </View>
            <View style={styles.solutionItem}>
              <Ionicons name="settings-outline" size={24} color="#8455EC" />
              <Text style={styles.solutionText}>
                2. Verifique se as regras do Firebase estão configuradas corretamente
              </Text>
            </View>
            <View style={styles.solutionItem}>
              <Ionicons name="bug-outline" size={24} color="#8455EC" />
              <Text style={styles.solutionText}>
                3. Consulte o arquivo FIREBASE_SETUP.md para instruções
              </Text>
            </View>
          </View>

          <Button
            title="Tentar Novamente"
            onPress={() => router.replace("/")}
            icon="refresh-outline"
            size="large"
          />
        </ScrollView>
      </View>
    );
  }

  if (mode === "choose") {
    return (
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
            <Text style={styles.logoutText}>Sair</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerContainer}>
            <View style={styles.logoContainer}>
              <Image
                source={require("../assets/images/logo-caso.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>Bem-vindo ao Casô!</Text>
            <Text style={styles.subtitle}>
              Gerenciem juntos as tarefas de casa
            </Text>
          </View>

          <Card style={styles.optionCard} onPress={() => setMode("create")}>
            <View style={[styles.optionIcon, { backgroundColor: "#F0EFFF" }]}>
              <Ionicons name="add-circle" size={40} color="#8455EC" />
            </View>
            <Text style={styles.optionTitle}>Criar um Casal</Text>
            <Text style={styles.optionDescription}>
              Comece uma nova jornada juntos
            </Text>
          </Card>

          <Card style={styles.optionCard} onPress={() => setMode("join")}>
            <View style={[styles.optionIcon, { backgroundColor: "#FFF0F5" }]}>
              <Ionicons name="people" size={40} color="#FF6B9D" />
            </View>
            <Text style={styles.optionTitle}>Entrar em um Casal</Text>
            <Text style={styles.optionDescription}>
              Use o código de convite do seu parceiro(a)
            </Text>
          </Card>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            setMode("choose");
            setCoupleName("");
            setUserName("");
            setInviteCode("");
          }}
        >
          <Ionicons name="arrow-back" size={24} color="#8455EC" />
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>

        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/images/logo-caso.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>
            {mode === "create" ? "Criar Casal" : "Entrar no Casal"}
          </Text>
          <Text style={styles.subtitle}>
            {mode === "create"
              ? "Vamos começar a organizar as tarefas juntos!"
              : "Use o código que seu parceiro(a) compartilhou"}
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Input
            icon="person-outline"
            placeholder="Seu nome"
            value={userName}
            onChangeText={setUserName}
          />

          {mode === "create" ? (
            <>
              <Input
                icon="heart-outline"
                placeholder="Nome do casal (ex: João & Maria)"
                value={coupleName}
                onChangeText={setCoupleName}
              />

              <Button
                title="Criar Casal"
                onPress={handleCreateCouple}
                loading={loading}
                icon="add-circle-outline"
                size="large"
              />
            </>
          ) : (
            <>
              <Input
                icon="key-outline"
                placeholder="Código de convite"
                value={inviteCode}
                onChangeText={(text) => setInviteCode(text.toUpperCase())}
                autoCapitalize="characters"
                maxLength={6}
              />

              <Button
                title="Entrar"
                onPress={handleJoinCouple}
                loading={loading}
                icon="enter-outline"
                size="large"
              />
            </>
          )}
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
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
    zIndex: 10,
    backgroundColor: "#F8F9FA",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#FFF",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    color: "#FF3B30",
    fontSize: 14,
    fontWeight: "600",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 32,
    justifyContent: "center",
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 180,
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 17,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  optionCard: {
    padding: 24,
    marginBottom: 16,
    alignItems: "center",
  },
  optionIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  optionDescription: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "#8455EC",
    marginLeft: 8,
    fontWeight: "600",
  },
  formContainer: {
    width: "100%",
  },
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  successIcon: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 12,
  },
  successSubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 32,
  },
  codeContainer: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  codeText: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#8455EC",
    letterSpacing: 8,
  },
  errorIcon: {
    marginBottom: 16,
    marginTop: 16,
  },
  solutionsContainer: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    gap: 16,
  },
  solutionItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  solutionText: {
    flex: 1,
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
  },
});
