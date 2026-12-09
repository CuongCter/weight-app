import type { SQLiteDatabase } from 'expo-sqlite';
import { create } from 'zustand';

import {
  deleteAllUserData,
  getProfile,
  saveProfile,
  type Profile,
} from '@/db/repositories/profile-repo';
import { upsertWeight } from '@/db/repositories/weight-repo';
import { toISODate, type ProfileInput } from '@/domain/calculations';

interface ProfileState {
  /** null = chưa có hồ sơ (cần onboarding). */
  profile: Profile | null;
  /** true khi đã đọc xong từ SQLite (tránh nháy màn hình onboarding). */
  loaded: boolean;
  load: (db: SQLiteDatabase) => Promise<void>;
  save: (db: SQLiteDatabase, input: ProfileInput) => Promise<void>;
  reset: (db: SQLiteDatabase) => Promise<void>;
}

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  loaded: false,

  load: async (db) => {
    const profile = await getProfile(db);
    set({ profile, loaded: true });
  },

  save: async (db, input) => {
    const { profile } = await saveProfile(db, input);
    // Cân nặng nhập lúc onboarding cũng là lần cân đầu tiên.
    await upsertWeight(db, toISODate(new Date()), input.weightKg);
    set({ profile });
  },

  reset: async (db) => {
    await deleteAllUserData(db);
    set({ profile: null });
  },
}));
