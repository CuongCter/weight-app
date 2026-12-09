/**
 * Các khối giao diện nhỏ dùng lại ở nhiều màn hình.
 */
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// ---------- Screen: khung cuộn chung cho mọi màn hình ----------

export function Screen({
  title,
  subtitle,
  children,
  footer,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  /** Phần cố định ở dưới (VD: nút "Tiếp tục"). */
  footer?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.screenContent}>
        {title ? <ThemedText type="title">{title}</ThemedText> : null}
        {subtitle ? <ThemedText themeColor="textSecondary">{subtitle}</ThemedText> : null}
        {children}
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { borderTopColor: theme.border }]}>{footer}</View>
      ) : null}
    </View>
  );
}

// ---------- Card ----------

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }, style]}>{children}</View>
  );
}

// ---------- Button ----------

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}) {
  const theme = useTheme();
  const bg =
    variant === 'primary' ? theme.primary : variant === 'danger' ? theme.danger : theme.backgroundElement;
  const fg = variant === 'secondary' ? theme.text : theme.primaryText;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        variant === 'secondary' && { borderWidth: 1, borderColor: theme.border },
      ]}>
      <ThemedText type="heading" style={{ color: fg }}>
        {title}
      </ThemedText>
    </Pressable>
  );
}

// ---------- Field: nhãn + nội dung ----------

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <View style={{ gap: Spacing.two }}>
      <ThemedText type="smallBold">{label}</ThemedText>
      {children}
      {hint ? (
        <ThemedText type="small" themeColor="textSecondary">
          {hint}
        </ThemedText>
      ) : null}
    </View>
  );
}

// ---------- NumberInput: ô nhập số (chấp nhận cả dấu phẩy) ----------

/** "72,5" → 72.5 ; chuỗi rỗng / không hợp lệ → undefined */
export function parseNumber(text: string): number | undefined {
  const n = Number(text.replace(',', '.').trim());
  return text.trim() === '' || Number.isNaN(n) ? undefined : n;
}

export function NumberInput({
  value,
  onChangeText,
  unit,
  placeholder,
  decimal = true,
}: {
  value: string;
  onChangeText: (text: string) => void;
  unit?: string;
  placeholder?: string;
  decimal?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.input, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
        style={[styles.inputText, { color: theme.text }]}
      />
      {unit ? <ThemedText themeColor="textSecondary">{unit}</ThemedText> : null}
    </View>
  );
}

export function TextField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}) {
  const theme = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.textSecondary}
      multiline
      style={[
        styles.input,
        styles.inputText,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border, color: theme.text, minHeight: 80 },
      ]}
    />
  );
}

// ---------- ChoiceList: chọn 1 trong nhiều lựa chọn ----------

export interface Choice<T> {
  value: T;
  label: string;
  description?: string;
}

export function ChoiceList<T extends string | number>({
  choices,
  value,
  onChange,
  horizontal,
}: {
  choices: Choice<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  /** Xếp ngang (dùng cho lựa chọn ngắn như số buổi/tuần). */
  horizontal?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={horizontal ? styles.choiceRow : styles.choiceColumn}>
      {choices.map((c) => {
        const selected = c.value === value;
        return (
          <Pressable
            key={String(c.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(c.value)}
            style={[
              styles.choice,
              horizontal && styles.choiceHorizontal,
              {
                backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement,
                borderColor: selected ? theme.primary : theme.border,
              },
            ]}>
            <ThemedText type="smallBold" style={horizontal && { textAlign: 'center' }}>
              {c.label}
            </ThemedText>
            {c.description ? (
              <ThemedText type="small" themeColor="textSecondary">
                {c.description}
              </ThemedText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- StatRow: một dòng "nhãn ....... giá trị" ----------

export function StatRow({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={styles.statRow}>
      <View style={{ flex: 1 }}>
        <ThemedText>{label}</ThemedText>
        {hint ? (
          <ThemedText type="small" themeColor="textSecondary">
            {hint}
          </ThemedText>
        ) : null}
      </View>
      <ThemedText type="heading" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </ThemedText>
    </View>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <ThemedText type="small" themeColor="danger">
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  footer: {
    padding: Spacing.three,
    paddingBottom: Spacing.five,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
  },
  card: {
    borderRadius: Radius.large,
    borderCurve: 'continuous',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  button: {
    minHeight: 52,
    borderRadius: Radius.medium,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.medium,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  inputText: {
    flex: 1,
    fontSize: 18,
    paddingVertical: 14,
  },
  choiceColumn: { gap: Spacing.two },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  choice: {
    borderWidth: 1.5,
    borderRadius: Radius.medium,
    borderCurve: 'continuous',
    padding: Spacing.three,
    gap: Spacing.half,
  },
  choiceHorizontal: {
    minWidth: 56,
    alignItems: 'center',
    paddingVertical: Spacing.two + 4,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    gap: Spacing.three,
  },
});
