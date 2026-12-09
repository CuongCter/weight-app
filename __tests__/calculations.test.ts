import { describe, expect, it } from '@jest/globals';

import {
  bmiCategory,
  calcAge,
  calcBMI,
  calcBMR,
  calcExerciseKcal,
  calcMacros,
  calcProfileMetrics,
  calcTargetCalories,
  calcTDEE,
  calcWaterMl,
  estimateWeeksToGoal,
  movingAverage,
  type ProfileInput,
} from '../src/domain/calculations';

const TODAY = new Date(2026, 0, 1); // 1/1/2026

const baseInput: ProfileInput = {
  sex: 'male',
  birthYear: 1996, // 30 tuổi vào năm 2026
  heightCm: 175,
  weightKg: 80,
  targetKg: 72,
  goal: 'lose',
  ratePerWeek: 0.5,
  activityLevel: 'light',
  experience: 'beginner',
  sessionsPerWeek: 3,
  location: 'home',
  mealsPerDay: 3,
  dietNotes: '',
};

describe('BMI', () => {
  it('tính đúng BMI', () => {
    expect(calcBMI(80, 175)).toBeCloseTo(26.12, 2);
  });

  it('phân loại theo chuẩn châu Á', () => {
    expect(bmiCategory(18.4)).toBe('underweight');
    expect(bmiCategory(18.5)).toBe('normal');
    expect(bmiCategory(22.9)).toBe('normal');
    expect(bmiCategory(23)).toBe('overweight');
    expect(bmiCategory(24.9)).toBe('overweight');
    expect(bmiCategory(25)).toBe('obese');
  });
});

describe('BMR & TDEE', () => {
  it('nam 30 tuổi, 175 cm, 80 kg, vận động nhẹ → BMR ≈ 1749, TDEE ≈ 2405', () => {
    expect(calcAge(1996, TODAY)).toBe(30);
    const bmr = calcBMR('male', 80, 175, 30);
    expect(Math.round(bmr)).toBe(1749);
    expect(Math.round(calcTDEE(bmr, 'light'))).toBe(2405);
  });

  it('nữ trừ 161 thay vì cộng 5', () => {
    expect(calcBMR('female', 60, 160, 25)).toBe(600 + 1000 - 125 - 161);
  });
});

describe('Calo mục tiêu', () => {
  it('giảm 0,5 kg/tuần ≈ −550 kcal/ngày', () => {
    const { kcal, warnings } = calcTargetCalories(2405, 'male', 'lose', 0.5);
    expect(kcal).toBe(1860); // 2405 − 550 = 1855 → làm tròn 10
    expect(warnings).toHaveLength(0);
  });

  it('giữ cân = TDEE', () => {
    expect(calcTargetCalories(2405, 'male', 'maintain', 0.5).kcal).toBe(2410);
  });

  it('tăng cân dư tối đa +500 kcal', () => {
    const r = calcTargetCalories(2400, 'male', 'gain', 0.75); // 825 kcal → giới hạn 500
    expect(r.kcal).toBe(2900);
    expect(r.warnings).toHaveLength(1);
  });

  it('thâm hụt tối đa 25% TDEE', () => {
    const r = calcTargetCalories(2400, 'male', 'lose', 0.75); // 825 > 600
    expect(r.kcal).toBe(1800);
    expect(r.warnings.length).toBeGreaterThan(0);
  });

  it('không thấp hơn 1200 kcal với nữ', () => {
    const r = calcTargetCalories(1500, 'female', 'lose', 0.75);
    expect(r.kcal).toBe(1200);
  });

  it('không thấp hơn 1500 kcal với nam', () => {
    const r = calcTargetCalories(1800, 'male', 'lose', 0.5);
    expect(r.kcal).toBe(1500);
  });
});

describe('Macro', () => {
  it('đạm theo g/kg, béo theo %, còn lại là tinh bột', () => {
    const m = calcMacros(2000, 70, 'maintain');
    expect(m.proteinG).toBe(112); // 70 × 1,6
    expect(m.fatG).toBe(67); // 30% × 2000 / 9
    expect(m.carbsG).toBe(238); // (2000 − 448 − 600) / 4
  });

  it('đạm không vượt 35% tổng calo khi ăn ít', () => {
    const m = calcMacros(1200, 110, 'lose');
    expect(m.proteinG * 4).toBeLessThanOrEqual(1200 * 0.35 + 2);
    expect(m.carbsG).toBeGreaterThan(0);
  });
});

describe('Nước & tập luyện', () => {
  it('nước ≈ 35 ml/kg, làm tròn 50 ml', () => {
    expect(calcWaterMl(80)).toBe(2800);
    expect(calcWaterMl(63)).toBe(2200); // 2205 → 2200
  });

  it('calo đốt = MET × kg × giờ', () => {
    expect(calcExerciseKcal(8, 70, 30)).toBe(280);
  });
});

describe('Ngày đạt mục tiêu', () => {
  it('giảm 8 kg với 0,5 kg/tuần → 16 tuần', () => {
    expect(estimateWeeksToGoal(80, 72, 'lose', 0.5)).toBe(16);
  });

  it('giữ cân hoặc đã đạt → null', () => {
    expect(estimateWeeksToGoal(80, 80, 'maintain', 0.5)).toBeNull();
    expect(estimateWeeksToGoal(70, 72, 'lose', 0.5)).toBeNull();
  });
});

describe('Cân nặng xu hướng (trung bình 7 ngày)', () => {
  it('chỉ lấy các lần cân trong 7 ngày gần nhất', () => {
    const trend = movingAverage([
      { date: '2026-01-01', kg: 80 },
      { date: '2026-01-02', kg: 79 },
      { date: '2026-01-07', kg: 78 },
      { date: '2026-01-08', kg: 77 }, // 01-01 đã ra khỏi cửa sổ 7 ngày
    ]);
    expect(trend.map((p) => p.kg)).toEqual([80, 79.5, 79, 78]);
  });
});

describe('calcProfileMetrics', () => {
  it('gộp đủ các chỉ số', () => {
    const m = calcProfileMetrics(baseInput, TODAY);
    expect(m.age).toBe(30);
    expect(m.bmi).toBe(26.1);
    expect(m.bmiCategory).toBe('obese');
    expect(m.bmr).toBe(1749);
    expect(m.tdee).toBe(2405);
    expect(m.targetKcal).toBe(1850); // TDEE chưa làm tròn 2404,5 − 550
    expect(m.waterMl).toBe(2800);
    expect(m.weeksToGoal).toBe(16);
    expect(m.goalDate).toBe('2026-04-23');
  });

  it('ngày đạt mục tiêu dùng tốc độ thực tế khi calo bị giới hạn', () => {
    // Nữ, TDEE thấp → calo bị nâng lên 1200, giảm chậm hơn 0,75 kg/tuần
    const m = calcProfileMetrics(
      {
        ...baseInput,
        sex: 'female',
        heightCm: 155,
        weightKg: 55,
        targetKg: 50,
        ratePerWeek: 0.75,
        activityLevel: 'sedentary',
      },
      TODAY,
    );
    expect(m.targetKcal).toBe(1200);
    expect(m.warnings.length).toBeGreaterThan(0);
    expect(m.weeksToGoal).toBeGreaterThan(Math.ceil(5 / 0.75));
  });
});
