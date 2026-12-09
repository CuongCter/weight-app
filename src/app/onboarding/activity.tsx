import { router } from 'expo-router';
import { useState } from 'react';

import { Button, ChoiceList, ErrorText, Screen } from '@/components/ui';
import { ACTIVITY_CHOICES } from '@/domain/labels';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function ActivityStep() {
  const { draft, update } = useOnboardingStore();
  const [error, setError] = useState<string | null>(null);

  const next = () => {
    if (!draft.activityLevel) return setError('Hãy chọn mức vận động.');
    setError(null);
    router.push('/onboarding/training');
  };

  return (
    <Screen
      title="Mức vận động"
      subtitle="Bước 3/5 · Tính cả công việc và tập luyện trong một tuần bình thường."
      footer={
        <>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Button title="Tiếp tục" onPress={next} />
        </>
      }>
      <ChoiceList
        choices={ACTIVITY_CHOICES}
        value={draft.activityLevel}
        onChange={(activityLevel) => update({ activityLevel })}
      />
    </Screen>
  );
}
