import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";

interface FormHeaderProps {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  iconSize?: number;
  showLogo?: boolean;
  containerStyle?: ViewStyle;
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
}

export default function FormHeader({
  title,
  subtitle,
  icon,
  iconColor = "#8455EC",
  iconSize = 60,
  showLogo = false,
  containerStyle,
  titleStyle,
  subtitleStyle,
}: FormHeaderProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      {showLogo && (
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/images/logo-caso.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
      )}
      {icon && (
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={iconSize} color={iconColor} />
        </View>
      )}
      <Text style={[styles.title, titleStyle]}>{title}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 32,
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
  iconContainer: {
    marginBottom: 16,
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
});

