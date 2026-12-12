import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OptionButton, PrimaryButton, Row, SectionLabel } from '@/components/ui';
import { useShow, type LineId, type Selection } from '@/lib/show-state';
import { colors } from '@/lib/theme';

const SHORT_NAME: Record<LineId, string> = { A: 'Gate A', B: 'Gate B', C: 'Gate C', V: 'VIP' };
const SUB: Record<LineId, string> = { A: 'floor', B: 'tiers', C: 'balcony', V: 'early' };
const ORDER: LineId[] = ['A', 'B', 'C', 'V'];
const LENGTHS = ['Short', 'Medium', 'Long'];

// A bottom sheet over the board. Tap everything you can see, then send it all at once.
export default function Report() {
  const s = useShow();
  const insets = useSafeAreaInsets();
  const [line, setLine] = useState<LineId>(s.myLine);
  const [sel, setSel] = useState<Selection>({ doors: false, lines: {}, stage: null, merch: null });

  const count = (sel.doors ? 1 : 0) + Object.keys(sel.lines).length + (sel.stage ? 1 : 0) + (sel.merch ? 1 : 0);

  // Tapping a picked option again un-picks it.
  const pickLength = (len: string) =>
    setSel((p) => {
      const lines = { ...p.lines };
      if (lines[line] === len) delete lines[line];
      else lines[line] = len;
      return { ...p, lines };
    });
  const pickStage = (label: string) => setSel((p) => ({ ...p, stage: p.stage === label ? null : label }));
  const pickMerch = (label: string) => setSel((p) => ({ ...p, merch: p.merch === label ? null : label }));

  const send = () => {
    s.submit(sel);
    router.replace('/thanks');
  };

  return (
    <View style={st.backdrop}>
      <Pressable style={{ flex: 1 }} accessibilityLabel="Close" onPress={() => router.back()} />
      <View style={[st.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 4 }} bounces={false}>
          <View style={st.handle} />
          <View style={st.head}>
            <Text style={st.h1}>What’s happening?</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={st.close}>
              <Text style={st.closeText}>✕</Text>
            </Pressable>
          </View>
          <Text style={st.hint}>Tap everything you can see, then send.</Text>

          <SectionLabel>Doors</SectionLabel>
          <OptionButton
            label={sel.doors ? 'Doors are open  ✓' : 'Doors are open'}
            selected={sel.doors}
            onPress={() => setSel((p) => ({ ...p, doors: !p.doors }))}
            style={{ flex: 0, minHeight: 48 }}
          />

          <SectionLabel>Which line?</SectionLabel>
          <Row gap={6}>
            {ORDER.map((id) => (
              <OptionButton
                key={id}
                label={SHORT_NAME[id]}
                // Shows the length you picked for that line, so you can do several lines.
                sub={sel.lines[id] ? `${sel.lines[id]!.toLowerCase()} ✓` : id === s.myLine ? 'yours' : SUB[id]}
                selected={line === id}
                onPress={() => setLine(id)}
              />
            ))}
          </Row>

          <SectionLabel>{`How long is the ${SHORT_NAME[line]} line?`}</SectionLabel>
          <Row>
            {LENGTHS.map((x) => (
              <OptionButton key={x} label={x} selected={sel.lines[line] === x} onPress={() => pickLength(x)} />
            ))}
          </Row>

          <SectionLabel>On stage</SectionLabel>
          <Row>
            {['Opener is on', 'Headliner is on'].map((x) => (
              <OptionButton key={x} label={x} selected={sel.stage === x} onPress={() => pickStage(x)} />
            ))}
          </Row>
          <Row>
            {['Running late', 'Show ended'].map((x) => (
              <OptionButton key={x} label={x} selected={sel.stage === x} onPress={() => pickStage(x)} />
            ))}
          </Row>

          <SectionLabel>Inside the venue</SectionLabel>
          <Row>
            <OptionButton label="Merch line short" selected={sel.merch === 'Short'} onPress={() => pickMerch('Short')} />
            <OptionButton label="Merch line long" selected={sel.merch === 'Long'} onPress={() => pickMerch('Long')} />
          </Row>
        </ScrollView>
        <View style={st.footer}>
          <PrimaryButton
            label={count === 0 ? 'Send report' : count === 1 ? 'Send 1 update' : `Send ${count} updates`}
            disabled={count === 0}
            onPress={send}
          />
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(28,27,31,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
    maxHeight: '92%',
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#C9C5C0', marginBottom: 6 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  h1: { fontSize: 21, fontWeight: '700', color: colors.ink },
  hint: { fontSize: 14, color: colors.quiet, marginTop: -4 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 16, fontWeight: '700', color: colors.ink },
  footer: { paddingTop: 10 },
});
