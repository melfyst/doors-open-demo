import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TabBar } from '@/components/tab-bar';
import { Pill, SectionLabel, styles as ui } from '@/components/ui';
import { ticketLabel, useShow } from '@/lib/show-state';
import { colors } from '@/lib/theme';

export default function Shows() {
  const s = useShow();
  const mine = s.lines.find((l) => l.id === s.myLine);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={st.page}>
        <View style={st.titleRow}>
          <Text style={st.h1}>Your Shows</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/add-show')}
            style={({ pressed }) => [st.addBtn, pressed && { backgroundColor: colors.accentDark }]}>
            <Text style={st.addText}>+ Add a show</Text>
          </Pressable>
        </View>

        <SectionLabel>Tonight</SectionLabel>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/board')}
          style={({ pressed }) => [st.tonight, pressed && { backgroundColor: colors.chip }]}>
          <View style={st.spread}>
            <View style={st.live}>
              <Text style={st.liveText}>•LIVE</Text>
            </View>
            <Text style={st.quiet}>12 fans reporting</Text>
          </View>
          <View>
            <Text style={st.artist}>Artist Name</Text>
            <Text style={st.venue}>Venue, Berlin · Doors 19:00</Text>
          </View>
          <View style={st.pills}>
            <Pill strong>{`Your ticket: ${ticketLabel(s.ticket, mine)}`}</Pill>
            <Pill strong={s.doorsOpen}>{s.doorsOpen ? 'Doors: open' : 'Doors: not yet'}</Pill>
            {mine ? <Pill>{`${mine.name} line: ${mine.status.toLowerCase()}`}</Pill> : null}
          </View>
          <Text style={st.link}>Open live board →</Text>
        </Pressable>

        <View style={{ height: 8 }} />
        <SectionLabel>Coming Up</SectionLabel>
        <View style={ui.card}>
          {[
            { d: '14', m: 'NOV' },
            { d: '2', m: 'DEC' },
          ].map((x, i) => (
            <View key={x.d} style={[st.upcoming, i === 0 && st.ruleBelow]}>
              <View style={st.date}>
                <Text style={st.day}>{x.d}</Text>
                <Text style={st.month}>{x.m}</Text>
              </View>
              <View>
                <Text style={st.upArtist}>Artist Name</Text>
                <Text style={st.upVenue}>Venue, Berlin</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <TabBar active="shows" />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  page: { padding: 20, paddingTop: 36, gap: 10, paddingBottom: 32 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  h1: { fontSize: 32, fontWeight: '700', color: colors.ink },
  addBtn: { backgroundColor: colors.accent, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 16 },
  addText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  tonight: { backgroundColor: colors.card, borderWidth: 2, borderColor: colors.ink, borderRadius: 18, padding: 16, gap: 8 },
  spread: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  live: { backgroundColor: colors.accent, borderRadius: 999, paddingVertical: 2, paddingHorizontal: 8 },
  liveText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  quiet: { fontSize: 14, color: colors.quiet },
  artist: { fontSize: 21, fontWeight: '700', color: colors.ink },
  venue: { fontSize: 15, color: colors.quiet },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  link: { fontSize: 16, fontWeight: '500', color: colors.accent, marginTop: 4 },
  upcoming: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18 },
  ruleBelow: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  date: { width: 40, alignItems: 'center' },
  day: { fontSize: 20, fontWeight: '700', color: colors.ink },
  month: { fontSize: 13, color: colors.ink },
  upArtist: { fontSize: 15, fontWeight: '600', color: colors.ink },
  upVenue: { fontSize: 14, color: colors.quiet },
});
