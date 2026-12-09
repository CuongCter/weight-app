import { router } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { Button, ChoiceList, ErrorText, Field, NumberInput, parseNumber, Screen } from '@/components/ui';
import { calcBMI } from '@/domain/calculations';
import { fmt, GOAL_CHOICES, RATE_CHOICES } from '@/domain/labels';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function GoalStep() {
  const { draft, update } = useOnboardingStore();
  const [target, setTarget] = useState(draft.targetKg?.toString() ?? '');
  const [error, setError] = useState<string | null>(null);

  const current = draft.weightKg ?? 0;
  const targetNum = parseNumber(target);
  // Gợi ý: cảnh báo nếu cân mục tiêu làm BMI xuống dưới 18,5
  const targetBmi = targetNum && draft.heightCm ? calcBMI(targetNum, draft.heightCm) : undefined;

  const next = () => {
    if (!draft.goal) return setError('Hãy chọn mục tiêu.');

    if (draft.goal === 'maintain') {
      update({ targetKg: current });
    } else {
      if (targetNum === undefined || targetNum < 30 || targetNum > 300)
        return setError('Cân nặng mục tiêu cần trong khoảng 30–300 kg.');
      if (draft.goal === 'lose' && targetNum >= current)
        return setError(`Muốn giảm cân thì mục tiêu phải nhỏ hơn ${fmt(current)} kg.`);
      if (draft.goal === 'gain' && targetNum <= current)
        return setError(`Muốn tăng cân thì mục tiêu phải lớn hơn ${fmt(current)} kg.`);
      if (!draft.ratePerWeek) return setError('Hãy chọn tốc độ.');
      update({ targetKg: targetNum });
    }
    setError(null);
    router.push('/onboarding/activity');
  };

  return (
    <Screen
      title="Mục tiêu"
      subtitle={`Bước 2/5 · Cân nặng hiện tại: ${fmt(current)} kg`}
      footer={
        <>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Button title="Tiếp tục" onPress={next} />
        </>
      }>
      <Field label="Bạn muốn">
        <ChoiceList choices={GOAL_CHOICES} value={draft.goal} onChange={(goal) => update({ goal })} />
      </Field>

      {draft.goal && draft.goal !== 'maintain' ? (
        <>
          <Field label="Cân nặng mục tiêu">
            <NumberInput value={target} onChangeText={setTarget} unit="kg" placeholder="VD: 58" />
          </Field>
          {targetBmi !== undefined && targetBmi < 18.5 ? (
            <ThemedText type="small" themeColor="warning">
              Cân nặng này ứng với BMI {fmt(targetBmi)} — dưới mức bình thường (18,5). Bạn nên chọn mục
              tiêu cao hơn.
            </ThemedText>
          ) : null}
          <Field label="Tốc độ mong muốn">
            <ChoiceList
              choices={RATE_CHOICES}
              value={draft.ratePerWeek}
              onChange={(ratePerWeek) => update({ ratePerWeek })}
            />
          </Field>
        </>
      ) : null}
    </Screen>
  );
}
