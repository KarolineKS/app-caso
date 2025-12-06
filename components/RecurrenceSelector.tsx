import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { TaskRecurrence } from "../types";

interface RecurrenceOption {
  value: TaskRecurrence;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const RECURRENCE_OPTIONS: RecurrenceOption[] = [
  { value: "unica", label: "Única", icon: "flash", color: "#8455EC" },
  { value: "diaria", label: "Diária", icon: "today", color: "#4CAF50" },
  { value: "semanal", label: "Semanal", icon: "calendar", color: "#FF9800" },
  {
    value: "mensal",
    label: "Mensal",
    icon: "calendar-outline",
    color: "#2196F3",
  },
];

interface RecurrenceSelectorProps {
  selectedRecurrence: TaskRecurrence;
  onSelect: (recurrence: TaskRecurrence) => void;
  label?: string;
  accessibilityLabel?: string;
}

const RecurrenceSelector = React.memo<RecurrenceSelectorProps>(
  function RecurrenceSelector({
    selectedRecurrence,
    onSelect,
    label = "Recorrência",
    accessibilityLabel,
  }) {
    const handleSelect = useCallback(
      (value: TaskRecurrence) => {
        onSelect(value);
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
          {RECURRENCE_OPTIONS.map((option) => {
            const isSelected = selectedRecurrence === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.button,
                  isSelected && styles.buttonActive,
                ]}
                onPress={() => handleSelect(option.value)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`${option.label} recurrence`}
                accessibilityState={{ selected: isSelected }}
              >
                <Ionicons
                  name={option.icon}
                  size={20}
                  color={isSelected ? option.color : "#999"}
                  accessibilityRole="none"
                />
                <Text
                  style={[
                    styles.buttonText,
                    isSelected && { color: option.color },
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }
);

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
    flexWrap: "wrap",
  },
  button: {
    flex: 1,
    minWidth: "45%",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    gap: 8,
  },
  buttonActive: {
    borderColor: "#8455EC",
    backgroundColor: "#F0EFFF",
  },
  buttonText: {
    fontSize: 13,
    color: "#999",
    fontWeight: "600",
  },
});

export default RecurrenceSelector;
