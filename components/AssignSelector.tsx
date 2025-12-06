import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useCouple } from "../contexts/CoupleContext";

interface AssignSelectorProps {
  selectedAssign: string; // "anyone", user.uid, ou partner.id
  onSelect: (assign: string) => void;
  label?: string;
  accessibilityLabel?: string;
}

const AssignSelector = React.memo<AssignSelectorProps>(function AssignSelector({
  selectedAssign,
  onSelect,
  label = "Atribuir a",
  accessibilityLabel,
}) {
  const { user } = useAuth();
  const { couple, userProfile, partner } = useCouple();

  const partnerId = useMemo(() => {
    if (partner?.id) return partner.id;
    if (couple?.members && couple.members.length === 2) {
      return couple.members.find((id) => id !== user?.uid) || null;
    }
    return null;
  }, [partner?.id, couple?.members, user?.uid]);

  const handleAnyonePress = useCallback(() => {
    onSelect("anyone");
  }, [onSelect]);

  const handleUserPress = useCallback(() => {
    if (user?.uid) {
      onSelect(user.uid);
    }
  }, [onSelect, user?.uid]);

  const handlePartnerPress = useCallback(() => {
    if (partnerId) {
      onSelect(partnerId);
    } else if (couple?.members && couple.members.length < 2) {
      Alert.alert(
        "Parceiro não encontrado",
        "Seu parceiro ainda não entrou no casal. Por enquanto, atribua a 'Qualquer um' ou 'Você'."
      );
    }
  }, [onSelect, partnerId, couple?.members]);

  const defaultAccessibilityLabel = useMemo(
    () => accessibilityLabel || `${label} selector`,
    [accessibilityLabel, label]
  );

  const isAnyoneSelected = selectedAssign === "anyone";
  const isUserSelected = selectedAssign === user?.uid;
  const isPartnerSelected = selectedAssign === partnerId;

  return (
    <View style={styles.container} accessibilityLabel={defaultAccessibilityLabel}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={[styles.button, isAnyoneSelected && styles.buttonActive]}
          onPress={handleAnyonePress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Assign to anyone"
          accessibilityState={{ selected: isAnyoneSelected }}
        >
          <Ionicons
            name="people"
            size={24}
            color={isAnyoneSelected ? "#8455EC" : "#999"}
            accessibilityRole="none"
          />
          <Text
            style={[
              styles.buttonText,
              isAnyoneSelected && styles.buttonTextActive,
            ]}
          >
            Qualquer um
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, isUserSelected && styles.buttonActive]}
          onPress={handleUserPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Assign to ${userProfile?.name || "you"}`}
          accessibilityState={{ selected: isUserSelected }}
        >
          <Ionicons
            name="person"
            size={24}
            color={isUserSelected ? "#8455EC" : "#999"}
            accessibilityRole="none"
          />
          <Text
            style={[
              styles.buttonText,
              isUserSelected && styles.buttonTextActive,
            ]}
          >
            {userProfile?.name || "Você"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            isPartnerSelected && styles.buttonActive,
            isPartnerSelected && {
              borderColor: "#FF6B9D",
              backgroundColor: "#FFF0F5",
            },
          ]}
          onPress={handlePartnerPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Assign to ${partner?.name || "partner"}`}
          accessibilityState={{ selected: isPartnerSelected }}
        >
          <Ionicons
            name="heart"
            size={24}
            color={isPartnerSelected ? "#FF6B9D" : "#999"}
            accessibilityRole="none"
          />
          <Text
            style={[
              styles.buttonText,
              isPartnerSelected && {
                color: "#FF6B9D",
                fontWeight: "600",
              },
            ]}
          >
            {partner?.name || "Parceiro(a)"}
          </Text>
        </TouchableOpacity>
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
    flexWrap: "wrap",
  },
  button: {
    flex: 1,
    minWidth: 100,
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  buttonActive: {
    borderColor: "#8455EC",
    backgroundColor: "#F0EFFF",
  },
  buttonText: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
    fontWeight: "600",
  },
  buttonTextActive: {
    color: "#8455EC",
  },
});

export default AssignSelector;
