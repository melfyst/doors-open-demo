import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackLink, PrimaryButton, SectionLabel, styles as ui } from '@/components/ui';
import { minsLabel, ticketLabel, useShow } from '@/lib/show-state';
import { colors } from '@/lib/theme';

export default function Board() {
  const s = useShow();
  // Your entrance first, then the others.
  const lines = [...s.lines].sort((a, b) => (a.id === s.myLine ? -1 : b.id === s.myLine ? 1 : 0));
  const mine = s.lines.find((l) => l.id === s.myLine);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={st.page}>
        <BackLink onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <Text style={st.h1}>Artist Name</Text>
        <View style={st.subRow}>
          <Text style={st.venue}>Venue, Berlin · Tonight</Text>
          <View style={st.ticket}>
            <Text style={st.ticketText}>{ticketLabel(s.ticket, mine)}</Text>
          </View>
        </View>

        <View style={[ui.card, st.big, s.doorsOpen && { backgroundColor: colors.tint }]}>
          <Text style={st.bigLabel}>Doors</Text>
          <View style={st.right}>
            <Text style={[st.bigValue, s.doorsOpen && { color: colors.accentDark }]}>
              {s.doorsOpen ? 'Open' : 'Not open yet'}
            </Text>
            <Text style={st.meta}>
              {s.doorsOpen ? `Confirmed by you & ${s.doorsFans} fans · just now` : 'Planned 19:00 · no fan reports'}
            </Text>
          </View>
        </View>

        <View style={[ui.card, st.big]}>
          <Text style={st.bigLabel}>On Stage</Text>
          <View style={st.right}>
            <Text style={st.bigValue}>{s.stage}</Text>
            <Text style={st.meta}>{s.stageNote}</Text>
          </View>
        </View>

        <SectionLabel>Lines Outside</SectionLabel>
        <View style={ui.card}>
          {lines.map((l, i) => (
            <View key={l.id} style={[st.line, i < lines.length - 1 && st.ruleBelow]}>
              <View>
                <View style={st.nameRow}>
                  <Text style={st.lineName}>{l.name}</Text>
                  {l.id === s.myLine ? (
                    <View style={st.you}>
                      <Text style={st.youText}>You</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={st.serves}>{l.serves}</Text>
              </View>
              <View style={st.right}>
                <Text style={st.lineStatus}>{l.status}</Text>
                <Text style={st.lineMeta}>{`${l.fans} fans · ${minsLabel(l.minsAgo)}`}</Text>
              </View>
            </View>
          ))}
        </View>

        <SectionLabel>Inside the Venue</SectionLabel>
        <View style={[ui.card, st.big]}>
          <Text style={st.bigLabel}>Merch line</Text>
          <View style={st.right}>
            <Text style={st.bigValue}>{s.merch}</Text>
            <Text style={st.meta}>{s.merchNote}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={st.footer}>
        <PrimaryButton label="Report what you see" onPress={() => router.push('/report')} />
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  page: { padding: 20, gap: 10, paddingBottom: 24 },
  h1: { fontSize: 32, fontWeight: '700', color: colors.ink },
  subRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  venue: { fontSize: 15, color: colors.quiet },
  ticket: { backgroundColor: colors.tint, borderRadius: 6, paddingVertical: 3, paddingHorizontal: 8 },
  ticketText: { fontSize: 12, color: colors.accentDark },
  big: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, paddingHorizontal: 22 },
  bigLabel: { fontSize: 17, fontWeight: '500', color: colors.ink, flexShrink: 0, marginRight: 12 },
  bigValue: { fontSize: 17, fontWeight: '700', color: colors.ink },
  meta: { fontSize: 12, color: colors.quiet },
  right: { alignItems: 'flex-end', flexShrink: 1 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18 },
  ruleBelow: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lineName: { fontSize: 17, fontWeight: '700', color: colors.ink },
  serves: { fontSize: 13, color: colors.quiet },
  you: { backgroundColor: colors.accent, borderRadius: 999, paddingVertical: 1, paddingHorizontal: 12 },
  youText: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  lineStatus: { fontSize: 17, fontWeight: '700', color: colors.ink },
  lineMeta: { fontSize: 13, color: colors.quiet },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
});
