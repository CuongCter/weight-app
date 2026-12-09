import { router } from 'expo-router';
import { useState } from 'react';

import { Button, ChoiceList, ErrorText, Field, Screen } from '@/components/ui';
import { EXPERIENCE_CHOICES, LOCATION_CHOICES, SESSIONS_CHOICES } from '@/domain/labels';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function TrainingStep() {
  const { draft, update } = useOnboardingStore();
  const [error, setError] = useState<string | null>(null);

  const next = () => {
    if (!draft.experience) return setError('Hãy chọn trình độ tập.');
    if (!draft.location) return setError('Hãy chọn nơi tập.');
    setError(null);
    router.push('/onboarding/diet');
  };

  return (
    <Screen
      title="Tập luyện"
      subtitle="Bước 4/5 · Dùng để tạo lịch tập hằng tuần cho bạn."
      footer={
        <>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Button title="Tiếp tục" onPress={next} />
        </>
      }>
      <Field label="Trình độ">
        <ChoiceList
          choices={EXPERIENCE_CHOICES}
          value={draft.experience}
          onChange={(experience) => update({ experience })}
        />
      </Field>
      <Field label="Số buổi tập mỗi tuần">
        <ChoiceList
          choices={SESSIONS_CHOICES}
          value={draft.sessionsPerWeek}
          onChange={(sessionsPerWeek) => update({ sessionsPerWeek })}
          horizontal
        />
      </Field>
      <Field label="Nơi tập">
        <ChoiceList
          choices={LOCATION_CHOICES}
          value={draft.location}
          onChange={(location) => update({ location })}
        />
      </Field>
    </Screen>
  );
}
