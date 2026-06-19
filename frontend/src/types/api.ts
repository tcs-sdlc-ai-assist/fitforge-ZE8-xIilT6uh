import type { UserRole, CoachClientStatus } from './enums';

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  goal?: Record<string, unknown>;
  targets?: Record<string, unknown>;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment?: string;
  isCustom: boolean;
  ownerId?: string;
}

export interface PlanExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  targetWeight?: number;
}

export interface PlanDay {
  name: string;
  exercises: PlanExercise[];
}

export interface Plan {
  id: string;
  ownerId: string;
  name: string;
  days: PlanDay[];
  isTemplate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SetLog {
  exerciseId: string;
  weight: number;
  reps: number;
  rpe?: number;
  timestamp?: string;
}

export interface Session {
  id: string;
  userId: string;
  planDayRef?: string;
  date: string;
  setLogs: SetLog[];
  volume: number;
  createdAt: string;
}

export interface Food {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
  isCustom: boolean;
}

export interface MealItem {
  foodId: string;
  qty: number;
}

export interface MealLog {
  id: string;
  userId: string;
  date: string;
  items: MealItem[];
  macros?: {
    protein: number;
    carbs: number;
    fat: number;
    kcal: number;
  };
  createdAt: string;
}

export interface BodyMetric {
  id: string;
  userId: string;
  date: string;
  weight?: number;
  measurements?: Record<string, number>;
  createdAt: string;
}

export interface ProgressPhoto {
  id: string;
  userId: string;
  date: string;
  fileUrl: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  userId: string;
  targetWeight?: number;
  calorieTarget?: number;
  macroTargets?: {
    protein: number;
    carbs: number;
    fat: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Streak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate?: string;
}

export interface CoachClient {
  id: string;
  coachId: string;
  clientId: string;
  status: CoachClientStatus;
  createdAt: string;
}

export interface AdherenceData {
  clientId: string;
  adherencePct: number;
  completedSessions: number;
  plannedSessions: number;
}

export interface TrendPoint {
  date: string;
  value: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface ErrorResponse {
  detail: string;
  error_code?: string;
}
