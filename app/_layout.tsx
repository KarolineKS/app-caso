import { Stack } from "expo-router";
import { AuthProvider } from "../contexts/AuthContext";
import { CoupleProvider } from "../contexts/CoupleContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CoupleProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen name="couple-setup" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </CoupleProvider>
    </AuthProvider>
  );
}
