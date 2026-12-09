import type { Choice } from '@/components/ui';
import type {
  ActivityLevel,
  Experience,
  Goal,
  Sex,
  WorkoutLocation,
} from '@/domain/calculations';

export const SEX_CHOICES: Choice<Sex>[] = [
  { value: 'male', label: 'Nam' },
  { value: 'female', label: 'Nữ' },
];

export const GOAL_CHOICES: Choice<Goal>[] = [
  { value: 'lose', label: 'Giảm cân', description: 'Ăn ít hơn nhu cầu một chút mỗi ngày' },
  { value: 'maintain', label: 'Giữ cân', description: 'Ăn đúng bằng nhu cầu' },
  { value: 'gain', label: 'Tăng cân', description: 'Ăn dư một chút, kết hợp tập tạ' },
];

export const RATE_CHOICES: Choice<number>[] = [
  { value: 0.25, label: '0,25 kg/tuần', description: 'Nhẹ nhàng, dễ duy trì' },
  { value: 0.5, label: '0,5 kg/tuần', description: 'Khuyến nghị' },
  { value: 0.75, label: '0,75 kg/tuần', description: 'Nhanh, cần kỷ luật cao' },
];

export const ACTIVITY_CHOICES: Choice<ActivityLevel>[] = [
  { value: 'sedentary', label: 'Ít vận động', description: 'Ngồi văn phòng, hầu như không tập' },
  { value: 'light', label: 'Vận động nhẹ', description: 'Tập nhẹ 1–3 buổi/tuần' },
  { value: 'moderate', label: 'Vận động vừa', description: 'Tập 3–5 buổi/tuần' },
  { value: 'active', label: 'Vận động nhiều', description: 'Tập 6–7 buổi/tuần' },
  { value: 'very_active', label: 'Rất nhiều', description: 'Lao động nặng hoặc tập 2 lần/ngày' },
];

export const EXPERIENCE_CHOICES: Choice<Experience>[] = [
  { value: 'beginner', label: 'Mới bắt đầu', description: 'Chưa tập hoặc mới tập dưới 3 tháng' },
  { value: 'intermediate', label: 'Trung bình', description: 'Đã tập đều 3–12 tháng' },
  { value: 'advanced', label: 'Khá', description: 'Tập đều trên 1 năm' },
];

export const LOCATION_CHOICES: Choice<WorkoutLocation>[] = [
  { value: 'home', label: 'Ở nhà, không dụng cụ' },
  { value: 'dumbbells', label: 'Ở nhà, có tạ đơn' },
  { value: 'gym', label: 'Phòng gym' },
];

export const SESSIONS_CHOICES: Choice<number>[] = [2, 3, 4, 5, 6].map((n) => ({
  value: n,
  label: String(n),
}));

export const MEALS_CHOICES: Choice<number>[] = [2, 3, 4, 5].map((n) => ({
  value: n,
  label: String(n),
}));

/** Lấy nhãn hiển thị từ danh sách lựa chọn. */
export function labelOf<T>(choices: Choice<T>[], value: T): string {
  return choices.find((c) => c.value === value)?.label ?? String(value);
}

/** Định dạng số kiểu Việt Nam: 1.850 ; 72,5 */
export function fmt(n: number, maxFractionDigits = 1): string {
  return n.toLocaleString('vi-VN', { maximumFractionDigits: maxFractionDigits });
}
