import React, { useCallback } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, space } from '../theme';
import { T, Screen, Header, Card, Media, LiveBadge, Badge, MonoPill, Btn, SplitBar, PulseDot, haptic, styles as s } from '../ui';
import { useStore, fmtK } from '../store';
import { YourCallBadge } from '../components';

export default function LivePulseScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const live = state.questions.filter((q) => q.kind === 'live');

  // simulate the live crowd while this screen is open
  useFocusEffect(useCallback(() => {
    const id = setInterval(() => dispatch({ type: 'LIVE_TICK' }), 2500);
    return () => clearInterval(id);
  }, [dispatch]));

  return (
    <Screen
      header={(
        <Header
          onBack={() => navigation.goBack()}
          title="Live Pulse"
          subtitle="Real-time moments · sample crowd data"
          right={(
            <View style={[s.row, { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: colors.primaryContainer, borderWidth: 1, borderColor: colors.primary }]}>
              <PulseDot color={colors.onPrimaryContainer} />
              <T v="label" c={colors.onPrimaryContainer} numberOfLines={1}>{live.filter((q) => q.status === 'open').length} live</T>
            </View>
          )}
        />
      )}
    >
      <T v="bodySm" c={colors.textSecondary}>One call per moment. Your call locks instantly and the live split unlocks for you.</T>
      {live.map((q) => {
        const call = state.calls[q.id];
        return (
          <Card key={q.id} padded={false}>
            <Media category={q.category} height={104}>
              <View style={{ position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={s.row}>
                  {q.status === 'open' ? <LiveBadge /> : <Badge tone="neutral" label="ENDED" />}
                  <Badge label={q.category} tone="neutral" />
                </View>
                <MonoPill label={`${fmtK(q.viewers)} calling`} />
              </View>
            </Media>
            <View style={{ padding: space.lg, paddingTop: 0, gap: space.md }}>
              <View style={{ gap: 2 }}>
                <T v="h3">{q.event}</T>
                <T v="body" c={colors.textSecondary}>{q.headline}</T>
              </View>
              {call ? (
                <View style={{ gap: space.sm }}>
                  <YourCallBadge call={call} opinion={q.opinion} />
                  <SplitBar yes={q.yesPct} />
                  <T v="labelSm" c={colors.textMuted}>Live split updates every few seconds{q.opinion ? ' · opinion call' : ' · counts toward IQ when it resolves'}</T>
                </View>
              ) : (
                <View style={{ gap: space.sm }}>
                  <View style={{ flexDirection: 'row', gap: space.md }}>
                    <Btn title="Call NO" variant="no" full haptics={false} onPress={() => { haptic('heavy'); dispatch({ type: 'CALL', qid: q.id, choice: 'NO', conviction: 'hunch' }); }} />
                    <Btn title="Call YES" variant="yes" full haptics={false} onPress={() => { haptic('heavy'); dispatch({ type: 'CALL', qid: q.id, choice: 'YES', conviction: 'hunch' }); }} />
                  </View>
                  <T v="labelSm" c={colors.textMuted}>Live split is hidden until you call, so the crowd doesn't decide for you.</T>
                </View>
              )}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
