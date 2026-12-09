import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { Alert } from 'react-native';

import { ComingSoon } from '@/components/coming-soon';
import { MetricsSummary } from '@/components/metrics-summary';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Screen, StatRow } from '@/components/ui';
import { calcProfileMetrics } from '@/domain/calculations';
import {
  ACTIVITY_CHOICES,
  fmt,
  GOAL_CHOICES,
  labelOf,
  SEX_CHOICES,
} from '@/domain/labels';
import { useProfileStore } from '@/store/useProfileStore';

export default function ProfileScreen() {
  const db = useSQLiteContext();
  const { profile, reset } = useProfileStore();
  const metrics = useMemo(() => (profile ? calcProfileMetrics(profile) : null), [profile]);
  if (!profile || !metrics) return null;

  const confirmReset = () =>
    Alert.alert(
      'Xoá toàn bộ dữ liệu?',
      'Hồ sơ, nhật ký cân nặng, ăn uống và tập luyện sẽ bị xoá vĩnh viễn. Không thể hoàn tác.',
      [
        { text: 'Huỷ', style: 'cancel' },
        { text: 'Xoá', style: 'destructive', onPress: () => reset(db) },
      ],
    );

  return (
    <Screen title="Hồ sơ">
      <Card>
        <ThemedText type="heading">Thông tin của bạn</ThemedText>
        <StatRow label="Giới tính" value={labelOf(SEX_CHOICES, profile.sex)} />
        <StatRow label="Tuổi" value={`${metrics.age}`} />
        <StatRow label="Chiều cao" value={`${fmt(profile.heightCm)} cm`} />
        <StatRow label="Cân nặng" value={`${fmt(profile.weightKg)} kg`} />
        <StatRow label="Mục tiêu" value={labelOf(GOAL_CHOICES, profile.goal)} />
        {profile.goal !== 'maintain' ? (
          <StatRow
            label="Cân mục tiêu"
            value={`${fmt(profile.targetKg)} kg · ${fmt(profile.ratePerWeek, 2)} kg/tuần`}
          />
        ) : null}
        <StatRow label="Vận động" value={labelOf(ACTIVITY_CHOICES, profile.activityLevel)} />
        {profile.dietNotes ? <StatRow label="Ghi chú ăn uống" value={profile.dietNotes} /> : null}
      </Card>

      <MetricsSummary input={profile} metrics={metrics} />

      <ComingSoon phase="GĐ 5–6">
        Sửa thông tin, giờ nhắc nhở, chế độ tối, xuất dữ liệu ra file CSV.
      </ComingSoon>

      <Button title="Xoá toàn bộ dữ liệu" variant="danger" onPress={confirmReset} />

      <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        App chỉ mang tính tham khảo, không thay thế lời khuyên của bác sĩ hay chuyên gia dinh dưỡng.
      </ThemedText>
    </Screen>
  );
}
