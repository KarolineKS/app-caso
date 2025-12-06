import React from "react";
import { StyleSheet, Text, TextStyle, TouchableOpacity } from "react-native";

interface AuthLinkProps {
  text: string;
  boldText: string;
  onPress: () => void;
  textStyle?: TextStyle;
  boldTextStyle?: TextStyle;
}

export default function AuthLink({
  text,
  boldText,
  onPress,
  textStyle,
  boldTextStyle,
}: AuthLinkProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Text style={[styles.text, textStyle]}>
        {text}{" "}
        <Text style={[styles.boldText, boldTextStyle]}>{boldText}</Text>
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 12,
  },
  text: {
    color: "#666",
    fontSize: 15,
    fontWeight: "400",
  },
  boldText: {
    color: "#8455EC",
    fontWeight: "600",
  },
});

