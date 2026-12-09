import type { SQLiteDatabase } from 'expo-sqlite';

import {
  calcProfileMetrics,
  type ActivityLevel,
  type Experience,
  type Goal,
  type ProfileInput,
  type ProfileMetrics,
  type Sex,
  type WorkoutLocation,
} from '@/domain/calculations';

/** Hồ sơ đã lưu = thông tin nhập + các chỉ số đã tính. */
export interface Profile extends ProfileInput {
  bmr: number;
  tdee: number;
  targetKcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  waterMl: number;
  createdAt: string;
  updatedAt: string;
}

interface ProfileRow {
  sex: Sex;
  birth_year: number;
  height_cm: number;
  weight_kg: number;
  target_kg: number;
  goal: Goal;
  rate_per_week: number;
  activity_level: ActivityLevel;
  experience: Experience;
  sessions_per_week: number;
  location: WorkoutLocation;
  meals_per_day: number;
  diet_notes: string;
  bmr: number;
  tdee: number;
  target_kcal: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
  water_ml: number;
  created_at: string;
  updated_at: string;
}

function fromRow(r: ProfileRow): Profile {
  return {
    sex: r.sex,
    birthYear: r.birth_year,
    heightCm: r.height_cm,
    weightKg: r.weight_kg,
    targetKg: r.target_kg,
    goal: r.goal,
    ratePerWeek: r.rate_per_week,
    activityLevel: r.activity_level,
    experience: r.experience,
    sessionsPerWeek: r.sessions_per_week,
    location: r.location,
    mealsPerDay: r.meals_per_day,
    dietNotes: r.diet_notes,
    bmr: r.bmr,
    tdee: r.tdee,
    targetKcal: r.target_kcal,
    proteinG: r.protein_g,
    fatG: r.fat_g,
    carbsG: r.carbs_g,
    waterMl: r.water_ml,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function getProfile(db: SQLiteDatabase): Promise<Profile | null> {
  const row = await db.getFirstAsync<ProfileRow>('SELECT * FROM profile WHERE id = 1');
  return row ? fromRow(row) : null;
}

/** Tính lại chỉ số và lưu (thêm mới hoặc cập nhật) hồ sơ. */
export async function saveProfile(
  db: SQLiteDatabase,
  input: ProfileInput,
): Promise<{ profile: Profile; metrics: ProfileMetrics }> {
  const metrics = calcProfileMetrics(input);
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO profile (
      id, sex, birth_year, height_cm, weight_kg, target_kg, goal, rate_per_week,
      activity_level, experience, sessions_per_week, location, meals_per_day, diet_notes,
      bmr, tdee, target_kcal, protein_g, fat_g, carbs_g, water_ml, created_at, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      sex = excluded.sex, birth_year = excluded.birth_year, height_cm = excluded.height_cm,
      weight_kg = excluded.weight_kg, target_kg = excluded.target_kg, goal = excluded.goal,
      rate_per_week = excluded.rate_per_week, activity_level = excluded.activity_level,
      experience = excluded.experience, sessions_per_week = excluded.sessions_per_week,
      location = excluded.location, meals_per_day = excluded.meals_per_day,
      diet_notes = excluded.diet_notes, bmr = excluded.bmr, tdee = excluded.tdee,
      target_kcal = excluded.target_kcal, protein_g = excluded.protein_g, fat_g = excluded.fat_g,
      carbs_g = excluded.carbs_g, water_ml = excluded.water_ml, updated_at = excluded.updated_at`,
    [
      input.sex,
      input.birthYear,
      input.heightCm,
      input.weightKg,
      input.targetKg,
      input.goal,
      input.ratePerWeek,
      input.activityLevel,
      input.experience,
      input.sessionsPerWeek,
      input.location,
      input.mealsPerDay,
      input.dietNotes,
      metrics.bmr,
      metrics.tdee,
      metrics.targetKcal,
      metrics.proteinG,
      metrics.fatG,
      metrics.carbsG,
      metrics.waterMl,
      now,
      now,
    ],
  );

  const profile = await getProfile(db);
  if (!profile) throw new Error('Không lưu được hồ sơ');
  return { profile, metrics };
}

/** Xoá toàn bộ dữ liệu người dùng (giữ lại danh sách món ăn & bài tập có sẵn). */
export async function deleteAllUserData(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM profile;
      DELETE FROM weight_logs;
      DELETE FROM meal_entries;
      DELETE FROM workout_plan_days;
      DELETE FROM workout_logs;
      DELETE FROM water_logs;
      DELETE FROM advice_history;
      DELETE FROM foods WHERE is_custom = 1;
    `);
  });
}
