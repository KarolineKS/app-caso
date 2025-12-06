import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface AuthDividerProps {
  text?: string;
}

export default function AuthDivider({ text = "ou" }: AuthDividerProps) {
  return (
    <View style={styles.container}>
      <View style={styles.divider} />
      <Text style={styles.dividerText}>{text}</Text>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 32,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#E8E8E8",
  },
  dividerText: {
    marginHorizontal: 16,
    color: "#BBB",
    fontSize: 13,
    fontWeight: "400",
  },
});

