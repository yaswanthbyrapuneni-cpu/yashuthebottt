import React, { useState } from 'react';
import { View, Switch } from 'react-native';
import { colors, space, radius, CATEGORIES } from '../theme';
import { T, Icon, Screen, Header, Card, Badge, Btn, ChipRow, Sheet, Field, Segmented, EmptyState, styles as s } from '../ui';
import { useStore, fmtNum } from '../store';
import { adminMetrics } from '../data';

const TABS = ['Overview', 'Resolve', 'Moderation', 'Brand Pulse'];

function ResolveSheet({ q, onClose }) {
  const { state, dispatch } = useStore();
  const [outcome, setOutcome] = useState('YES');
  const [evidence, setEvidence] = useState('');
  if (!q) return <Sheet visible={false} onClose={onClose} title="" />;
  const ok = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(evidence.trim());
  const mine = state.calls[q.id];
  const submit = () => {
    dispatch({ type: 'RESOLVE', qid: q.id, outcome, evidence: evidence.trim().replace(/^https?:\/\//, '') });
    dispatch({ type: 'TOAST', msg: outcome === 'VOID' ? 'Call voided · callers notified' : `Resolved ${outcome} · ${fmtNum(q.total)} IQ scores updated` });
    setEvidence(''); setOutcome('YES');
    onClose();
  };
  return (
    <Sheet visible={!!q} onClose={onClose} title="Resolve call" subtitle={`"${q.headline}"`}>
      {q.resolution ? (
        <View style={{ padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border, gap: 2 }}>
          <T v="label" c={colors.onPrimaryContainer}>Resolution rule</T>
          <T v="bodySm">{q.resolution.rule}</T>
          <T v="labelSm" c={colors.textSecondary}>Expected source: {q.resolution.source}</T>
        </View>
      ) : null}
      <View style={{ gap: 6 }}>
        <T v="label" c={colors.onSurfaceSecondary}>Final outcome</T>
        <Segmented options={[{ value: 'YES', label: 'YES', icon: 'check' }, { value: 'NO', label: 'NO', icon: 'close' }, { value: 'VOID', label: 'Void', icon: 'cancel' }]} value={outcome} onChange={setOutcome} />
        <T v="bodySm" c={colors.textSecondary}>{outcome === 'VOID' ? 'Use Void when the event was cancelled or the rule can\u2019t be applied. Nobody gains or loses IQ.' : `Updates ${fmtNum(q.total)} Prediction IQ scores and notifies every caller.`}</T>
      </View>
      <Field label="Evidence URL" value={evidence} onChangeText={setEvidence} placeholder="e.g. bcci.tv/match-centre/semi-final" autoCapitalize="none" keyboardType="url" error={evidence && !ok ? 'Enter a public URL, e.g. bcci.tv/…' : null} hint="Required. Shown on every resolved card." />
      {mine ? <Badge tone="neutral" icon="account" label={`Demo tip: you called ${mine.choice} on this one`} /> : null}
      <Btn title={outcome === 'VOID' ? 'Void this call' : `Confirm ${outcome}`} disabled={!ok} onPress={submit} />
    </Sheet>
  );
}

function ScheduleSheet({ visible, onClose }) {
  const { dispatch } = useStore();
  const [headline, setHeadline] = useState('');
  const [category, setCategory] = useState('Cricket');
  const valid = headline.trim().length >= 10 && headline.trim().endsWith('?');
  return (
    <Sheet visible={visible} onClose={onClose} title="Schedule a national call" subtitle="Adds to today's India Pulse deck">
      <Field label="Question" value={headline} onChangeText={setHeadline} placeholder="Will India win the toss tonight?" max={120} error={headline && !valid ? 'At least 10 characters, ending with "?"' : null} />
      <View style={{ gap: 6 }}>
        <T v="label" c={colors.onSurfaceSecondary}>Category</T>
        <ChipRow items={CATEGORIES} value={category} onChange={setCategory} small />
      </View>
      <Btn title="Schedule for 7:00 PM IST" disabled={!valid} onPress={() => {
        dispatch({ type: 'SCHEDULE_CALL', q: { headline: headline.trim(), category, desc: 'Scheduled by the CallIt team.', resolution: { rule: 'Resolved by the CallIt team with a public source.', source: 'Official source' } } });
        dispatch({ type: 'TOAST', msg: 'Scheduled · it\u2019s now in the Pulse deck' });
        setHeadline(''); onClose();
      }} />
    </Sheet>
  );
}

export default function AdminScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [tab, setTab] = useState('Overview');
  const [resolving, setResolving] = useState(null);
  const [scheduling, setScheduling] = useState(false);

  const resolvable = state.questions.filter((q) => q.status === 'open' && !q.opinion && ['daily', 'live', 'debate', 'gang'].includes(q.kind));
  const resolvedToday = state.questions.filter((q) => q.date === 'Today' && (q.status === 'resolved' || q.status === 'void'));

  return (
    <Screen header={<Header onBack={() => navigation.goBack()} title="CallIt Admin" subtitle="Operations console · demo data" right={<Btn title="Schedule" icon="plus" size="sm" onPress={() => setScheduling(true)} />} />}>
      <ChipRow items={TABS} value={tab} onChange={setTab} small />

      {tab === 'Overview' ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
            {adminMetrics.map((m) => (
              <Card key={m.label} style={{ flexBasis: '47%', flexGrow: 1, gap: 4 }}>
                <T v="labelSm" c={colors.textSecondary}>{m.label}</T>
                <T v="h2" style={{ fontVariant: ['tabular-nums'] }}>{m.value}</T>
                <T v="labelSm" c={m.tone === 'yes' ? colors.yes : colors.textSecondary}>{m.sub}</T>
              </Card>
            ))}
            <Card style={{ flexBasis: '47%', flexGrow: 1, gap: 4 }} onPress={() => setTab('Moderation')}>
              <T v="labelSm" c={colors.textSecondary}>Pending reports</T>
              <T v="h2" c={colors.warning}>{state.moderation.length}</T>
              <T v="labelSm" c={colors.textSecondary}>Median SLA 18m</T>
            </Card>
          </View>
          <Card style={{ gap: space.sm }} onPress={() => setTab('Resolve')}>
            <View style={s.rowBetween}><T v="title">Awaiting resolution</T><T v="mono" c={colors.onPrimaryContainer}>{resolvable.length}</T></View>
            <T v="bodySm" c={colors.textSecondary}>Every resolution needs a public evidence URL before Prediction IQ updates.</T>
          </Card>
          <T v="labelSm" c={colors.textMuted}>Sample operational metrics · zero real-money or wagering flows.</T>
        </>
      ) : null}

      {tab === 'Resolve' ? (
        <View style={{ gap: space.md }}>
          {resolvable.length ? resolvable.map((q) => (
            <Card key={q.id} style={{ gap: space.sm }}>
              <View style={s.rowBetween}>
                <T v="labelSm" c={colors.textSecondary}>{q.category} · {q.kind}</T>
                <T v="monoSm" c={colors.textSecondary}>{fmtNum(q.total)} calls</T>
              </View>
              <T v="title">{q.headline}</T>
              {q.resolution ? <T v="labelSm" c={colors.textSecondary}>Source: {q.resolution.source}</T> : null}
              <View style={s.rowBetween}>
                {state.calls[q.id] ? <Badge tone="neutral" label={`You called ${state.calls[q.id].choice}`} /> : <View />}
                <Btn title="Resolve" icon="gavel" size="sm" variant="tonal" onPress={() => setResolving(q)} />
              </View>
            </Card>
          )) : <EmptyState icon="check-all" title="Nothing to resolve" body="All open predictions are resolved." />}
          {resolvedToday.length ? (
            <View style={{ gap: space.sm }}>
              <T v="label" c={colors.textSecondary}>Resolved this session</T>
              {resolvedToday.map((q) => (
                <Card key={q.id} tone="secondary" style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                  <Badge tone={q.status === 'void' ? 'neutral' : q.outcome === 'YES' ? 'yes' : 'no'} label={q.status === 'void' ? 'VOID' : q.outcome} />
                  <T v="bodySm" style={{ flex: 1 }} numberOfLines={2}>{q.headline}</T>
                </Card>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {tab === 'Moderation' ? (
        <View style={{ gap: space.md }}>
          {state.moderation.length ? state.moderation.map((m) => (
            <Card key={m.id} style={{ gap: space.sm }}>
              <View style={s.rowBetween}>
                <Badge tone={m.qid ? 'primary' : 'warning'} label={m.kind} />
                <T v="labelSm" c={colors.textSecondary}>@{m.who}</T>
              </View>
              <T v="body">{m.text}</T>
              <View style={s.row}><Icon name="flag-outline" size={14} color={colors.textSecondary} /><T v="labelSm" c={colors.textSecondary}>{m.reason}</T></View>
              <View style={{ flexDirection: 'row', gap: space.sm, marginTop: 4 }}>
                {m.qid ? (
                  <>
                    <Btn title="Reject" size="sm" variant="secondary" full onPress={() => { dispatch({ type: 'MODERATE', id: m.id, decision: 'reject' }); dispatch({ type: 'TOAST', msg: 'Rejected · author notified' }); }} />
                    <Btn title="Approve" size="sm" full onPress={() => { dispatch({ type: 'MODERATE', id: m.id, decision: 'approve' }); dispatch({ type: 'TOAST', msg: 'Approved · now live in Debates' }); }} />
                  </>
                ) : (
                  <>
                    <Btn title="Dismiss" size="sm" variant="secondary" full onPress={() => { dispatch({ type: 'MODERATE', id: m.id, decision: 'dismiss' }); dispatch({ type: 'TOAST', msg: 'Report dismissed' }); }} />
                    <Btn title="Remove" size="sm" variant="tonal" icon="delete-outline" full onPress={() => { dispatch({ type: 'MODERATE', id: m.id, decision: 'remove' }); dispatch({ type: 'TOAST', msg: 'Removed · user warned' }); }} />
                  </>
                )}
              </View>
            </Card>
          )) : <EmptyState icon="shield-check-outline" title="Queue is clear" body="New reports and user questions appear here." />}
        </View>
      ) : null}

      {tab === 'Brand Pulse' ? (
        <View style={{ gap: space.md }}>
          {state.campaigns.map((c) => (
            <Card key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="title">{c.brand} · {c.title}</T>
                <T v="labelSm" c={colors.textSecondary}>{c.calls} sample calls · {c.ctr} CTR · {c.active ? 'Active' : 'Paused'}</T>
              </View>
              <Switch value={c.active} onValueChange={() => dispatch({ type: 'TOGGLE_CAMPAIGN', id: c.id })} trackColor={{ false: colors.borderStrong, true: colors.primary }} thumbColor="#FFFFFF" activeThumbColor="#FFFFFF" />
            </Card>
          ))}
          <T v="labelSm" c={colors.textMuted}>Pause Nimbus Phones and the sponsored card disappears from the Pulse tab.</T>
        </View>
      ) : null}

      <ResolveSheet q={resolving} onClose={() => setResolving(null)} />
      <ScheduleSheet visible={scheduling} onClose={() => setScheduling(false)} />
    </Screen>
  );
}
