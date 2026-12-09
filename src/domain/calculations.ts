/**
 * Các công thức tính toán của app — thuần TypeScript, không phụ thuộc giao diện,
 * nên rất dễ viết test (xem __tests__/calculations.test.ts).
 */

// ---------- Kiểu dữ liệu ----------

export type Sex = 'male' | 'female';
export type Goal = 'lose' | 'maintain' | 'gain';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Experience = 'beginner' | 'intermediate' | 'advanced';
export type WorkoutLocation = 'home' | 'dumbbells' | 'gym';
export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

/** Thông tin người dùng nhập ở màn hình onboarding. */
export interface ProfileInput {
  sex: Sex;
  birthYear: number;
  heightCm: number;
  weightKg: number;
  targetKg: number;
  goal: Goal;
  /** Tốc độ mong muốn (kg/tuần): 0.25 | 0.5 | 0.75. Bỏ qua khi goal = 'maintain'. */
  ratePerWeek: number;
  activityLevel: ActivityLevel;
  experience: Experience;
  sessionsPerWeek: number;
  location: WorkoutLocation;
  mealsPerDay: number;
  dietNotes: string;
}

/** Các chỉ số app tính ra từ ProfileInput. */
export interface ProfileMetrics {
  age: number;
  bmi: number;
  bmiCategory: BmiCategory;
  bmr: number;
  tdee: number;
  targetKcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  waterMl: number;
  /** Số tuần dự kiến để đạt mục tiêu; null nếu giữ cân hoặc đã đạt. */
  weeksToGoal: number | null;
  /** Ngày dự kiến đạt mục tiêu (ISO yyyy-mm-dd); null nếu không áp dụng. */
  goalDate: string | null;
  /** Các cảnh báo khi app phải điều chỉnh calo cho an toàn. */
  warnings: string[];
}

// ---------- Hằng số ----------

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2, // ít vận động, ngồi nhiều
  light: 1.375, // vận động nhẹ 1–3 buổi/tuần
  moderate: 1.55, // vận động vừa 3–5 buổi/tuần
  active: 1.725, // vận động nhiều 6–7 buổi/tuần
  very_active: 1.9, // lao động nặng / tập 2 lần mỗi ngày
};

/** 1 kg mỡ ≈ 7700 kcal. */
export const KCAL_PER_KG = 7700;

export const MIN_KCAL: Record<Sex, number> = { male: 1500, female: 1200 };
/** Thâm hụt tối đa so với TDEE (25%). */
export const MAX_DEFICIT_RATIO = 0.25;
/** Dư calo tối đa khi tăng cân. */
export const MAX_SURPLUS_KCAL = 500;

/** Đạm (g/kg cân nặng) theo mục tiêu — nằm trong khoảng 1,6–2,2 g/kg. */
export const PROTEIN_PER_KG: Record<Goal, number> = { lose: 2.0, maintain: 1.6, gain: 1.8 };
/** Tỉ lệ calo từ chất béo theo mục tiêu — nằm trong khoảng 25–30%. */
export const FAT_RATIO: Record<Goal, number> = { lose: 0.25, maintain: 0.3, gain: 0.25 };
/** Đạm không chiếm quá 35% tổng calo (tránh dồn hết calo vào đạm khi ăn ít). */
export const MAX_PROTEIN_RATIO = 0.35;

// ---------- Hàm tiện ích ----------

const round = (n: number, step = 1) => Math.round(n / step) * step;

export function calcAge(birthYear: number, today: Date = new Date()): number {
  return today.getFullYear() - birthYear;
}

// ---------- BMI ----------

export function calcBMI(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

/** Phân loại BMI theo chuẩn châu Á (WHO 2000): 18,5 / 23 / 25. */
export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 23) return 'normal';
  if (bmi < 25) return 'overweight';
  return 'obese';
}

export const BMI_LABELS: Record<BmiCategory, string> = {
  underweight: 'Thiếu cân',
  normal: 'Bình thường',
  overweight: 'Thừa cân',
  obese: 'Béo phì',
};

// ---------- BMR / TDEE ----------

/** BMR theo công thức Mifflin–St Jeor. */
export function calcBMR(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calcTDEE(bmr: number, activity: ActivityLevel): number {
  return bmr * ACTIVITY_FACTORS[activity];
}

// ---------- Calo mục tiêu ----------

export interface TargetCaloriesResult {
  kcal: number;
  warnings: string[];
}

/**
 * Calo mục tiêu = TDEE ± (kg/tuần × 7700 / 7), kèm các giới hạn an toàn:
 * - Giảm cân: thâm hụt tối đa 25% TDEE, không thấp hơn 1200 (nữ) / 1500 (nam).
 * - Tăng cân: dư tối đa +500 kcal.
 */
export function calcTargetCalories(
  tdee: number,
  sex: Sex,
  goal: Goal,
  ratePerWeek: number,
): TargetCaloriesResult {
  const warnings: string[] = [];
  const dailyDelta = (ratePerWeek * KCAL_PER_KG) / 7;

  if (goal === 'maintain') {
    return { kcal: round(tdee, 10), warnings };
  }

  if (goal === 'gain') {
    let surplus = dailyDelta;
    if (surplus > MAX_SURPLUS_KCAL) {
      surplus = MAX_SURPLUS_KCAL;
      warnings.push(`Lượng calo dư được giới hạn ở +${MAX_SURPLUS_KCAL} kcal/ngày để hạn chế tăng mỡ.`);
    }
    return { kcal: round(tdee + surplus, 10), warnings };
  }

  // goal === 'lose'
  let deficit = dailyDelta;
  const maxDeficit = tdee * MAX_DEFICIT_RATIO;
  if (deficit > maxDeficit) {
    deficit = maxDeficit;
    warnings.push('Tốc độ giảm bạn chọn quá nhanh so với nhu cầu, app đã giảm mức thâm hụt xuống 25% TDEE.');
  }
  let kcal = tdee - deficit;
  const floor = MIN_KCAL[sex];
  if (kcal < floor) {
    kcal = floor;
    warnings.push(`Calo mỗi ngày không nên thấp hơn ${floor} kcal, app đã nâng lên mức tối thiểu.`);
  }
  return { kcal: round(kcal, 10), warnings };
}

// ---------- Macro ----------

export interface Macros {
  proteinG: number;
  fatG: number;
  carbsG: number;
}

/** Đạm theo g/kg, béo theo % calo, phần còn lại là tinh bột. */
export function calcMacros(kcal: number, weightKg: number, goal: Goal): Macros {
  const proteinKcal = Math.min(weightKg * PROTEIN_PER_KG[goal] * 4, kcal * MAX_PROTEIN_RATIO);
  const fatKcal = kcal * FAT_RATIO[goal];
  const carbsKcal = Math.max(0, kcal - proteinKcal - fatKcal);
  return {
    proteinG: round(proteinKcal / 4),
    fatG: round(fatKcal / 9),
    carbsG: round(carbsKcal / 4),
  };
}

// ---------- Nước, tập luyện ----------

/** Nước ≈ 35 ml/kg/ngày, làm tròn 50 ml. */
export function calcWaterMl(weightKg: number): number {
  return round(weightKg * 35, 50);
}

/** Calo đốt khi tập = MET × kg × giờ. */
export function calcExerciseKcal(met: number, weightKg: number, minutes: number): number {
  return round(met * weightKg * (minutes / 60));
}

// ---------- Dự kiến ngày đạt mục tiêu ----------

export function estimateWeeksToGoal(
  currentKg: number,
  targetKg: number,
  goal: Goal,
  ratePerWeek: number,
): number | null {
  if (goal === 'maintain' || ratePerWeek <= 0) return null;
  const diff = goal === 'lose' ? currentKg - targetKg : targetKg - currentKg;
  if (diff <= 0) return null;
  return Math.ceil(diff / ratePerWeek);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Định dạng ngày theo giờ địa phương: yyyy-mm-dd. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ---------- Cân nặng xu hướng ----------

export interface WeightPoint {
  date: string; // yyyy-mm-dd
  kg: number;
}

/**
 * Cân nặng xu hướng: với mỗi ngày có ghi cân, lấy trung bình các lần cân
 * trong 7 ngày gần nhất (tính cả ngày đó). Giúp bỏ qua dao động do nước.
 * Đầu vào cần sắp xếp tăng dần theo ngày.
 */
export function movingAverage(points: WeightPoint[], windowDays = 7): WeightPoint[] {
  const dayMs = 24 * 60 * 60 * 1000;
  const time = (iso: string) => new Date(`${iso}T00:00:00`).getTime();
  return points.map((p, i) => {
    const end = time(p.date);
    let sum = 0;
    let count = 0;
    for (let j = i; j >= 0; j--) {
      if (end - time(points[j].date) >= windowDays * dayMs) break;
      sum += points[j].kg;
      count++;
    }
    return { date: p.date, kg: Math.round((sum / count) * 10) / 10 };
  });
}

// ---------- Gộp tất cả ----------

export function calcProfileMetrics(input: ProfileInput, today: Date = new Date()): ProfileMetrics {
  const age = calcAge(input.birthYear, today);
  const bmi = calcBMI(input.weightKg, input.heightCm);
  const bmr = calcBMR(input.sex, input.weightKg, input.heightCm, age);
  const tdee = calcTDEE(bmr, input.activityLevel);
  const target = calcTargetCalories(tdee, input.sex, input.goal, input.ratePerWeek);
  const macros = calcMacros(target.kcal, input.weightKg, input.goal);
  // Tốc độ thực tế có thể chậm hơn tốc độ chọn nếu calo đã bị giới hạn an toàn.
  const effectiveRate = Math.round(((Math.abs(target.kcal - tdee) * 7) / KCAL_PER_KG) * 100) / 100;
  const weeksToGoal = estimateWeeksToGoal(
    input.weightKg,
    input.targetKg,
    input.goal,
    Math.min(input.ratePerWeek, effectiveRate),
  );

  return {
    age,
    bmi: Math.round(bmi * 10) / 10,
    bmiCategory: bmiCategory(bmi),
    bmr: round(bmr),
    tdee: round(tdee),
    targetKcal: target.kcal,
    ...macros,
    waterMl: calcWaterMl(input.weightKg),
    weeksToGoal,
    goalDate: weeksToGoal === null ? null : toISODate(addDays(today, weeksToGoal * 7)),
    warnings: target.warnings,
  };
}
