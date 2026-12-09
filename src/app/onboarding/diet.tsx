import { router } from 'expo-router';

import { Button, ChoiceList, Field, Screen, TextField } from '@/components/ui';
import { MEALS_CHOICES } from '@/domain/labels';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function DietStep() {
  const { draft, update } = useOnboardingStore();

  return (
    <Screen
      title="Ăn uống"
      subtitle="Bước 5/5 · Dùng để chia calo theo bữa và gợi ý thực đơn."
      footer={<Button title="Xem kết quả" onPress={() => router.push('/onboarding/result')} />}>
      <Field label="Số bữa ăn mỗi ngày" hint="Tính cả bữa phụ.">
        <ChoiceList
          choices={MEALS_CHOICES}
          value={draft.mealsPerDay}
          onChange={(mealsPerDay) => update({ mealsPerDay })}
          horizontal
        />
      </Field>
      <Field label="Dị ứng / ăn chay (tuỳ chọn)">
        <TextField
          value={draft.dietNotes ?? ''}
          onChangeText={(dietNotes) => update({ dietNotes })}
          placeholder="VD: ăn chay, dị ứng hải sản, không ăn được sữa…"
        />
      </Field>
    </Screen>
  );
}
