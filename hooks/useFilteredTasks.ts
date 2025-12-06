import { useMemo } from "react";
import { Task } from "../types";

interface UseFilteredTasksParams {
  tasks: Task[];
  filter: "todas" | "minhas" | "parceiro";
  recurrenceFilter: "todas" | "unica" | "diaria" | "semanal" | "mensal";
  userId?: string;
  partnerId?: string;
}

export function useFilteredTasks({
  tasks,
  filter,
  recurrenceFilter,
  userId,
  partnerId,
}: UseFilteredTasksParams) {
  return useMemo(() => {
    let filtered = [...tasks];

    // Filtrar por atribuição
    if (filter === "minhas" && userId) {
      filtered = filtered.filter((task) => task.assignedTo === userId);
    } else if (filter === "parceiro" && partnerId) {
      filtered = filtered.filter((task) => task.assignedTo === partnerId);
    }

    // Filtrar por recorrência
    if (recurrenceFilter !== "todas") {
      filtered = filtered.filter((task) => task.recurrence === recurrenceFilter);
    }

    return filtered;
  }, [tasks, filter, recurrenceFilter, userId, partnerId]);
}

