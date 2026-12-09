import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { Button, ErrorText, Field, NumberInput, parseNumber, Screen } from '@/components/ui';
import { upsertWeight } from '@/db/repositories/weight-repo';
import { toISODate } from '@/domain/calculations';
import { useProfileStore } from '@/store/useProfileStore';

export default function AddWeightScreen() {
  const db = useSQLiteContext();
  const profile = useProfileStore((s) => s.profile);
  const [kg, setKg] = useState(profile ? String(profile.weightKg).replace('.', ',') : '');
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const value = parseNumber(kg);
    if (value === undefined || value < 30 || value > 300) {
      return setError('Cân nặng cần trong khoảng 30–300 kg.');
    }
    await upsertWeight(db, toISODate(new Date()), value);
    router.back();
  };

  return (
    <Screen
      subtitle="Mẹo: cân vào buổi sáng, sau khi đi vệ sinh và trước khi ăn để số liệu ổn định nhất."
      footer={
        <>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <Button title="Lưu" onPress={save} />
        </>
      }>
      <Field label="Cân nặng hôm nay">
        <NumberInput value={kg} onChangeText={setKg} unit="kg" />
      </Field>
    </Screen>
  );
}
