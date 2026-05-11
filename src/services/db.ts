/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc,
  deleteDoc,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { 
  UserProfile, 
  PhysicalStats, 
  DailyStatus, 
  TrainingSession, 
  WeeklyPlan, 
  Milestone 
} from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const dbService = {
  // User Profile
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const path = `users/${uid}`;
    try {
      const snap = await getDoc(doc(db, path));
      return snap.exists() ? (snap.data() as UserProfile) : null;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, path);
      return null;
    }
  },

  async createUserProfile(profile: UserProfile): Promise<void> {
    const path = `users/${profile.uid}`;
    try {
      await setDoc(doc(db, path), {
        ...profile,
        createdAt: serverTimestamp()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  // Physical Stats
  async addStats(userId: string, stats: Omit<PhysicalStats, 'id'>): Promise<string> {
    const path = `users/${userId}/stats`;
    try {
      const colRef = collection(db, path);
      const docRef = await addDoc(colRef, stats);
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
      return '';
    }
  },

  subscribeToStats(userId: string, callback: (stats: PhysicalStats[]) => void) {
    const path = `users/${userId}/stats`;
    const q = query(collection(db, path), orderBy('date', 'desc'));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as PhysicalStats)));
    }, (e) => handleFirestoreError(e, OperationType.GET, path));
  },

  // Daily Status
  async saveDailyStatus(userId: string, status: Omit<DailyStatus, 'id'>): Promise<void> {
    const dateStr = status.date.split('T')[0];
    const path = `users/${userId}/dailyStatus/${dateStr}`;
    try {
      await setDoc(doc(db, path), { ...status, id: dateStr });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  // Sessions
  async saveSession(userId: string, session: TrainingSession): Promise<void> {
    const path = `users/${userId}/sessions/${session.id}`;
    try {
      await setDoc(doc(db, path), session);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },

  subscribeToSessions(userId: string, callback: (sessions: TrainingSession[]) => void) {
    const path = `users/${userId}/sessions`;
    const q = query(collection(db, path), orderBy('date', 'desc'));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as TrainingSession)));
    }, (e) => handleFirestoreError(e, OperationType.GET, path));
  },
  
  // Weekly Plans
  async saveWeeklyPlan(userId: string, plan: WeeklyPlan): Promise<void> {
    const path = `users/${userId}/weeklyPlans/${plan.id}`;
    try {
      await setDoc(doc(db, path), plan);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  }
};
