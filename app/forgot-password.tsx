import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet } from "react-native";
import { AuthLayout, AuthLink, Button, Input } from "../components";
import { useAuth } from "../contexts/AuthContext";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();
  const router = useRouter();

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert("Erro", "Por favor, digite seu email");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email);
      Alert.alert(
        "Email enviado!",
        "Enviamos um link para redefinir sua senha. Verifique sua caixa de entrada.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error: any) {
      let message = "Erro ao enviar email";
      if (error.code === "auth/user-not-found") {
        message = "Email não encontrado";
      } else if (error.code === "auth/invalid-email") {
        message = "Email inválido";
      } else if (error.code === "auth/too-many-requests") {
        message = "Muitas tentativas. Tente novamente mais tarde";
      }
      Alert.alert("Erro", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Recuperar Senha" showBackButton>
      <Input
        icon="mail-outline"
        placeholder="Digite seu email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />

      <Button
        title="Enviar Link de Recuperação"
        onPress={handleResetPassword}
        loading={loading}
        size="large"
        style={styles.sendButton}
        icon="mail"
      />

      <AuthLink
        text="Lembrou da senha?"
        boldText="Voltar ao login"
        onPress={() => router.back()}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  sendButton: {
    marginTop: 8,
    marginBottom: 24,
  },
});
