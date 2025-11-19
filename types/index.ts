import { Timestamp } from "firebase/firestore";

export type TaskCategory =
  | "limpeza"
  | "cozinha"
  | "compras"
  | "lavanderia"
  | "pets"
  | "jardim"
  | "manutencao"
  | "outros";

export type TaskRecurrence = "unica" | "diaria" | "semanal" | "mensal";

export type TaskStatus = "pendente" | "em_progresso" | "concluida";

export interface User {
  id: string;
  email: string;
  name: string;
  photoURL?: string;
  coupleId?: string;
  createdAt: Timestamp;
  points: number;
}

export interface Couple {
  id: string;
  name: string;
  members: string[]; // user IDs
  inviteCode: string;
  createdAt: Timestamp;
}

export interface Task {
  id: string;
  coupleId: string;
  title: string;
  description?: string;
  category: TaskCategory;
  assignedTo?: string; // user ID
  status: TaskStatus;
  points: number;
  recurrence: TaskRecurrence;
  dueDate?: Timestamp;
  completedAt?: Timestamp;
  completedBy?: string; // user ID
  createdBy: string; // user ID
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface TaskHistory {
  id: string;
  taskId: string;
  coupleId: string;
  completedBy: string;
  completedAt: Timestamp;
  points: number;
}

export const TASK_CATEGORIES: {
  value: TaskCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { value: "limpeza", label: "Limpeza", icon: "sparkles", color: "#8455EC" },
  { value: "cozinha", label: "Cozinha", icon: "restaurant", color: "#FF6B6B" },
  { value: "compras", label: "Compras", icon: "cart", color: "#4ECDC4" },
  { value: "lavanderia", label: "Lavanderia", icon: "shirt", color: "#95E1D3" },
  { value: "pets", label: "Pets", icon: "paw", color: "#FFA07A" },
  { value: "jardim", label: "Jardim", icon: "leaf", color: "#98D8C8" },
  {
    value: "manutencao",
    label: "Manutenção",
    icon: "construct",
    color: "#FFB366",
  },
  {
    value: "outros",
    label: "Outros",
    icon: "ellipsis-horizontal",
    color: "#999",
  },
];

export const TASK_POINTS = {
  rapida: 10, // < 15 min
  media: 20, // 15-30 min
  longa: 50, // > 30 min
  muito_longa: 100, // > 1 hora
};
