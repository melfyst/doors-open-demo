import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TabBar } from '@/components/tab-bar';
import { SectionLabel, styles as ui } from '@/components/ui';
import { useShow } from '@/lib/show-state';
import { colors, PASSPORT_NAME } from '@/lib/theme';

// The concert log: fills in from the shows you report at. Sample data for the demo.
export default function ConcertLog() {
  const s = useShow();
  const shows = [
    { key: 'tonight', venue: 'Venue, Berlin · Tonight', updates: s.tonightUpdates },
    { key: 'sep', venue: 'Venue, Berlin · 12 Sep', updates: 5 },
    { key: 'jun', venue: 'Venue, London · 21 Jun', updates: 3 },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={st.page}>
        <Text style={st.h1}>{PASSPORT_NAME.replace(/\b\w/g, (c) => c.toUpperCase())}</Text>
        <Text style={st.sub}>Fills in from the shows you report at</Text>

        <View style={st.grid}>
          <View style={st.tile}>
            <Text style={st.big}>{s.showsReported}</Text>
            <Text style={st.tileLabel}>shows this year</Text>
          </View>
          <View style={st.tile}>
            <Text style={st.big}>3</Text>
            <Text style={st.tileLabel}>artists seen</Text>
          </View>
          <View style={st.tile}>
            <Text style={st.big}>{s.updatesPosted}</Text>
            <Text style={st.tileLabel}>updates posted</Text>
          </View>
          <View style={[st.tile, st.tileHighlight]}>
            <Text style={st.big}>{s.firstToDoors ? '3×' : '2×'}</Text>
            <Text style={st.tileLabel}>first to report doors</Text>
          </View>
        </View>

        <SectionLabel>Your shows</SectionLabel>
        <View style={ui.card}>
          {shows.map((p, i) => (
            <View key={p.key} style={[st.row, i < shows.length - 1 && st.ruleBelow]}>
              <View style={{ flexShrink: 1 }}>
                <Text style={st.artist}>Artist Name</Text>
                <Text style={st.venue}>{p.venue}</Text>
              </View>
              <Text style={st.updates}>{`${p.updates} updates`}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <TabBar active="passport" />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, paddingTop: 36, gap: 8, paddingBottom: 32 },
  h1: { fontSize: 30, fontWeight: '700', color: colors.ink },
  sub: { fontSize: 14, color: colors.quiet, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  tile: { flexBasis: '48%', flexGrow: 1, backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 14, minHeight: 92, justifyContent: 'center' },
  tileHighlight: { backgroundColor: colors.tint, borderColor: colors.tint },
  big: { fontSize: 32, fontWeight: '700', color: colors.ink },
  tileLabel: { fontSize: 14, color: colors.ink },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 14 },
  ruleBelow: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  artist: { fontSize: 15, fontWeight: '600', color: colors.ink },
  venue: { fontSize: 13, color: colors.quiet },
  updates: { fontSize: 13, color: colors.quiet },
});
