import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, PASSPORT_NAME } from '@/lib/theme';

// Two tabs: Shows and the passport. The account lives inside the passport tab.
export function TabBar({ active }: { active: 'shows' | 'passport' }) {
  const insets = useSafeAreaInsets();
  const tab = (key: 'shows' | 'passport', label: string, href: '/' | '/passport') => {
    const tint = active === key ? colors.accent : colors.quiet;
    return (
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: active === key }}
        onPress={() => active !== key && router.replace(href)}
        style={styles.tab}>
        {key === 'shows' ? (
          // Columns icon, as in the Figma.
          <View style={[styles.icon, styles.iconWide, { borderColor: tint }]}>
            <View style={[styles.divider, { backgroundColor: tint }]} />
            <View style={{ flex: 1 }} />
            <View style={[styles.divider, { backgroundColor: tint }]} />
          </View>
        ) : (
          // ID badge icon: a head and shoulders on a card.
          <View style={[styles.icon, styles.iconTall, { borderColor: tint }]}>
            <View style={[styles.head, { borderColor: tint }]} />
            <View style={[styles.shoulders, { borderColor: tint }]} />
          </View>
        )}
        <Text style={[styles.label, active === key && styles.labelActive]}>{label}</Text>
      </Pressable>
    );
  };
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
  icon: { borderRadius: 3, borderWidth: 1.5, borderColor: colors.quiet },
  iconWide: { width: 28, height: 20, marginTop: 1, marginBottom: 1, flexDirection: 'row', paddingHorizontal: 5 },
  iconTall: { width: 18, height: 22, alignItems: 'center', paddingTop: 4 },
  divider: { width: 1.5, alignSelf: 'stretch' },
  head: { width: 6, height: 6, borderRadius: 3, borderWidth: 1.5 },
  shoulders: { width: 10, height: 4, borderTopLeftRadius: 5, borderTopRightRadius: 5, borderWidth: 1.5, borderBottomWidth: 0, marginTop: 1 },
  label: { fontSize: 13, fontWeight: '600', color: colors.quiet },
  labelActive: { color: colors.accent, fontWeight: '700' },
});
