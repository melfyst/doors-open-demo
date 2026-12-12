import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors } from '@/lib/theme';

export function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

// The big purple button. Darkens while pressed, so the tap registers. Faded when disabled.
export function PrimaryButton({
  label,
  onPress,
  height = 56,
  disabled,
}: {
  label: string;
  onPress: () => void;
  height?: number;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primary,
        { height },
        pressed && { backgroundColor: colors.accentDark },
        disabled && { opacity: 0.4 },
      ]}>
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

// A white option. Purple when selected, grey while pressed.
export function OptionButton({
  label,
  sub,
  selected,
  onPress,
  style,
}: {
  label: string;
  sub?: string;
  selected?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        selected && styles.optionSelected,
        pressed && !selected && { backgroundColor: colors.chip },
        style,
      ]}>
      <Text style={styles.optionText}>{label}</Text>
      {sub ? <Text style={styles.optionSub}>{sub}</Text> : null}
    </Pressable>
  );
}

export function Row({ children, gap = 8 }: { children: React.ReactNode; gap?: number }) {
  return <View style={{ flexDirection: 'row', gap }}>{children}</View>;
}

export function Pill({ children, strong }: { children: string; strong?: boolean }) {
  return (
    <View style={[styles.pill, strong && { backgroundColor: colors.tint }]}>
      <Text style={[styles.pillText, strong && { color: colors.accentDark }]}>{children}</Text>
    </View>
  );
}

export function BackLink({ onPress, label = '← Shows' }: { onPress: () => void; label?: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={12}>
      <Text style={styles.back}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  sectionLabel: { fontSize: 15, fontWeight: '500', color: colors.quiet },
  primary: { borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontSize: 19, fontWeight: '700' },
  option: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  optionSelected: { borderColor: colors.accent, backgroundColor: colors.tint },
  optionText: { fontSize: 15, fontWeight: '600', color: colors.ink, textAlign: 'center' },
  optionSub: { fontSize: 11, color: colors.quiet, marginTop: 1, textAlign: 'center' },
  pill: { backgroundColor: colors.chip, borderRadius: 6, paddingVertical: 5, paddingHorizontal: 8 },
  pillText: { fontSize: 12, color: colors.ink },
  card: { backgroundColor: colors.card, borderRadius: 16 },
  back: { fontSize: 15, fontWeight: '500', color: colors.accent },
});
