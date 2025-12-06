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
  photoURL?: string; // URL da foto do casal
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

// ============= SISTEMA DE METAS =============

export type GoalStatus = "em_progresso" | "concluida" | "cancelada";

export interface Goal {
  id: string;
  coupleId: string;
  title: string;
  description: string;
  targetValue: number; // Meta a atingir (ex: 1000 pontos, 50 tarefas)
  currentValue: number; // Progresso atual
  type: "pontos" | "tarefas" | "missoes" | "diaria"; // Tipo de meta
  status: GoalStatus;
  isDaily?: boolean; // Se é uma meta diária (reseta todo dia)
  lastResetDate?: Timestamp; // Data do último reset
  reward?: string; // Descrição da recompensa
  deadline?: Timestamp;
  createdBy: string;
  createdAt: Timestamp;
  completedAt?: Timestamp;
}

// ============= SISTEMA DE MISSÕES =============

export type MissionStatus = "pendente" | "aceita" | "em_progresso" | "concluida" | "recusada" | "expirada";
export type MissionDifficulty = "facil" | "media" | "dificil" | "epica";

export interface Mission {
  id: string;
  coupleId: string;
  title: string;
  description: string;
  difficulty: MissionDifficulty;
  assignedBy: string; // Quem atribuiu
  assignedTo: string; // Para quem foi atribuída
  status: MissionStatus;
  points: number; // Pontos da missão
  rewardId?: string; // ID da recompensa
  deadline?: Timestamp;
  acceptedAt?: Timestamp;
  completedAt?: Timestamp;
  createdAt: Timestamp;
}

// ============= SISTEMA DE RECOMPENSAS =============

export type RewardType = "date" | "presente" | "atividade" | "descanso" | "personalizado";
export type RewardStatus = "disponivel" | "resgatada" | "expirada";

export interface Reward {
  id: string;
  coupleId: string;
  title: string;
  description: string;
  type: RewardType;
  icon: string;
  pointsCost: number; // Custo em pontos para resgatar
  createdBy: string;
  availableFor?: string; // Se for específico para alguém
  status: RewardStatus;
  redeemedBy?: string;
  redeemedAt?: Timestamp;
  expiresAt?: Timestamp;
  createdAt: Timestamp;
}

// ============= CONSTANTES =============

export const MISSION_DIFFICULTIES: {
  value: MissionDifficulty;
  label: string;
  icon: string;
  color: string;
  basePoints: number;
}[] = [
  { value: "facil", label: "Fácil", icon: "star-outline", color: "#4CAF50", basePoints: 20 },
  { value: "media", label: "Média", icon: "star-half", color: "#FFB800", basePoints: 50 },
  { value: "dificil", label: "Difícil", icon: "star", color: "#FF6B9D", basePoints: 100 },
  { value: "epica", label: "Épica", icon: "trophy", color: "#8455EC", basePoints: 200 },
];

export const REWARD_TYPES: {
  value: RewardType;
  label: string;
  icon: string;
  color: string;
}[] = [
  { value: "date", label: "Encontro Romântico", icon: "heart", color: "#FF6B9D" },
  { value: "presente", label: "Presente", icon: "gift", color: "#8455EC" },
  { value: "atividade", label: "Atividade Especial", icon: "game-controller", color: "#4ECDC4" },
  { value: "descanso", label: "Folga nas Tarefas", icon: "bed", color: "#95E1D3" },
  { value: "personalizado", label: "Personalizado", icon: "create", color: "#FFB800" },
];
