import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Image, StyleSheet, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";

export default function Index() {
  const { user, loading: authLoading } = useAuth();
  const { couple, loading: coupleLoading } = useCouple();
  const router = useRouter();

  useEffect(() => {
    console.log("Navigation check:", {
      authLoading,
      coupleLoading,
      user: !!user,
      couple: !!couple,
    });
    
    if (!authLoading && !coupleLoading) {
      if (!user) {
        console.log("No user, redirecting to login");
        router.replace("/login");
      } else if (!couple) {
        console.log("No couple, redirecting to couple-setup");
        router.replace("/couple-setup");
      } else {
        console.log("Has couple, redirecting to tabs");
        router.replace("/(tabs)");
      }
    }
  }, [user, couple, authLoading, coupleLoading]);

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/logo-caso.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <ActivityIndicator size="large" color="#8455EC" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: 40,
  },
  loader: {
    marginTop: 20,
  },
});
