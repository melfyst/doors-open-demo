import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackLink, OptionButton, PrimaryButton, Row, SectionLabel } from '@/components/ui';
import { niceDate, parseDate, parseTime } from '@/lib/dates';
import { GATES, useShow, type LineId, type TicketType } from '@/lib/show-state';
import { colors } from '@/lib/theme';

const TICKETS: { id: TicketType; sub: string }[] = [
  { id: 'GA', sub: 'Standing' },
  { id: 'Seated', sub: 'Tiers, balcony' },
  { id: 'VIP', sub: 'Early entry' },
];

function Field({
  label,
  value,
  onChange,
  placeholder,
  error,
  note,
  optional,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  error?: string | null;
  note?: string | null; // a quiet line under the field, e.g. how we read the date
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
      {error ? <Text style={st.error}>{error}</Text> : note ? <Text style={st.note}>{note}</Text> : null}
    </View>
  );
}

export default function AddShow() {
  const s = useShow();
  // Opened with ?id=… from Coming Up → edit that show instead of adding a new one.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = id ? s.upcoming.find((x) => x.id === id) : undefined;
  const [step, setStep] = useState<'fill' | 'review'>('fill');
  const [soon, setSoon] = useState(false); // shows the "coming soon" note for screenshots
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [artist, setArtist] = useState(editing?.artist ?? '');
  const [venue, setVenue] = useState(editing?.venue ?? '');
  const [city, setCity] = useState(editing?.city ?? '');
  const [date, setDate] = useState(editing ? editing.date.split('-').reverse().join('.') : '');
  const [doors, setDoors] = useState(editing?.doors ?? '');
  const [start, setStart] = useState(editing?.start ?? ''); // show start time: many people only know this one
  const [seat, setSeat] = useState(editing?.seat ?? '');
  const [ticket, setTicket] = useState<TicketType>(editing?.ticket ?? 'Seated');
  const [gate, setGate] = useState<LineId>(editing && editing.gate !== 'V' ? editing.gate : 'B');
  const [tried, setTried] = useState(false); // only show "missing" errors after pressing Review

  const isoDate = parseDate(date);
  const doorsTime = doors.trim() ? parseTime(doors) : null;
  const startTime = start.trim() ? parseTime(start) : null;
  const errors = {
    artist: !artist.trim() ? 'Add the artist' : null,
    venue: !venue.trim() ? 'Add the venue' : null,
    city: !city.trim() ? 'Add the city' : null,
    date: !date.trim() ? 'Add the date' : !isoDate ? 'Try 20.12.2026 or December 20 2026' : null,
    doors: doors.trim() && !doorsTime ? 'Try 19:00 or 7pm' : null,
    start: start.trim() && !startTime ? 'Try 20:00 or 8pm' : null,
  };
  const ok = Object.values(errors).every((e) => !e);
  const show = (key: keyof typeof errors) => (tried || key === 'doors' || key === 'start' ? errors[key] : null);

  const pickTicket = (t: TicketType) => {
    setTicket(t);
    if (t === 'GA') setGate('A');
    if (t === 'Seated' && gate === 'A') setGate('B');
  };

  const finalGate: LineId = ticket === 'VIP' ? 'V' : gate;
  const gateInfo = ticket === 'VIP' ? { name: 'VIP Entrance', serves: 'Early entry' } : GATES.find((g) => g.id === gate)!;

  if (step === 'review') {
    const rows: [string, string][] = [
      ['Date', niceDate(isoDate!)],
      ['Doors', doorsTime ?? 'Not known yet'],
      ['Show starts', startTime ?? 'Not known yet'],
      ['Ticket', ticket],
      ['Entrance', `${gateInfo.name} · ${gateInfo.serves}`],
      ['Seat / section', seat.trim() || 'Not added'],
    ];
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScrollView contentContainerStyle={st.page}>
          <BackLink label="← Edit details" onPress={() => setStep('fill')} />
          <Text style={st.h1}>{editing ? 'Check your changes' : 'Check your show'}</Text>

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

          <Text style={st.help}>The show goes under Coming Up. On show day you see your line first, and your reports go to it.</Text>
        </ScrollView>
        <View style={st.footer}>
          <PrimaryButton
            label={editing ? 'Save changes' : 'Add show'}
            onPress={() => {
              const details = {
                artist: artist.trim(),
                venue: venue.trim(),
                city: city.trim(),
                date: isoDate!,
                doors: doorsTime ?? undefined,
                start: startTime ?? undefined,
                ticket,
                gate: finalGate,
                seat: seat.trim() || undefined,
              };
              if (editing) s.updateShow(editing.id, details);
              else s.addShow(details);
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
        <Text style={st.h1}>{editing ? 'Edit show' : 'Add a show'}</Text>

        <SectionLabel>How do you want to add it?</SectionLabel>
        <Row>
          <OptionButton label="Type it in" selected onPress={() => setSoon(false)} />
          <OptionButton label="Ticket screenshot" sub="coming soon" onPress={() => setSoon((v) => !v)} style={st.soonBtn} />
        </Row>

        {soon ? (
          <View style={st.soonBox}>
            <Text style={st.soonTitle}>Coming soon</Text>
            <Text style={st.soonText}>
              Soon you’ll be able to add a show from a screenshot of your ticket, and we’ll fill in the details for you. For
              now, type them in below.
            </Text>
          </View>
        ) : null}

        <SectionLabel>The show</SectionLabel>
        <Field label="Artist" value={artist} onChange={setArtist} placeholder="Who are you seeing?" error={show('artist')} />
        <Field label="Venue" value={venue} onChange={setVenue} placeholder="e.g. Uber Arena" error={show('venue')} />
        <Field label="City" value={city} onChange={setCity} placeholder="e.g. Berlin" error={show('city')} />
        <Field
          label="Date"
          value={date}
          onChange={setDate}
          placeholder="e.g. 20.12.2026 or December 20"
          error={show('date')}
          note={isoDate ? `✓ ${niceDate(isoDate)}` : null}
        />
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Doors open" value={doors} onChange={setDoors} placeholder="19:00" error={show('doors')} optional />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Show starts" value={start} onChange={setStart} placeholder="20:00" error={show('start')} optional />
          </View>
        </Row>
        <Text style={st.hint}>Add whichever time is on your ticket. Leave the other empty if you don’t know it.</Text>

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

        {editing ? (
          // Two taps to remove, so it can't happen by accident.
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (!confirmRemove) return setConfirmRemove(true);
              s.removeShow(editing.id);
              router.back();
            }}
            style={({ pressed }) => [st.remove, confirmRemove && st.removeConfirm, pressed && { opacity: 0.7 }]}>
            <Text style={[st.removeText, confirmRemove && { color: '#FFFFFF' }]}>
              {confirmRemove ? 'Tap again to remove this show' : 'Remove show'}
            </Text>
          </Pressable>
        ) : null}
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
  note: { fontSize: 13, color: colors.accentDark },
  soonBtn: { borderStyle: 'dashed', opacity: 0.75 },
  soonBox: { backgroundColor: colors.tint, borderRadius: 16, padding: 16, gap: 4 },
  soonTitle: { fontSize: 15, fontWeight: '700', color: colors.accentDark },
  soonText: { fontSize: 14, lineHeight: 19, color: colors.ink },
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
  remove: { marginTop: 8, borderRadius: 14, borderWidth: 1, borderColor: '#C2410C', paddingVertical: 14, alignItems: 'center' },
  removeConfirm: { backgroundColor: '#C2410C' },
  removeText: { fontSize: 15, fontWeight: '600', color: '#C2410C' },
  hint: { fontSize: 13, lineHeight: 18, color: colors.quiet, marginTop: -4 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
});
