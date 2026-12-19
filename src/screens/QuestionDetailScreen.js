import React, { useState } from 'react';
import { View } from 'react-native';
import { colors, space, radius } from '../theme';
import { T, Icon, Screen, Header, IconBtn, Card, Media, Badge, Btn, Field, EmptyState, styles as s } from '../ui';
import { useStore, useQuestion } from '../store';
import { CallPanel, CitySplit, TakeRow } from '../components';
import { shareQuestion, ReportSheet, FollowBtn } from './DebatesScreen';

export default function QuestionDetailScreen({ navigation, route }) {
  const q = useQuestion(route.params?.qid);
  const { state, dispatch } = useStore();
  const [take, setTake] = useState('');
  const [reporting, setReporting] = useState(null);

  if (!q) {
    return (
      <Screen header={<Header onBack={() => navigation.goBack()} title="Call" />}>
        <EmptyState icon="help-circle-outline" title="This call isn't available" body="It may have been removed by moderators." />
      </Screen>
    );
  }

  const call = state.calls[q.id];
  const takes = [...(q.takes || [])].sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.up - a.up);
  const tooLong = take.length > 80;

  const post = () => {
    dispatch({ type: 'ADD_TAKE', qid: q.id, text: take.trim() });
    dispatch({ type: 'TOAST', msg: 'Take posted' });
    setTake('');
  };

  return (
    <Screen header={<Header onBack={() => navigation.goBack()} title={q.kind === 'debate' ? 'Debate' : 'Call'} subtitle={`${q.category}${q.author ? ` · by @${q.author}` : ''}`} right={<IconBtn icon="share-variant-outline" label="Share" onPress={() => shareQuestion(q)} />} />}>
      <Card padded={false}>
        <Media category={q.category} height={110}>
          <View style={{ position: 'absolute', top: 12, left: 12, flexDirection: 'row', gap: 6 }}>
            <Badge label={q.category} />
            {q.opinion ? <Badge tone="neutral" label="Opinion" /> : <Badge tone="neutral" label="Prediction" icon="target" />}
          </View>
        </Media>
        <View style={{ padding: space.lg, paddingTop: 0, gap: space.md }}>
          <T v="h2">{q.headline}</T>
          {q.desc ? <T v="body" c={colors.textSecondary}>{q.desc}</T> : null}
          {q.author ? (
            <View style={s.rowBetween}>
              <T v="label" c={colors.textSecondary}>Asked by @{q.author}</T>
              <FollowBtn handle={q.author} />
            </View>
          ) : null}
          {q.resolution && !q.opinion ? (
            <View style={{ padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border, gap: 4 }}>
              <View style={s.row}><Icon name="scale-balance" size={15} color={colors.onPrimaryContainer} /><T v="label" c={colors.onPrimaryContainer}>How this resolves</T></View>
              <T v="bodySm">{q.resolution.rule}</T>
              <T v="labelSm" c={colors.textSecondary}>Source: {q.resolution.source}{q.closes ? ` · Closes ${q.closes}` : ''}</T>
            </View>
          ) : null}
          <CallPanel q={q} />
        </View>
      </Card>

      {call ? <CitySplit cities={q.cities} /> : null}

      <View style={{ gap: space.md }}>
        <View style={s.rowBetween}>
          <T v="h3">One-line takes</T>
          <T v="monoSm" c={colors.textSecondary}>{takes.length} takes</T>
        </View>
        {call ? (
          <Card tone="secondary" style={{ gap: space.sm }}>
            <Field label="Your take" value={take} onChangeText={setTake} placeholder="Say it in one line…" max={80} error={tooLong ? 'Keep it to one line (80 characters).' : null} />
            <Btn title="Post take" size="sm" disabled={take.trim().length < 4 || tooLong} onPress={post} style={{ alignSelf: 'flex-end' }} />
          </Card>
        ) : (
          <T v="bodySm" c={colors.textSecondary}>Make your call to post a take. Takes come from people who called.</T>
        )}
        {takes.length ? takes.map((tk) => <TakeRow key={tk.id} qid={q.id} take={tk} />) : (
          <EmptyState icon="comment-outline" title="No takes yet" body="Be the first to say why." />
        )}
      </View>

      {q.author && q.author !== state.user.handle && !state.reported[q.id] ? (
        <Btn title="Report this call" variant="ghost" size="sm" icon="flag-outline" onPress={() => setReporting(q)} />
      ) : null}
      <ReportSheet q={reporting} onClose={() => setReporting(null)} />
    </Screen>
  );
}
