import { View } from 'react-native';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

import { ThemedText } from '@/components/themed-text';
import { Card, StatRow } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { BMI_LABELS, type ProfileInput, type ProfileMetrics } from '@/domain/calculations';
import { fmt } from '@/domain/labels';
import { useTheme } from '@/hooks/use-theme';

/** Thẻ hiển thị các chỉ số đã tính: calo mục tiêu, macro, BMI, BMR, TDEE, nước, ngày đạt mục tiêu. */
export function MetricsSummary({ input, metrics }: { input: ProfileInput; metrics: ProfileMetrics }) {
  const theme = useTheme();
  const bmiColor =
    metrics.bmiCategory === 'normal' ? theme.primary : metrics.bmiCategory === 'obese' ? theme.danger : theme.warning;

  return (
    <View style={{ gap: Spacing.three }}>
      {/* Calo mục tiêu — con số quan trọng nhất */}
      <Card style={{ alignItems: 'center', paddingVertical: Spacing.four }}>
        <ThemedText type="small" themeColor="textSecondary">
          Calo mục tiêu mỗi ngày
        </ThemedText>
        <ThemedText type="number" style={{ fontSize: 48, lineHeight: 56, color: theme.primary }}>
          {fmt(metrics.targetKcal)}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          kcal
        </ThemedText>
      </Card>

      {metrics.warnings.map((w) => (
        <ThemedText key={w} type="small" themeColor="warning">
          ⚠️ {w}
        </ThemedText>
      ))}

      {/* Macro */}
      <Card>
        <ThemedText type="heading">Chất dinh dưỡng mỗi ngày</ThemedText>
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          <MacroBox label="Đạm" grams={metrics.proteinG} color="#E5484D" />
          <MacroBox label="Tinh bột" grams={metrics.carbsG} color="#F5A524" />
          <MacroBox label="Chất béo" grams={metrics.fatG} color="#3E8EF7" />
        </View>
      </Card>

      {/* Chỉ số cơ thể */}
      <Card>
        <StatRow
          label="BMI"
          hint="Chuẩn châu Á"
          value={`${fmt(metrics.bmi)} · ${BMI_LABELS[metrics.bmiCategory]}`}
        />
        <ThemedText type="small" style={{ color: bmiColor, marginTop: -Spacing.one }}>
          {bmiAdvice(metrics.bmiCategory)}
        </ThemedText>
        <StatRow label="BMR" hint="Năng lượng khi nghỉ hoàn toàn" value={`${fmt(metrics.bmr)} kcal`} />
        <StatRow label="TDEE" hint="Năng lượng tiêu hao cả ngày" value={`${fmt(metrics.tdee)} kcal`} />
        <StatRow label="Nước" hint="Khoảng 35 ml/kg" value={`${fmt(metrics.waterMl / 1000)} lít`} />
      </Card>

      {/* Dự kiến */}
      {metrics.goalDate && metrics.weeksToGoal ? (
        <Card>
          <ThemedText type="heading">Dự kiến đạt {fmt(input.targetKg)} kg</ThemedText>
          <ThemedText>
            Khoảng <ThemedText type="smallBold">{metrics.weeksToGoal} tuần</ThemedText> — vào{' '}
            <ThemedText type="smallBold">
              {format(new Date(`${metrics.goalDate}T00:00:00`), "d 'tháng' M, yyyy", { locale: vi })}
            </ThemedText>
            .
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Cân nặng mỗi ngày dao động do nước và thức ăn — hãy nhìn xu hướng theo tuần.
          </ThemedText>
        </Card>
      ) : null}
    </View>
  );
}

function MacroBox({ label, grams, color }: { label: string; grams: number; color: string }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flex: 1,
        borderRadius: 12,
        borderCurve: 'continuous',
        padding: Spacing.two + 2,
        backgroundColor: theme.background,
        borderTopWidth: 3,
        borderTopColor: color,
        gap: Spacing.half,
      }}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="heading" style={{ fontVariant: ['tabular-nums'] }}>
        {grams} g
      </ThemedText>
    </View>
  );
}

function bmiAdvice(c: ProfileMetrics['bmiCategory']): string {
  switch (c) {
    case 'underweight':
      return 'Bạn đang thiếu cân — nên ưu tiên ăn đủ và tăng cơ.';
    case 'normal':
      return 'Cân nặng của bạn đang ở mức khoẻ mạnh.';
    case 'overweight':
      return 'Bạn hơi thừa cân — giảm nhẹ sẽ tốt cho sức khoẻ.';
    case 'obese':
      return 'Theo chuẩn châu Á, giảm cân sẽ giúp giảm nguy cơ bệnh tim mạch, tiểu đường.';
  }
}
