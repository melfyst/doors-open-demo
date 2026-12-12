import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, PASSPORT_NAME } from '@/lib/theme';

// Two tabs: Shows and the passport. The account lives inside the passport tab.
export function TabBar({ active }: { active: 'shows' | 'passport' }) {
  const insets = useSafeAreaInsets();
  const tab = (key: 'shows' | 'passport', label: string, href: '/' | '/passport') => (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active === key }}
      onPress={() => active !== key && router.replace(href)}
      style={styles.tab}>
      <View style={[styles.icon, key === 'shows' ? styles.iconWide : styles.iconTall, active === key && { borderColor: colors.accent }]} />
      <Text style={[styles.label, active === key && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {tab('shows', 'Shows', '/')}
      {tab('passport', PASSPORT_NAME, '/passport')}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    backgroundColor: colors.card,
    paddingTop: 10,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4, minHeight: 44 },
  icon: { borderRadius: 4, borderWidth: 2, borderColor: colors.quiet },
  iconWide: { width: 24, height: 16, marginTop: 3, marginBottom: 3 },
  iconTall: { width: 16, height: 22 },
  label: { fontSize: 13, fontWeight: '600', color: colors.quiet },
  labelActive: { color: colors.accent, fontWeight: '700' },
});
