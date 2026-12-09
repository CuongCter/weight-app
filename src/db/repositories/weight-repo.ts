import type { SQLiteDatabase } from 'expo-sqlite';

import type { WeightPoint } from '@/domain/calculations';

/** Ghi cân nặng của một ngày (mỗi ngày 1 lần; ghi lại sẽ ghi đè). */
export async function upsertWeight(
  db: SQLiteDatabase,
  date: string,
  kg: number,
  note = '',
): Promise<void> {
  await db.runAsync(
    `INSERT INTO weight_logs (date, kg, note) VALUES (?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET kg = excluded.kg, note = excluded.note`,
    [date, kg, note],
  );
}

/** Lấy các lần cân từ ngày `fromDate` (yyyy-mm-dd), sắp xếp tăng dần. */
export async function getWeights(db: SQLiteDatabase, fromDate = '0000-01-01'): Promise<WeightPoint[]> {
  return db.getAllAsync<WeightPoint>(
    'SELECT date, kg FROM weight_logs WHERE date >= ? ORDER BY date ASC',
    [fromDate],
  );
}

export async function getLatestWeight(db: SQLiteDatabase): Promise<WeightPoint | null> {
  return db.getFirstAsync<WeightPoint>('SELECT date, kg FROM weight_logs ORDER BY date DESC LIMIT 1');
}
