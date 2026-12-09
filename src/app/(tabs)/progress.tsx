import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { ComingSoon } from '@/components/coming-soon';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Screen, StatRow } from '@/components/ui';
import { getWeights } from '@/db/repositories/weight-repo';
import type { WeightPoint } from '@/domain/calculations';
import { fmt } from '@/domain/labels';

export default function ProgressScreen() {
  const db = useSQLiteContext();
  const [weights, setWeights] = useState<WeightPoint[]>([]);

  // Tải lại mỗi khi quay về tab này (VD: sau khi nhập cân).
  useFocusEffect(
    useCallback(() => {
      getWeights(db).then(setWeights);
    }, [db]),
  );

  const recent = [...weights].reverse().slice(0, 10);

  return (
    <Screen title="Tiến độ" subtitle="Theo dõi cân nặng theo thời gian.">
      <Button title="⚖️  Nhập cân nặng" variant="secondary" onPress={() => router.push('/weight/add')} />
      <Card>
        <ThemedText type="heading">Các lần cân gần đây</ThemedText>
        {recent.length === 0 ? (
          <ThemedText themeColor="textSecondary">Chưa có dữ liệu.</ThemedText>
        ) : (
          recent.map((w) => (
            <StatRow
              key={w.date}
              label={format(new Date(`${w.date}T00:00:00`), 'EEEE, dd/MM/yyyy', { locale: vi })}
              value={`${fmt(w.kg)} kg`}
            />
          ))
        )}
      </Card>
      <ComingSoon phase="GĐ 3">
        Biểu đồ cân nặng kèm đường xu hướng 7 ngày (1 tuần / 1 tháng / 3 tháng), biểu đồ calo, chuỗi ngày
        ghi nhật ký và báo cáo tuần.
      </ComingSoon>
    </Screen>
  );
}
