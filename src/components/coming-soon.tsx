import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui';

/** Thẻ đánh dấu tính năng sẽ làm ở giai đoạn sau. */
export function ComingSoon({ phase, children }: { phase: string; children: string }) {
  return (
    <Card>
      <ThemedText type="smallBold" themeColor="textSecondary">
        🚧 Sắp có · {phase}
      </ThemedText>
      <ThemedText themeColor="textSecondary">{children}</ThemedText>
    </Card>
  );
}
