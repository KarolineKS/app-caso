import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
    AuthDivider,
    AuthLayout,
    AuthLink,
    Button,
    Input,
} from "../components";
import { useAuth } from "../contexts/AuthContext";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert("Erro", "Por favor, preencha todos os campos");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Erro", "As senhas não coincidem");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Erro", "A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password);
      Alert.alert("Sucesso", "Conta criada com sucesso!", [
        { text: "OK", onPress: () => router.replace("/") },
      ]);
    } catch (error: any) {
      let message = "Erro ao criar conta";
      if (error.code === "auth/email-already-in-use") {
        message = "Este email já está em uso";
      } else if (error.code === "auth/invalid-email") {
        message = "Email inválido";
      } else if (error.code === "auth/weak-password") {
        message = "Senha muito fraca";
      }
      Alert.alert("Erro", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Cadastro">
      <Input
        icon="mail-outline"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />

      <Input
        icon="lock-closed-outline"
        placeholder="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        rightIcon={
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#999"
            />
          </TouchableOpacity>
        }
      />

      <Input
        icon="lock-closed-outline"
        placeholder="Confirmar Senha"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry={!showConfirmPassword}
        autoCapitalize="none"
        rightIcon={
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#999"
            />
          </TouchableOpacity>
        }
      />

      <View style={styles.passwordRequirements}>
        <Text style={styles.requirementText}>Mínimo de 6 caracteres</Text>
      </View>

      <Button
        title="Criar Conta"
        onPress={handleRegister}
        loading={loading}
        size="large"
        style={styles.registerButton}
      />

      <AuthDivider />

      <AuthLink
        text="Já tem conta?"
        boldText="Entre aqui"
        onPress={() => router.back()}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  eyeIcon: {
    padding: 4,
  },
  passwordRequirements: {
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  requirementText: {
    color: "#999",
    fontSize: 13,
    fontWeight: "400",
  },
  registerButton: {
    marginTop: 4,
  },
});
