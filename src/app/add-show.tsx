import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackLink, PrimaryButton, SectionLabel } from '@/components/ui';
import { GATES, useShow, type LineId, type TicketType } from '@/lib/show-state';
import { colors } from '@/lib/theme';

const TICKETS: { id: TicketType; sub: string }[] = [
  { id: 'GA', sub: 'Standing' },
  { id: 'Seated', sub: 'Tiers, balcony' },
  { id: 'VIP', sub: 'Early entry' },
];

export default function AddShow() {
  const s = useShow();
  const [ticket, setTicket] = useState<TicketType>(s.ticket);
  const [gate, setGate] = useState<LineId>(s.myLine === 'V' ? 'B' : s.myLine);

  const pickTicket = (t: TicketType) => {
    setTicket(t);
    if (t === 'GA') setGate('A');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={st.page}>
        <BackLink onPress={() => router.back()} />
        <Text style={st.h1}>Add a show</Text>

        <View style={st.selected}>
          <View>
            <Text style={st.artist}>Artist Name</Text>
            <Text style={st.venue}>Venue, Berlin · Doors 19:00</Text>
          </View>
          <Text style={st.selectedTag}>Selected</Text>
        </View>

        <SectionLabel>What tickets do you have?</SectionLabel>
        <View style={st.tickets}>
          {TICKETS.map((t) => {
            const on = ticket === t.id;
            return (
              <Pressable
                key={t.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => pickTicket(t.id)}
                style={({ pressed }) => [st.ticket, on && st.ticketOn, pressed && !on && { backgroundColor: colors.chip }]}>
                <Text style={st.ticketName}>{on ? `${t.id}  ✓` : t.id}</Text>
                <Text style={st.ticketSub}>{t.sub}</Text>
              </Pressable>
            );
          })}
        </View>

        {ticket === 'VIP' ? (
          <View style={st.vip}>
            <Text style={st.gateName}>VIP Entrance</Text>
            <Text style={st.gateSub}>Your ticket uses the early entry line</Text>
          </View>
        ) : (
          <>
            <SectionLabel>Your entrance (on your ticket)</SectionLabel>
            <View style={st.list}>
              {GATES.map((g, i) => {
                const on = gate === g.id;
                return (
                  <Pressable
                    key={g.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    onPress={() => setGate(g.id)}
                    style={({ pressed }) => [
                      st.gate,
                      i < GATES.length - 1 && st.ruleBelow,
                      on && { backgroundColor: colors.tint },
                      pressed && !on && { backgroundColor: colors.chip },
                    ]}>
                    <View>
                      <Text style={st.gateName}>{g.name}</Text>
                      <Text style={st.gateSub}>{g.serves}</Text>
                    </View>
                    {on ? <Text style={st.check}>✓</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
        <Text style={st.help}>
          Entrances come from the venue’s info. On show day you see your line first, and your reports go to it.
        </Text>
      </ScrollView>
      <View style={st.footer}>
        <PrimaryButton
          label="Add show"
          onPress={() => {
            s.setTicket(ticket, ticket === 'VIP' ? 'V' : gate);
            router.back();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  page: { padding: 20, gap: 12, paddingBottom: 24 },
  h1: { fontSize: 32, fontWeight: '700', color: colors.ink, marginBottom: 2 },
  selected: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 16,
    padding: 16,
    marginBottom: 6,
  },
  artist: { fontSize: 20, fontWeight: '700', color: colors.ink },
  venue: { fontSize: 15, color: colors.quiet },
  selectedTag: { fontSize: 15, fontWeight: '500', color: colors.accent },
  tickets: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  ticket: {
    flex: 1,
    height: 88,
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  ticketOn: { backgroundColor: colors.tint, borderColor: colors.accent },
  ticketName: { fontSize: 17, fontWeight: '700', color: colors.ink },
  ticketSub: { fontSize: 13, color: colors.quiet },
  list: { backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden' },
  gate: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18 },
  ruleBelow: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  gateName: { fontSize: 17, fontWeight: '600', color: colors.ink },
  gateSub: { fontSize: 13, color: colors.quiet },
  check: { fontSize: 16, color: colors.accent, fontWeight: '700' },
  vip: { backgroundColor: colors.tint, borderRadius: 16, padding: 16 },
  help: { fontSize: 14, lineHeight: 19, color: colors.ink },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
});
