import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'slimday.db';

/**
 * Mỗi phần tử là một "phiên bản" của cơ sở dữ liệu.
 * Muốn thay đổi cấu trúc bảng sau này: THÊM một phần tử mới vào cuối mảng,
 * KHÔNG sửa các phần tử cũ (người dùng đã chạy chúng rồi).
 */
const MIGRATIONS: string[] = [
  // v1 — toàn bộ bảng theo kế hoạch
  `
  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    sex TEXT NOT NULL,
    birth_year INTEGER NOT NULL,
    height_cm REAL NOT NULL,
    weight_kg REAL NOT NULL,
    target_kg REAL NOT NULL,
    goal TEXT NOT NULL,
    rate_per_week REAL NOT NULL,
    activity_level TEXT NOT NULL,
    experience TEXT NOT NULL,
    sessions_per_week INTEGER NOT NULL,
    location TEXT NOT NULL,
    meals_per_day INTEGER NOT NULL,
    diet_notes TEXT NOT NULL DEFAULT '',
    bmr INTEGER NOT NULL,
    tdee INTEGER NOT NULL,
    target_kcal INTEGER NOT NULL,
    protein_g INTEGER NOT NULL,
    fat_g INTEGER NOT NULL,
    carbs_g INTEGER NOT NULL,
    water_ml INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS weight_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    kg REAL NOT NULL,
    note TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS foods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_search TEXT NOT NULL,
    serving_label TEXT NOT NULL,
    grams REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL DEFAULT 0,
    carbs REAL NOT NULL DEFAULT 0,
    fat REAL NOT NULL DEFAULT 0,
    is_custom INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_foods_search ON foods(name_search);

  CREATE TABLE IF NOT EXISTS meal_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal_type TEXT NOT NULL,
    food_id INTEGER REFERENCES foods(id),
    servings REAL NOT NULL DEFAULT 1,
    quick_kcal REAL
  );
  CREATE INDEX IF NOT EXISTS idx_meal_entries_date ON meal_entries(date);

  CREATE TABLE IF NOT EXISTS exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    met REAL NOT NULL,
    muscle_group TEXT NOT NULL DEFAULT '',
    equipment TEXT NOT NULL DEFAULT '',
    instructions TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS workout_plan_days (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    weekday INTEGER NOT NULL,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    sets INTEGER,
    reps INTEGER,
    minutes REAL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS workout_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    exercise_id INTEGER REFERENCES exercises(id),
    minutes REAL NOT NULL DEFAULT 0,
    sets INTEGER,
    kcal_burned REAL NOT NULL DEFAULT 0,
    done INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_workout_logs_date ON workout_logs(date);

  CREATE TABLE IF NOT EXISTS water_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    ml REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_water_logs_date ON water_logs(date);

  CREATE TABLE IF NOT EXISTS advice_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    rule_id TEXT NOT NULL
  );
  `,
];

/** Chạy khi mở app (truyền vào <SQLiteProvider onInit>). */
export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version];
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
    });
    version += 1;
    // PRAGMA không nhận tham số (?), nên ghép số trực tiếp — an toàn vì version là số nguyên.
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}
