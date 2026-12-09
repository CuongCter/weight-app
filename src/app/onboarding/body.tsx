import { router } from 'expo-router';
import { useState } from 'react';

import { Button, ChoiceList, ErrorText, Field, NumberInput, parseNumber, Screen } from '@/components/ui';
import { SEX_CHOICES } from '@/domain/labels';
import { useOnboardingStore } from '@/store/useOnboardingStore';

const THIS_YEAR = new Date().getFullYear();

export default function BodyStep() {
  const { draft, update } = useOnboardingStore();
  const [birthYear, setBirthYear] = useState(draft.birthYear?.toString() ?? '');
  const [height, setHeight] = useState(draft.heightCm?.toString() ?? '');
  const [weight, setWeight] = useState(draft.weightKg?.toString() ?? '');
  const [error, setError] = useState<string | null>(null);

  const next = () => {
    const by = parseNumber(birthYear);
    const h = parseNumber(height);
    const w = parseNumber(weight);
    if (!draft.sex) return setError('Hãy chọn giới tính.');
    if (by === undefined || by < THIS_YEAR - 100 || by > THIS_YEAR - 13)
      return setError(`Năm sinh cần trong khoảng ${THIS_YEAR - 100}–${THIS_YEAR - 13}.`);
    if (h === undefined || h < 120 || h > 230) return setError('Chiều cao cần trong khoảng 120–230 cm.');
    if (w === undefined || w < 30 || w > 300) return setError('Cân nặng cần trong khoảng 30–300 kg.');

    update({ birthYear: Math.round(by), heightCm: h, weightKg: w });
    setError(null);
    router.push('/onboarding/goal');
  };

  return (
    <Screen
      title="Về bạn"
      subtitle="Bước 1/5 · Dùng để tính lượng calo cơ thể cần mỗi ngày."
      footer={
        <>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Button title="Tiếp tục" onPress={next} />
        </>
      }>
      <Field label="Giới tính">
        <ChoiceList choices={SEX_CHOICES} value={draft.sex} onChange={(sex) => update({ sex })} horizontal />
      </Field>
      <Field label="Năm sinh">
        <NumberInput value={birthYear} onChangeText={setBirthYear} placeholder="VD: 1995" decimal={false} />
      </Field>
      <Field label="Chiều cao">
        <NumberInput value={height} onChangeText={setHeight} unit="cm" placeholder="VD: 165" />
      </Field>
      <Field label="Cân nặng hiện tại">
        <NumberInput value={weight} onChangeText={setWeight} unit="kg" placeholder="VD: 62,5" />
      </Field>
    </Screen>
  );
}
