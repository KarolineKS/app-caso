import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    View,
    ViewStyle,
} from "react-native";

interface LoadingProps {
  message?: string;
  size?: "small" | "large";
  color?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  showIcon?: boolean;
  iconColor?: string;
}

export default function Loading({
  message = "Carregando...",
  size = "large",
  color = "#8455EC",
  style,
  textStyle,
  showIcon = false,
  iconColor = "#8455EC",
}: LoadingProps) {
  return (
    <View style={[styles.container, style]}>
      {showIcon && (
        <View style={styles.iconContainer}>
          <Ionicons name="heart" size={60} color={iconColor} />
        </View>
      )}
      
      <ActivityIndicator 
        size={size} 
        color={color} 
        style={styles.spinner}
      />
      
      {message && (
        <Text style={[styles.message, textStyle]}>
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  iconContainer: {
    marginBottom: 20,
  },
  spinner: {
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});

