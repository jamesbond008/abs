/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Exercise {
  name: string;
  sets: number;
  reps: string; // e.g., "8-10", "30s"
  weight?: string; // e.g., "10kg", "Bodyweight"
  notes?: string;
  completed?: boolean;
}

export interface TrainingSession {
  id: string;
  date: string; // ISO string
  title: string;
  type: 'strength' | 'cardio' | 'abs' | 'recovery';
  exercises: Exercise[];
  status: 'planned' | 'completed' | 'skipped';
  feedback?: string;
}

export interface PhysicalStats {
  id: string;
  date: string;
  weight: number; // kg
  bodyFat?: number; // percentage
  waistCircumference?: number; // cm
  photos?: string[]; // URLs
}

export interface DailyStatus {
  id: string;
  date: string;
  sleepQuality: 'good' | 'average' | 'poor';
  energyLevel: number; // 1-10
  stressLevel: number; // 1-10
  mood?: string;
  aiNote?: string;
}

export interface WeeklyPlan {
  id: string;
  startDate: string;
  endDate: string;
  sessions: TrainingSession[];
  goal: string;
  aiReasoning: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  achievedDate?: string;
  condition: string;
}

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  age: number;
  gender: string;
  startingWeight: number;
  startingBodyFat: number;
  targetBodyFat: number;
  role: UserRole;
  createdAt: any; // Firestore timestamp
}
