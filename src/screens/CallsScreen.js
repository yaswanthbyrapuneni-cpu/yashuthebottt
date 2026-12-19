import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Path, Circle, Line, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { colors, space, CATEGORIES, fonts } from '../theme';
import { T, Screen, Header, Logo, Card, Badge, Btn, ChipRow, ProgressBar, EmptyState, styles as s } from '../ui';
import { useStore, getStats, fmtNum } from '../store';
import { accuracyTrend, mastery } from '../data';
import { StatTile, convictionLabel } from '../components';

function TrendChart({ points }) {
  const [w, setW] = useState(0);
  const h = 120;
  const min = Math.min(...points.map((p) => p.value)) - 2;
  const max = Math.max(...points.map((p) => p.value)) + 2;
  const xy = points.map((p, i) => [(i / (points.length - 1)) * (w - 16) + 8, h - ((p.value - min) / (max - min)) * (h - 16) - 8]);
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${xy[xy.length - 1]?.[0] || 0},${h} L${xy[0]?.[0] || 0},${h} Z`;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ gap: space.sm }}>
      {w > 0 ? (
        <Svg width={w} height={h}>
          <Defs>
            <SvgGrad id="fill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity="0.28" />
              <Stop offset="1" stopColor={colors.primary} stopOpacity="0" />
            </SvgGrad>
          </Defs>
          {[0.33, 0.66].map((f) => <Line key={f} x1="0" x2={w} y1={h * f} y2={h * f} stroke={colors.border} strokeDasharray="4 6" />)}
          <Path d={area} fill="url(#fill)" />
          <Path d={line} stroke={colors.primary} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {xy.map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={i === xy.length - 1 ? 5.5 : 3.5} fill={i === xy.length - 1 ? colors.yes : colors.primary} stroke={colors.surfaceCard} strokeWidth={2} />
          ))}
        </Svg>
      ) : <View style={{ height: h }} />}
      <View style={s.rowBetween}>
        {points.map((p, i) => <T key={p.label} v="monoSm" c={i === points.length - 1 ? colors.yes : colors.textSecondary} style={{ fontFamily: fonts.mono }}>{p.label}</T>)}
      </View>
    </View>
  );
}

const TABS = [
  { value: 'resolved', label: 'Resolved' },
  { value: 'open', label: 'Open' },
  { value: 'correct', label: 'Correct' },
  { value: 'missed', label: 'Missed' },
];

export default function CallsScreen({ navigation, route }) {
  const { state } = useStore();
  const st = getStats(state);
  const [tab, setTab] = useState('resolved');
  const [cat, setCat] = useState('All');

  useEffect(() => { if (route.params?.tab) setTab(route.params.tab); }, [route.params?.tab]);

  const trend = [...accuracyTrend.slice(0, -1), { label: 'Now', value: +st.accuracy.toFixed(1) }];
  const delta = (trend[trend.length - 1].value - trend[0].value).toFixed(1);

  const mine = Object.entries(state.calls)
    .map(([id, call]) => ({ q: state.questions.find((x) => x.id === id), call }))
    .filter(({ q }) => q && !q.opinion && q.status !== 'review')
    .sort((a, b) => (b.call.at || 0) - (a.call.at || 0));

  const list = mine.filter(({ q, call }) => {
    if (cat !== 'All' && q.category !== cat) return false;
    const right = q.status === 'resolved' && call.choice === q.outcome;
    if (tab === 'open') return q.status === 'open';
    if (tab === 'resolved') return q.status === 'resolved' || q.status === 'void';
    if (tab === 'correct') return right;
    return q.status === 'resolved' && !right;
  });

  const bestShareable = mine.find(({ q, call }) => q.status === 'resolved' && q.outcome === call.choice);

  return (
    <Screen
      tabBar
      header={<Header left={<Logo />} title="Prediction IQ" subtitle={`Accuracy · n = ${st.resolved} resolved calls`} right={<Btn title="Share card" icon="creation" size="sm" variant="tonal" onPress={() => navigation.navigate('ShareCard', { qid: bestShareable?.q.id })} />} />}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        <StatTile label="Prediction IQ" value={fmtNum(st.iq)} sub={`${st.iqThisWeek >= 0 ? '+' : ''}${st.iqThisWeek} this week`} subColor={st.iqThisWeek >= 0 ? colors.yes : colors.no} />
        <StatTile label={`Accuracy (n=${st.resolved})`} value={`${st.accuracy.toFixed(1)}%`} valueColor={colors.yes} sub={`${st.correct} correct · ${st.missed} missed`} />
        <StatTile label="Resolved calls" value={st.resolved} sub={`${st.open} open, awaiting result`} />
        <StatTile label="Daily streak" value={`${st.streak}d`} valueColor={colors.warning} icon="fire" sub={`${st.freezes} streak freezes`} />
      </View>

      <Card style={{ gap: space.md }}>
        <View style={[s.rowBetween, { alignItems: 'flex-start' }]}>
          <View style={{ flexShrink: 1 }}>
            <T v="h3">Accuracy trend</T>
            <T v="bodySm" c={colors.textSecondary}>Last 6 weeks · objectively resolved calls only</T>
          </View>
          <T v="mono" c={delta >= 0 ? colors.yes : colors.no}>{delta >= 0 ? '+' : ''}{delta}%</T>
        </View>
        <TrendChart points={trend} />
      </Card>

      <View style={{ gap: space.md }}>
        <T v="h3">Category mastery</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
          {mastery.map((m) => {
            const pct = Math.round((m.correct / m.total) * 100);
            return (
              <Card key={m.cat} style={{ flexBasis: '47%', flexGrow: 1, gap: space.sm }}>
                <View style={[s.rowBetween, { alignItems: 'flex-start' }]}>
                  <T v="title" style={{ flexShrink: 1 }}>{m.title}</T>
                  <T v="mono" c={colors.onPrimaryContainer}>{pct}%</T>
                </View>
                <ProgressBar value={pct} />
                <T v="labelSm" c={colors.textSecondary}>{m.correct}/{m.total} resolved</T>
              </Card>
            );
          })}
        </View>
      </View>

      <View style={{ gap: space.md }}>
        <T v="h3">Your calls</T>
        <ChipRow items={TABS} value={tab} onChange={setTab} small />
        <ChipRow items={['All', ...CATEGORIES]} value={cat} onChange={setCat} small />
        {list.length ? list.map(({ q, call }) => {
          const right = q.status === 'resolved' && call.choice === q.outcome;
          const agreed = call.choice === 'YES' ? q.yesPct : 100 - q.yesPct;
          return (
            <Card key={q.id} onPress={() => navigation.navigate('Question', { qid: q.id })} style={{ gap: space.sm }}>
              <View style={s.rowBetween}>
                <T v="labelSm" c={colors.textSecondary}>{q.category} · {q.date || 'Today'}</T>
                {q.status === 'open' ? <Badge label="Open" /> : q.status === 'void' ? <Badge tone="neutral" label="Voided" /> : <Badge tone={right ? 'yes' : 'no'} label={right ? 'Correct' : 'Missed'} />}
              </View>
              <T v="title">{q.headline}</T>
              <View style={[s.rowBetween, { paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border, flexWrap: 'wrap' }]}>
                <View style={[s.row, { gap: space.md, flexWrap: 'wrap', flexShrink: 1 }]}>
                  <T v="labelSm">You: <T v="labelSm" c={call.choice === 'YES' ? colors.yes : colors.no}>{call.choice}</T> · {convictionLabel(call.conviction)}</T>
                  <T v="labelSm" c={colors.textSecondary}>{q.status === 'open' ? 'Result pending' : q.status === 'void' ? 'No IQ change' : `Result: ${q.outcome}`}</T>
                  <T v="labelSm" c={colors.textSecondary}>{agreed}% agreed</T>
                </View>
                {right ? <Btn title="I called it" icon="share-variant" size="sm" onPress={() => navigation.navigate('ShareCard', { qid: q.id })} /> : null}
              </View>
            </Card>
          );
        }) : (
          <EmptyState icon="timer-sand" title={tab === 'open' ? 'No open calls' : 'Nothing here yet'} body={tab === 'open' ? 'Make calls on the Pulse tab. They show here until they resolve.' : 'Try another filter.'} action={tab === 'open' ? 'Go to Pulse' : null} onAction={() => navigation.navigate('Pulse')} />
        )}
      </View>
    </Screen>
  );
}
