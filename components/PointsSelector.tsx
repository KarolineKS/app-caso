import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PointsSelectorProps {
  selectedPoints: number;
  onSelect: (points: number) => void;
  options?: number[];
  label?: string;
  accessibilityLabel?: string;
}

const PointsSelector = React.memo<PointsSelectorProps>(function PointsSelector({
  selectedPoints,
  onSelect,
  options = [10, 20, 50, 100],
  label = "Pontos",
  accessibilityLabel,
}) {
  const handleSelect = useCallback(
    (points: number) => {
      onSelect(points);
    },
    [onSelect]
  );

  const defaultAccessibilityLabel = useMemo(
    () => accessibilityLabel || `${label} selector`,
    [accessibilityLabel, label]
  );

  return (
    <View style={styles.container} accessibilityLabel={defaultAccessibilityLabel}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.optionsContainer}>
        {options.map((points) => {
          const isSelected = selectedPoints === points;
          return (
            <TouchableOpacity
              key={points}
              style={[
                styles.button,
                isSelected && styles.buttonActive,
              ]}
              onPress={() => handleSelect(points)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`${points} points`}
              accessibilityState={{ selected: isSelected }}
            >
              <Ionicons
                name="star"
                size={20}
                color={isSelected ? "#FFB800" : "#999"}
                accessibilityRole="none"
              />
              <Text
                style={[
                  styles.buttonText,
                  isSelected && styles.buttonTextActive,
                ]}
              >
                {points}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 12,
    marginTop: 16,
  },
  optionsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    gap: 6,
  },
  buttonActive: {
    borderColor: "#FFB800",
    backgroundColor: "#FFF9E6",
  },
  buttonText: {
    fontSize: 16,
    color: "#999",
    fontWeight: "bold",
  },
  buttonTextActive: {
    color: "#FFB800",
  },
});

export default PointsSelector;
