import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackLink, OptionButton, PrimaryButton, Row, SectionLabel } from '@/components/ui';
import { GATES, useShow, type LineId, type TicketType } from '@/lib/show-state';
import { colors } from '@/lib/theme';

const TICKETS: { id: TicketType; sub: string }[] = [
  { id: 'GA', sub: 'Standing' },
  { id: 'Seated', sub: 'Tiers, balcony' },
  { id: 'VIP', sub: 'Early entry' },
];

// "14.11.2026", "14/11/2026", "14-11-2026" or "2026-11-14" → "2026-11-14". Null if it isn't a real date.
function parseDate(text: string): string | null {
  const t = text.trim();
  let d: number, m: number, y: number;
  const iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const eu = t.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (iso) [y, m, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  else if (eu) [d, m, y] = [Number(eu[1]), Number(eu[2]), Number(eu[3])];
  else return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// "19:00", "19.00", "1900", "7:30" → "19:00". Null if it isn't a time.
function parseTime(text: string): string | null {
  const t = text.trim().match(/^(\d{1,2})[:.]?(\d{2})$/);
  if (!t || Number(t[1]) > 23 || Number(t[2]) > 59) return null;
  return `${t[1].padStart(2, '0')}:${t[2]}`;
}

function niceDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  error,
  optional,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  error?: string | null;
  optional?: boolean;
}) {
  return (
    <View style={st.field}>
      <Text style={st.fieldLabel}>
        {label}
        {optional ? <Text style={st.optional}>  optional</Text> : null}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#A9A5AE"
        accessibilityLabel={label}
        style={[st.input, error ? { borderColor: '#C2410C' } : null]}
      />
      {error ? <Text style={st.error}>{error}</Text> : null}
    </View>
  );
}

export default function AddShow() {
  const s = useShow();
  const [step, setStep] = useState<'fill' | 'review'>('fill');
  const [method, setMethod] = useState<'type' | 'screenshot'>('type');
  const [screenshot, setScreenshot] = useState<string | undefined>();
  const [artist, setArtist] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [doors, setDoors] = useState('');
  const [seat, setSeat] = useState('');
  const [ticket, setTicket] = useState<TicketType>('Seated');
  const [gate, setGate] = useState<LineId>('B');
  const [tried, setTried] = useState(false); // only show "missing" errors after pressing Review

  const isoDate = parseDate(date);
  const doorsTime = doors.trim() ? parseTime(doors) : null;
  const errors = {
    artist: !artist.trim() ? 'Add the artist' : null,
    venue: !venue.trim() ? 'Add the venue' : null,
    city: !city.trim() ? 'Add the city' : null,
    date: !date.trim() ? 'Add the date' : !isoDate ? 'Use day.month.year, like 14.11.2026' : null,
    doors: doors.trim() && !doorsTime ? 'Use a time like 19:00' : null,
  };
  const ok = Object.values(errors).every((e) => !e);
  const show = (key: keyof typeof errors) => (tried || key === 'doors' ? errors[key] : null);

  const pickTicket = (t: TicketType) => {
    setTicket(t);
    if (t === 'GA') setGate('A');
    if (t === 'Seated' && gate === 'A') setGate('B');
  };

  const pickScreenshot = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) setScreenshot(res.assets[0].uri);
  };

  const finalGate: LineId = ticket === 'VIP' ? 'V' : gate;
  const gateInfo = ticket === 'VIP' ? { name: 'VIP Entrance', serves: 'Early entry' } : GATES.find((g) => g.id === gate)!;

  if (step === 'review') {
    const rows: [string, string][] = [
      ['Date', niceDate(isoDate!)],
      ['Doors', doorsTime ?? 'Not known yet'],
      ['Ticket', ticket],
      ['Entrance', `${gateInfo.name} · ${gateInfo.serves}`],
      ['Seat / section', seat.trim() || 'Not added'],
    ];
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScrollView contentContainerStyle={st.page}>
          <BackLink label="← Edit details" onPress={() => setStep('fill')} />
          <Text style={st.h1}>Check your show</Text>

          <View style={st.selected}>
            <Text style={st.artist}>{artist.trim()}</Text>
            <Text style={st.venue}>{`${venue.trim()}, ${city.trim()}`}</Text>
          </View>

          <View style={st.list}>
            {rows.map(([k, v], i) => (
              <View key={k} style={[st.reviewRow, i < rows.length - 1 && st.ruleBelow]}>
                <Text style={st.reviewKey}>{k}</Text>
                <Text style={[st.reviewValue, (v === 'Not known yet' || v === 'Not added') && { color: colors.quiet }]}>{v}</Text>
              </View>
            ))}
          </View>

          {screenshot ? (
            <>
              <SectionLabel>Your ticket</SectionLabel>
              <Image source={{ uri: screenshot }} style={st.shot} resizeMode="contain" accessibilityLabel="Ticket screenshot" />
            </>
          ) : null}
          <Text style={st.help}>The show goes under Coming Up. On show day you see your line first, and your reports go to it.</Text>
        </ScrollView>
        <View style={st.footer}>
          <PrimaryButton
            label="Add show"
            onPress={() => {
              s.addShow({
                artist: artist.trim(),
                venue: venue.trim(),
                city: city.trim(),
                date: isoDate!,
                doors: doorsTime ?? undefined,
                ticket,
                gate: finalGate,
                seat: seat.trim() || undefined,
                screenshot,
              });
              router.back();
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
        <BackLink onPress={() => router.back()} />
        <Text style={st.h1}>Add a show</Text>

        <SectionLabel>How do you want to add it?</SectionLabel>
        <Row>
          <OptionButton label="Type it in" selected={method === 'type'} onPress={() => setMethod('type')} />
          <OptionButton label="Ticket screenshot" selected={method === 'screenshot'} onPress={() => setMethod('screenshot')} />
        </Row>

        {method === 'screenshot' ? (
          <View style={st.shotBox}>
            {screenshot ? (
              <Image source={{ uri: screenshot }} style={st.shot} resizeMode="contain" accessibilityLabel="Ticket screenshot" />
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={pickScreenshot}
              style={({ pressed }) => [st.shotBtn, pressed && { backgroundColor: colors.chip }]}>
              <Text style={st.shotBtnText}>{screenshot ? 'Choose a different screenshot' : 'Choose a screenshot of your ticket'}</Text>
            </Pressable>
            <Text style={st.shotNote}>Check the details below match your ticket.</Text>
          </View>
        ) : null}

        <SectionLabel>The show</SectionLabel>
        <Field label="Artist" value={artist} onChange={setArtist} placeholder="Who are you seeing?" error={show('artist')} />
        <Field label="Venue" value={venue} onChange={setVenue} placeholder="e.g. Uber Arena" error={show('venue')} />
        <Field label="City" value={city} onChange={setCity} placeholder="e.g. Berlin" error={show('city')} />
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Date" value={date} onChange={setDate} placeholder="14.11.2026" error={show('date')} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Doors" value={doors} onChange={setDoors} placeholder="19:00" error={show('doors')} optional />
          </View>
        </Row>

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

        <Field label="Seat or section" value={seat} onChange={setSeat} placeholder="e.g. Tier 2, Row F, Seat 14" optional />
        <Text style={st.help}>Entrances come from the venue’s info. On show day you see your line first, and your reports go to it.</Text>
      </ScrollView>
      <View style={st.footer}>
        {tried && !ok ? <Text style={[st.error, { textAlign: 'center', marginBottom: 6 }]}>Fill in the fields marked above</Text> : null}
        <PrimaryButton
          label="Review"
          onPress={() => {
            setTried(true);
            if (ok) setStep('review');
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
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 16,
    padding: 16,
  },
  artist: { fontSize: 20, fontWeight: '700', color: colors.ink },
  venue: { fontSize: 15, color: colors.quiet },
  field: { gap: 4 },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: colors.ink },
  optional: { fontWeight: '400', color: colors.quiet },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
  },
  error: { fontSize: 13, color: '#C2410C' },
  shotBox: { backgroundColor: colors.card, borderRadius: 16, padding: 12, gap: 10 },
  shot: { width: '100%', height: 220, borderRadius: 12, backgroundColor: colors.chip },
  shotBtn: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  shotBtnText: { fontSize: 15, fontWeight: '600', color: colors.accentDark },
  shotNote: { fontSize: 13, color: colors.quiet, textAlign: 'center' },
  tickets: { flexDirection: 'row', gap: 8 },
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
  reviewRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 14, paddingHorizontal: 18 },
  reviewKey: { fontSize: 15, color: colors.quiet },
  reviewValue: { fontSize: 15, fontWeight: '600', color: colors.ink, flexShrink: 1, textAlign: 'right' },
  help: { fontSize: 14, lineHeight: 19, color: colors.ink },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
});
