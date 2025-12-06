import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { TASK_CATEGORIES, TaskCategory } from "../types";

interface CategorySelectorProps {
  selectedCategory: TaskCategory;
  onSelect: (category: TaskCategory) => void;
  label?: string;
  accessibilityLabel?: string;
}

const CategorySelector = React.memo<CategorySelectorProps>(
  function CategorySelector({
    selectedCategory,
    onSelect,
    label = "Categoria",
    accessibilityLabel,
  }) {
    const handleSelect = useCallback(
      (category: TaskCategory) => {
        onSelect(category);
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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          {TASK_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.value;
            return (
              <TouchableOpacity
                key={cat.value}
                style={[
                  styles.button,
                  isSelected && {
                    backgroundColor: cat.color + "30",
                    borderColor: cat.color,
                  },
                ]}
                onPress={() => handleSelect(cat.value)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`${cat.label} category`}
                accessibilityState={{ selected: isSelected }}
              >
                <Ionicons
                  name={cat.icon as any}
                  size={24}
                  color={isSelected ? cat.color : "#999"}
                  accessibilityRole="none"
                />
                <Text
                  style={[
                    styles.buttonText,
                    isSelected && { color: cat.color },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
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
  scrollView: {
    marginBottom: 8,
  },
  scrollContent: {
    paddingRight: 12,
  },
  button: {
    alignItems: "center",
    padding: 12,
    marginRight: 12,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    minWidth: 80,
  },
  buttonText: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
    fontWeight: "600",
  },
});

export default CategorySelector;
