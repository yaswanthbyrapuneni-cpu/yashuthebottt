import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { colors, space, radius } from './theme';
import { T, Icon, Btn, Badge, SplitBar, Segmented, haptic, styles as s } from './ui';
import { useStore, IQ_RULES, fmtNum } from './store';

export const CONVICTIONS = [
  { value: 'hunch', label: 'Hunch', icon: 'lightbulb-outline' },
  { value: 'sure', label: '100% Sure', icon: 'lightning-bolt' },
];

export function convictionLabel(c) {
  return c === 'sure' ? '100% Sure' : 'Hunch';
}

export function IqRuleNote({ conviction, opinion }) {
  if (opinion) return <T v="bodySm" c={colors.textSecondary}>Opinion call · shows the crowd split, no effect on Prediction IQ.</T>;
  const r = IQ_RULES[conviction];
  return (
    <T v="bodySm" c={colors.textSecondary}>
      {conviction === 'sure' ? '100% Sure' : 'Hunch'}: <T v="bodySm" c={colors.onYesContainer}>+{r.win} IQ</T> if right · <T v="bodySm" c={colors.onNoContainer}>{r.loss} IQ</T> if wrong
    </T>
  );
}

// YES/NO buttons + conviction, or the locked result once called.
export function CallPanel({ q, compact, onCalled, showTakes = false, onOpen }) {
  const { state, dispatch } = useStore();
  const call = state.calls[q.id];
  const [conviction, setConviction] = useState('hunch');

  const make = (choice) => {
    haptic('heavy');
    dispatch({ type: 'CALL', qid: q.id, choice, conviction });
    onCalled && onCalled(choice);
  };

  if (q.status === 'review') {
    return <Badge tone="warning" icon="clock-outline" label="In review · goes live after moderation" />;
  }

  if (!call && q.status === 'open') {
    return (
      <View style={{ gap: space.md }}>
        {!q.opinion && !compact ? (
          <View style={{ gap: 6 }}>
            <Segmented options={CONVICTIONS} value={conviction} onChange={setConviction} />
            <IqRuleNote conviction={conviction} />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Btn title="NO" icon="close" variant="no" full onPress={() => make('NO')} size={compact ? 'sm' : 'md'} haptics={false} />
          <Btn title="YES" icon="check" variant="yes" full onPress={() => make('YES')} size={compact ? 'sm' : 'md'} haptics={false} />
        </View>
        <T v="labelSm" c={colors.textMuted}>Call first to see how {q.kind === 'gang' ? 'your gang' : 'India'} split · {fmtNum(q.total)} calls{q.kind === 'gang' ? '' : ' (sample)'}</T>
      </View>
    );
  }

  return (
    <View style={{ gap: space.sm }}>
      <View style={[s.rowBetween, { flexWrap: 'wrap' }]}>
        {call ? <YourCallBadge call={call} opinion={q.opinion} /> : <Badge tone="neutral" label="Calls closed" icon="lock-outline" />}
        <T v="monoSm" c={colors.textSecondary}>{fmtNum(q.total)} calls (sample)</T>
      </View>
      <SplitBar yes={q.yesPct} />
      {q.status === 'resolved' ? <OutcomeLine q={q} call={call} /> : null}
      {showTakes && q.takes && q.takes[0] ? <TakeRow qid={q.id} take={q.takes[0]} /> : null}
      {onOpen ? (
        <Pressable onPress={onOpen} hitSlop={6} style={[s.row, { alignSelf: 'flex-start' }]}>
          <T v="label" c={colors.onPrimaryContainer}>See takes & city split</T>
          <Icon name="chevron-right" size={16} color={colors.onPrimaryContainer} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function YourCallBadge({ call, opinion }) {
  const yes = call.choice === 'YES';
  return <Badge tone={yes ? 'yes' : 'no'} icon="lock" label={opinion ? `You called ${call.choice}` : `You called ${call.choice} · ${convictionLabel(call.conviction)}`} />;
}

export function OutcomeLine({ q, call }) {
  if (q.status === 'void') return <Badge tone="neutral" label="Voided · no IQ change" />;
  const right = call && call.choice === q.outcome;
  return (
    <View style={[s.row, { flexWrap: 'wrap' }]}>
      <Badge tone={q.outcome === 'YES' ? 'yes' : 'no'} label={`Resolved ${q.outcome}`} icon="check-decagram" />
      {call ? <Badge tone={right ? 'yes' : 'no'} label={right ? 'You called it' : 'Missed'} /> : null}
      {q.evidence ? <T v="labelSm" c={colors.textSecondary}>Source: {q.evidence}</T> : null}
    </View>
  );
}

export function TakeRow({ qid, take }) {
  const { state, dispatch } = useStore();
  const on = !!state.upvoted[`${qid}:${take.id}`];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border }}>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="bodySm">"{take.text}"</T>
        <T v="labelSm" c={colors.textSecondary}>@{take.user}{take.mine || take.user === state.user.handle ? ' · you' : ''}</T>
      </View>
      <Pressable
        onPress={() => { haptic('select'); dispatch({ type: 'UPVOTE', qid, takeId: take.id }); }}
        accessibilityRole="button"
        accessibilityLabel={on ? 'Remove upvote' : 'Upvote take'}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 8, borderRadius: radius.sm, borderWidth: 1, borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primaryContainer : colors.surfaceCard }}
      >
        <Icon name="arrow-up" size={14} color={on ? colors.onPrimaryContainer : colors.textSecondary} />
        <T v="monoSm" c={on ? colors.onPrimaryContainer : colors.textSecondary}>{take.up}</T>
      </Pressable>
    </View>
  );
}

export function CitySplit({ cities }) {
  if (!cities || !cities.length) return null;
  return (
    <View style={{ padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border, gap: space.sm }}>
      <T v="label" c={colors.textSecondary}>City-wise split (sample)</T>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {cities.map(([city, pct]) => (
          <View key={city} style={{ flex: 1, gap: 2 }}>
            <T v="labelSm" c={colors.textSecondary} numberOfLines={1}>{city}</T>
            <T v="mono" c={pct >= 50 ? colors.yes : colors.no}>{pct >= 50 ? `${pct}% YES` : `${100 - pct}% NO`}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

export function StatTile({ label, value, sub, valueColor = colors.onSurface, subColor = colors.textSecondary, icon, iconColor }) {
  return (
    <View style={{ flex: 1, minWidth: 140, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border, gap: 4 }}>
      <T v="label" c={colors.textSecondary} numberOfLines={1}>{label}</T>
      <View style={s.row}>
        <T v="display" c={valueColor}>{value}</T>
        {icon ? <Icon name={icon} size={22} color={iconColor || valueColor} /> : null}
      </View>
      {sub ? <T v="labelSm" c={subColor}>{sub}</T> : null}
    </View>
  );
}
