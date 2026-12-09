import { ComingSoon } from '@/components/coming-soon';
import { ThemedText } from '@/components/themed-text';
import { Card, Screen, StatRow } from '@/components/ui';
import { EXPERIENCE_CHOICES, labelOf, LOCATION_CHOICES } from '@/domain/labels';
import { useProfileStore } from '@/store/useProfileStore';

export default function WorkoutScreen() {
  const profile = useProfileStore((s) => s.profile);
  if (!profile) return null;

  return (
    <Screen title="Tập luyện" subtitle="Lịch tập hằng tuần dành cho bạn.">
      <Card>
        <ThemedText type="heading">Thiết lập của bạn</ThemedText>
        <StatRow label="Trình độ" value={labelOf(EXPERIENCE_CHOICES, profile.experience)} />
        <StatRow label="Số buổi/tuần" value={String(profile.sessionsPerWeek)} />
        <StatRow label="Nơi tập" value={labelOf(LOCATION_CHOICES, profile.location)} />
      </Card>
      <ComingSoon phase="GĐ 4">
        Tự tạo lịch tập tuần theo mục tiêu và trình độ, đánh dấu hoàn thành, ghi bài tập tự do và tính
        calo đốt.
      </ComingSoon>
    </Screen>
  );
}
