import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OptionButton, PrimaryButton, Row, SectionLabel } from '@/components/ui';
import { useShow, type LineId } from '@/lib/show-state';
import { colors } from '@/lib/theme';

const SHORT_NAME: Record<LineId, string> = { A: 'Gate A', B: 'Gate B', C: 'Gate C', V: 'VIP' };
const SUB: Record<LineId, string> = { A: 'floor', B: 'tiers', C: 'balcony', V: 'early' };

// A bottom sheet over the board. Every report is one tap.
export default function Report() {
  const s = useShow();
  const insets = useSafeAreaInsets();
  const [line, setLine] = useState<LineId>(s.myLine);
  const order: LineId[] = ['A', 'B', 'C', 'V'];

  const sent = (fn: () => void) => {
    fn();
    router.replace('/thanks');
  };

  return (
    <View style={st.backdrop}>
      <Pressable style={{ flex: 1 }} accessibilityLabel="Close" onPress={() => router.back()} />
      <View style={[st.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <ScrollView contentContainerStyle={{ gap: 10 }} bounces={false}>
          <View style={st.handle} />
          <View style={st.head}>
            <Text style={st.h1}>What’s happening?</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={st.close}>
              <Text style={st.closeText}>✕</Text>
            </Pressable>
          </View>

          <SectionLabel>Doors</SectionLabel>
          <PrimaryButton label="Doors are open" height={48} onPress={() => sent(s.reportDoors)} />

          <SectionLabel>Which line?</SectionLabel>
          <Row gap={6}>
            {order.map((id) => (
              <OptionButton
                key={id}
                label={SHORT_NAME[id]}
                sub={id === s.myLine ? 'yours' : SUB[id]}
                selected={line === id}
                onPress={() => setLine(id)}
              />
            ))}
          </Row>

          <SectionLabel>How long is the line?</SectionLabel>
          <Row>
            {['Short', 'Medium', 'Long'].map((x) => (
              <OptionButton key={x} label={x} onPress={() => sent(() => s.reportLine(line, x))} />
            ))}
          </Row>

          <SectionLabel>On stage</SectionLabel>
          <Row>
            <OptionButton label="Opener is on" onPress={() => sent(() => s.reportStage('Opener is on'))} />
            <OptionButton label="Headliner is on" onPress={() => sent(() => s.reportStage('Headliner is on'))} />
          </Row>
          <Row>
            <OptionButton label="Running late" onPress={() => sent(() => s.reportStage('Running late'))} />
            <OptionButton label="Show ended" onPress={() => sent(() => s.reportStage('Show ended'))} />
          </Row>

          <SectionLabel>Inside the venue</SectionLabel>
          <Row>
            <OptionButton label="Merch line short" onPress={() => sent(() => s.reportMerch('Short'))} />
            <OptionButton label="Merch line long" onPress={() => sent(() => s.reportMerch('Long'))} />
          </Row>
        </ScrollView>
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
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 16, fontWeight: '700', color: colors.ink },
});
