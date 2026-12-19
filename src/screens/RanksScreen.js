import React, { useState } from 'react';
import { View } from 'react-native';
import { colors, space, radius } from '../theme';
import { T, Screen, Header, Logo, Card, Avatar, ChipRow, EmptyState, styles as s } from '../ui';
import { useStore, getStats, fmtNum } from '../store';
import { rankPool, RANK_CITIES } from '../data';
import { FollowBtn } from './DebatesScreen';

const SCOPES = ['National', 'City', 'Friends', 'Weekly', 'Monthly'];

function metric(scope, r) {
  if (scope === 'Weekly') return { main: `+${r.weekly} IQ`, sub: 'this week' };
  if (scope === 'Monthly') return { main: `+${r.monthly} IQ`, sub: 'this month' };
  return { main: `${fmtNum(r.iq)} IQ`, sub: `${r.acc.toFixed(1)}% · ${r.resolved} resolved` };
}

function Podium({ top, scope, you }) {
  const order = [top[1], top[0], top[2]].filter(Boolean);
  return (
    <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-end' }}>
      {order.map((r) => {
        const first = r === top[0];
        const m = metric(scope, r);
        const isYou = r.handle === you;
        return (
          <View key={r.handle} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: first ? space.lg : space.md, paddingHorizontal: 6, borderRadius: radius.lg, borderWidth: 1, borderColor: first ? colors.primary : isYou ? colors.borderStrong : colors.border, backgroundColor: first ? colors.primaryContainer : colors.surfaceCard }}>
            <T v="mono" c={first ? colors.warning : colors.textSecondary}>#{top.indexOf(r) + 1}</T>
            <Avatar handle={r.handle} size={first ? 56 : 46} ring={first ? colors.warning : isYou ? colors.primary : null} />
            <T v="label" numberOfLines={1}>@{r.handle}</T>
            <T v="mono" c={colors.onPrimaryContainer} style={{ fontSize: 12 }}>{m.main}</T>
            <T v="labelSm" c={colors.textSecondary} numberOfLines={1}>{scope === 'Weekly' || scope === 'Monthly' ? m.sub : `${r.acc.toFixed(1)}% acc`}</T>
            {isYou ? <T v="labelSm" c={colors.onPrimaryContainer}>You</T> : null}
          </View>
        );
      })}
    </View>
  );
}

function Row({ r, rank, scope, you, pinned }) {
  const m = metric(scope, r);
  const isYou = r.handle === you;
  return (
    <Card style={[{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }, isYou && { borderColor: colors.primary, backgroundColor: pinned ? colors.primaryContainer : colors.surfaceCard }]}>
      <T v="mono" c={colors.textSecondary} style={{ width: 30 }}>#{rank}</T>
      <Avatar handle={r.handle} size={38} ring={isYou ? colors.primary : null} />
      <View style={{ flex: 1, gap: 2 }}>
        <T v="labelLg" numberOfLines={1}>@{r.handle}{isYou ? ' · you' : ''}</T>
        <T v="labelSm" c={colors.textSecondary} numberOfLines={1}>{r.city}</T>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <T v="mono">{m.main}</T>
        <T v="labelSm" c={colors.textSecondary}>{m.sub}</T>
      </View>
    </Card>
  );
}

export default function RanksScreen() {
  const { state } = useStore();
  const st = getStats(state);
  const [scope, setScope] = useState('National');
  const [city, setCity] = useState(state.user.city);
  const you = state.user.handle;

  // keep "you" in sync with live session stats
  const pool = rankPool.map((r) => (r.you ? { ...r, handle: you, city: state.user.city, iq: st.iq, acc: st.accuracy, resolved: st.resolved, weekly: st.iqThisWeek } : r));

  let list = pool;
  if (scope === 'City') list = pool.filter((r) => r.city === city);
  if (scope === 'Friends') list = pool.filter((r) => r.handle === you || state.following.includes(r.handle));
  const key = scope === 'Weekly' ? 'weekly' : scope === 'Monthly' ? 'monthly' : 'iq';
  list = [...list].sort((a, b) => b[key] - a[key]);

  const youIdx = list.findIndex((r) => r.handle === you);
  const youVisible = youIdx > -1 && youIdx < 10;

  return (
    <Screen tabBar header={<Header left={<Logo />} title="Ranks" subtitle="By Prediction IQ · min. 20 resolved calls" />}>
      <ChipRow items={SCOPES} value={scope} onChange={setScope} small />
      {scope === 'City' ? <ChipRow items={RANK_CITIES} value={city} onChange={setCity} small /> : null}

      {list.length === 0 ? (
        <EmptyState icon="map-marker-question-outline" title={`No ranked callers in ${city} yet`} body="Callers need 20 resolved calls to rank. Invite friends from your city to start a board." />
      ) : (
        <>
          {list.length >= 3 ? <Podium top={list.slice(0, 3)} scope={scope} you={you} /> : null}
          <View style={{ gap: space.sm }}>
            {list.slice(list.length >= 3 ? 3 : 0, 10).map((r, i) => (
              <Row key={r.handle} r={r} rank={(list.length >= 3 ? 4 : 1) + i} scope={scope} you={you} />
            ))}
          </View>
          {scope === 'Friends' ? (
            <View style={{ gap: space.sm }}>
              <T v="label" c={colors.textSecondary}>Suggested callers to follow</T>
              {pool.filter((r) => r.handle !== you && !state.following.includes(r.handle)).slice(0, 3).map((r) => (
                <Card key={r.handle} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
                  <Avatar handle={r.handle} size={34} />
                  <View style={{ flex: 1 }}>
                    <T v="label">@{r.handle}</T>
                    <T v="labelSm" c={colors.textSecondary}>{r.city} · {fmtNum(r.iq)} IQ</T>
                  </View>
                  <FollowBtn handle={r.handle} />
                </Card>
              ))}
            </View>
          ) : null}
        </>
      )}

      {/* "You" is always visible, even when outside the top 10 or not in this board */}
      {!youVisible ? (
        <View style={{ gap: space.sm }}>
          <T v="label" c={colors.textSecondary}>Your position</T>
          {youIdx > -1 ? <Row r={list[youIdx]} rank={youIdx + 1} scope={scope} you={you} pinned /> : (
            <Card style={{ borderColor: colors.primary }}>
              <T v="bodySm" c={colors.textSecondary}>{`You're ranked in ${state.user.city}. Switch city to see your spot.`}</T>
            </Card>
          )}
        </View>
      ) : (
        <Card tone="secondary" style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Avatar handle={you} size={34} ring={colors.primary} />
          <T v="bodySm" style={{ flex: 1 }}>You're <T v="label" c={colors.onPrimaryContainer}>#{youIdx + 1}</T> on the {scope.toLowerCase()} board{scope === 'City' ? ` for ${city}` : ''}.</T>
        </Card>
      )}
    </Screen>
  );
}
