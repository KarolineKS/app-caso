import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Image, StyleSheet, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";

export default function Index() {
  const { user, loading: authLoading } = useAuth();
  const { couple, userProfile, loading: coupleLoading } = useCouple();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !coupleLoading) {
      if (!user) {
        router.replace("/login");
      } else if (couple) {
        router.replace("/(tabs)");
      } else {
        router.replace("/couple-setup");
      }
    }
  }, [user, couple, userProfile, authLoading, coupleLoading]);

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
