import { router } from 'expo-router';

import { ComingSoon } from '@/components/coming-soon';
import { Button, Screen } from '@/components/ui';

export default function FoodScreen() {
  return (
    <Screen title="Ăn uống" subtitle="Ghi lại các bữa ăn trong ngày.">
      <Button title="+ Thêm món" onPress={() => router.push('/food/add')} />
      <ComingSoon phase="GĐ 2">
        Nhật ký theo bữa sáng / trưa / tối / phụ, tìm ~150 món Việt (gõ không dấu cũng tìm được), tự
        thêm món, tổng hợp calo và macro trong ngày.
      </ComingSoon>
    </Screen>
  );
}
