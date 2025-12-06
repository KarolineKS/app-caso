import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { TASK_CATEGORIES, Task } from "../types";

interface TaskCardProps {
  task: Task;
  onPress: (task: Task) => void;
  onComplete?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  userName?: string;
  partnerName?: string;
  userId?: string;
  partnerId?: string;
}

const TaskCard = React.memo<TaskCardProps>(function TaskCard({
  task,
  onPress,
  onComplete,
  onDelete,
  userName = "Você",
  partnerName = "Parceiro(a)",
  userId,
  partnerId,
}) {
  const categoryInfo = useMemo(() => {
    return (
      TASK_CATEGORIES.find((c) => c.value === task.category) ||
      TASK_CATEGORIES[TASK_CATEGORIES.length - 1]
    );
  }, [task.category]);

  const isCompleted = useMemo(() => {
    return task.status === "concluida";
  }, [task.status]);

  const assignedName = useMemo(() => {
    if (!task.assignedTo) return "Qualquer um";
    if (task.assignedTo === userId) return userName;
    return partnerName;
  }, [task.assignedTo, userId, userName, partnerName]);

  const completedByName = useMemo(() => {
    if (!task.completedBy) return "";
    if (task.completedBy === userId) return userName;
    return partnerName;
  }, [task.completedBy, userId, userName, partnerName]);

  const handlePress = useCallback(() => {
    onPress(task);
  }, [onPress, task]);

  const handleComplete = useCallback(
    (e: any) => {
      e?.stopPropagation();
      onComplete?.(task);
    },
    [onComplete, task]
  );

  const handleDelete = useCallback(
    (e: any) => {
      e?.stopPropagation();
      onDelete?.(task);
    },
    [onDelete, task]
  );

  const accessibilityLabel = useMemo(() => {
    return `${task.title}, ${categoryInfo.label} category, ${task.points} points, assigned to ${assignedName}`;
  }, [task.title, categoryInfo.label, task.points, assignedName]);

  return (
    <TouchableOpacity
      style={[styles.taskCard, isCompleted && styles.taskCardCompleted]}
      onPress={handlePress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: false }}
    >
      <View style={styles.taskHeader}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: categoryInfo.color + "20" },
          ]}
        >
          <Ionicons
            name={categoryInfo.icon as any}
            size={16}
            color={categoryInfo.color}
            accessibilityRole="none"
          />
          <Text style={[styles.categoryText, { color: categoryInfo.color }]}>
            {categoryInfo.label}
          </Text>
        </View>

        <View style={styles.pointsBadge}>
          <Ionicons name="star" size={14} color="#FFB800" accessibilityRole="none" />
          <Text style={styles.pointsText}>{task.points}</Text>
        </View>
      </View>

      <Text
        style={[styles.taskTitle, isCompleted && styles.taskTitleCompleted]}
      >
        {task.title}
      </Text>

      {task.description && (
        <Text style={styles.taskDescription} numberOfLines={2}>
          {task.description}
        </Text>
      )}

      <View style={styles.taskFooter}>
        <View style={styles.assignedContainer}>
          <Ionicons name="person-outline" size={14} color="#666" accessibilityRole="none" />
          <Text style={styles.assignedText}>{assignedName}</Text>
        </View>

        {isCompleted ? (
          <View style={styles.completedBadge}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color="#4CAF50"
              accessibilityRole="none"
            />
            <Text style={styles.completedText}>{completedByName}</Text>
          </View>
        ) : (
          onComplete && (
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleComplete}
              accessibilityRole="button"
              accessibilityLabel={`Complete task ${task.title}`}
            >
              <Ionicons name="checkmark-circle-outline" size={20} color="#4CAF50" />
            </TouchableOpacity>
          )
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  taskCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  taskCardCompleted: {
    opacity: 0.7,
    backgroundColor: "#F5F5F5",
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pointsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFB800",
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  taskTitleCompleted: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  taskDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  assignedContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  assignedText: {
    fontSize: 12,
    color: "#666",
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  completedText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "600",
  },
  completeButton: {
    padding: 4,
  },
});

export default TaskCard;

