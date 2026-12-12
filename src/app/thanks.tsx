import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/ui';
import { useShow } from '@/lib/show-state';
import { colors, PASSPORT_NAME } from '@/lib/theme';

export default function Thanks() {
  const s = useShow();
  const r = s.lastReport;

  return (
    <SafeAreaView style={st.page}>
      <View style={st.center}>
        <View style={st.check}>
          <Text style={st.checkText}>✓</Text>
        </View>
        <Text style={st.h1}>Thanks!</Text>
        {r && r.others > 0 ? (
          <Text style={st.body}>
            You and <Text style={st.bold}>{`${r.others} other fans`}</Text>
            {`\nconfirmed ${r.what}`}
          </Text>
        ) : (
          <Text style={st.body}>
            You’re the <Text style={st.bold}>first to report</Text>
            {`\n${r?.what ?? 'this'}`}
          </Text>
        )}

        <View style={st.card}>
          <Text style={st.cardLabel}>Your updates</Text>
          <Text style={st.cardValue}>{`${s.tonightUpdates} updates tonight · reported at ${s.showsReported} shows`}</Text>
          <Text style={st.cardLabel}>{`Added to your ${PASSPORT_NAME.toLowerCase()}`}</Text>
        </View>
      </View>
      <PrimaryButton label="Back to show" onPress={() => (router.canGoBack() ? router.back() : router.replace('/board'))} />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg, padding: 20, justifyContent: 'space-between' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  check: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  checkText: { color: '#FFFFFF', fontSize: 52, fontWeight: '400' },
  h1: { fontSize: 26, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  body: { fontSize: 16, lineHeight: 22, color: colors.ink, textAlign: 'center' },
  bold: { fontWeight: '700' },
  card: { marginTop: 8, alignSelf: 'stretch', backgroundColor: colors.card, borderRadius: 16, padding: 16, gap: 6, alignItems: 'center' },
  cardLabel: { fontSize: 14, color: colors.quiet },
  cardValue: { fontSize: 15, color: colors.ink, textAlign: 'center' },
});
