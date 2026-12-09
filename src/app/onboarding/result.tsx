import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { MetricsSummary } from '@/components/metrics-summary';
import { Button, ErrorText, Screen } from '@/components/ui';
import { calcProfileMetrics } from '@/domain/calculations';
import { isCompleteDraft, useOnboardingStore } from '@/store/useOnboardingStore';
import { useProfileStore } from '@/store/useProfileStore';

export default function ResultStep() {
  const db = useSQLiteContext();
  const draft = useOnboardingStore((s) => s.draft);
  const save = useProfileStore((s) => s.save);
  const [saving, setSaving] = useState(false);

  const metrics = useMemo(() => (isCompleteDraft(draft) ? calcProfileMetrics(draft) : null), [draft]);

  if (!isCompleteDraft(draft) || !metrics) {
    return (
      <Screen title="Thiếu thông tin">
        <ErrorText>Có bước bạn chưa điền. Hãy quay lại để hoàn thành.</ErrorText>
        <Button title="Làm lại từ đầu" onPress={() => router.replace('/onboarding')} />
      </Screen>
    );
  }

  const onSave = async () => {
    setSaving(true);
    try {
      // Lưu xong, profile khác null → layout gốc tự chuyển sang các tab chính.
      await save(db, draft);
    } catch (e) {
      setSaving(false);
      Alert.alert('Không lưu được', String(e));
    }
  };

  return (
    <Screen
      title="Kế hoạch của bạn"
      subtitle="Đây là điểm khởi đầu — sau vài tuần theo dõi, app sẽ giúp bạn điều chỉnh cho sát thực tế."
      footer={<Button title={saving ? 'Đang lưu…' : 'Lưu và bắt đầu'} onPress={onSave} disabled={saving} />}>
      <MetricsSummary input={draft} metrics={metrics} />
    </Screen>
  );
}
