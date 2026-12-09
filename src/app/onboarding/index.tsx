import { router } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Button, Card } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useOnboardingStore } from '@/store/useOnboardingStore';

export default function WelcomeScreen() {
  const theme = useTheme();
  const clear = useOnboardingStore((s) => s.clear);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ flex: 1, padding: Spacing.four, gap: Spacing.four, justifyContent: 'center' }}>
        <ThemedText style={{ fontSize: 64, lineHeight: 76 }}>🥗</ThemedText>
        <ThemedText type="title">Chào bạn!</ThemedText>
        <ThemedText themeColor="textSecondary" style={{ fontSize: 18, lineHeight: 26 }}>
          Trả lời vài câu hỏi ngắn (khoảng 1 phút) để app tính lượng calo, chất dinh dưỡng và lịch tập
          phù hợp với bạn.
        </ThemedText>
        <Card>
          <ThemedText type="small" themeColor="textSecondary">
            ⚠️ App chỉ mang tính tham khảo, không thay thế lời khuyên của bác sĩ hay chuyên gia dinh
            dưỡng. Nếu bạn có bệnh lý, đang mang thai hoặc cho con bú, hãy hỏi ý kiến chuyên gia trước
            khi thay đổi chế độ ăn và tập luyện.
          </ThemedText>
        </Card>
      </View>
      <View style={{ padding: Spacing.four }}>
        <Button
          title="Bắt đầu"
          onPress={() => {
            clear();
            router.push('/onboarding/body');
          }}
        />
      </View>
    </SafeAreaView>
  );
}
