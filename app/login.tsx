import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity } from "react-native";
import {
    AuthDivider,
    AuthLayout,
    AuthLink,
    Button,
    Input,
} from "../components";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Erro", "Por favor, preencha todos os campos");
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
      router.replace("/");
    } catch (error: any) {
      let message = "Erro ao fazer login";
      if (error.code === "auth/invalid-credential") {
        message = "Email ou senha inválidos";
      } else if (error.code === "auth/user-not-found") {
        message = "Usuário não encontrado";
      } else if (error.code === "auth/wrong-password") {
        message = "Senha incorreta";
      } else if (error.code === "auth/invalid-email") {
        message = "Email inválido";
      }
      Alert.alert("Erro", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Login">
      <Input
        icon="mail-outline"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        containerStyle={styles.inputContainer}
      />

      <Input
        icon="lock-closed-outline"
        placeholder="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        containerStyle={styles.inputContainer}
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

      <TouchableOpacity
        style={styles.forgotPassword}
        onPress={() => router.push("/forgot-password")}
      >
        <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
      </TouchableOpacity>

      <Button
        title="Entrar"
        onPress={handleLogin}
        loading={loading}
        size="large"
        style={styles.loginButton}
      />

      <AuthDivider />

      <AuthLink
        text="Não tem conta?"
        boldText="Cadastre-se"
        onPress={() => router.push("/register")}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    marginBottom: 20,
  },
  eyeIcon: {
    padding: 4,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 32,
    marginTop: 8,
  },
  forgotPasswordText: {
    color: "#8455EC",
    fontSize: 14,
    fontWeight: "500",
  },
  loginButton: {
    marginTop: 8,
  },
});
