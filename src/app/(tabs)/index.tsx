import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { router } from 'expo-router';
import { View } from 'react-native';

import { ComingSoon } from '@/components/coming-soon';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Screen, StatRow } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { fmt } from '@/domain/labels';
import { useTheme } from '@/hooks/use-theme';
import { useProfileStore } from '@/store/useProfileStore';

export default function TodayScreen() {
  const theme = useTheme();
  const profile = useProfileStore((s) => s.profile);
  if (!profile) return null;

  // GĐ 2 & 4 sẽ lấy số liệu thật từ nhật ký ăn uống và tập luyện.
  const eaten = 0;
  const burned = 0;
  const remaining = profile.targetKcal - eaten + burned;
  const today = format(new Date(), "EEEE, d 'tháng' M", { locale: vi });

  return (
    <Screen title="Hôm nay" subtitle={today.charAt(0).toUpperCase() + today.slice(1)}>
      <Card style={{ alignItems: 'center', paddingVertical: Spacing.four }}>
        <ThemedText type="small" themeColor="textSecondary">
          Calo còn lại
        </ThemedText>
        <ThemedText type="number" style={{ fontSize: 52, lineHeight: 60, color: theme.primary }}>
          {fmt(remaining)}
        </ThemedText>
        <View style={{ flexDirection: 'row', gap: Spacing.four, marginTop: Spacing.two }}>
          <MiniStat label="Mục tiêu" value={profile.targetKcal} />
          <MiniStat label="Đã ăn" value={eaten} />
          <MiniStat label="Đã đốt" value={burned} />
        </View>
      </Card>

      <Card>
        <ThemedText type="heading">Mục tiêu dinh dưỡng</ThemedText>
        <StatRow label="Đạm" value={`${profile.proteinG} g`} />
        <StatRow label="Tinh bột" value={`${profile.carbsG} g`} />
        <StatRow label="Chất béo" value={`${profile.fatG} g`} />
        <StatRow label="Nước" value={`${fmt(profile.waterMl / 1000)} lít`} />
      </Card>

      <Button title="⚖️  Nhập cân nặng hôm nay" variant="secondary" onPress={() => router.push('/weight/add')} />

      <ComingSoon phase="GĐ 2–5">
        Vòng calo theo bữa ăn thực tế, bài tập hôm nay và lời khuyên mỗi ngày.
      </ComingSoon>
    </Screen>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <ThemedText type="heading" style={{ fontVariant: ['tabular-nums'] }}>
        {fmt(value)}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}
