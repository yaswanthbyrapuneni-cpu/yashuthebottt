import React, { useState } from 'react';
import { View, Pressable, Share } from 'react-native';
import { colors, space } from '../theme';
import { T, Icon, Screen, Header, Card, Avatar, Btn, ChipRow, Sheet, EmptyState, styles as s } from '../ui';
import { useStore } from '../store';
import { CallPanel } from '../components';

export function shareQuestion(q) {
  Share.share({ message: `Can you call it? "${q.headline}" — make your call on CallIt. Call it. Prove it.` }).catch(() => {});
}

export function FollowBtn({ handle }) {
  const { state, dispatch } = useStore();
  if (handle === state.user.handle) return null;
  const on = state.following.includes(handle);
  return <Btn title={on ? 'Following' : 'Follow'} size="sm" variant={on ? 'tonal' : 'secondary'} onPress={() => dispatch({ type: 'FOLLOW', handle })} />;
}

export function DebateCard({ q, navigation, onReport }) {
  const { state } = useStore();
  const reported = state.reported[q.id];
  return (
    <Card style={{ gap: space.md }}>
      <View style={s.rowBetween}>
        <View style={[s.row, { flexShrink: 1 }]}>
          <Avatar handle={q.author} size={32} />
          <T v="label" numberOfLines={1} style={{ flexShrink: 1 }}>@{q.author}<T v="label" c={colors.textSecondary}> · {q.category} · {q.age}</T></T>
        </View>
        <FollowBtn handle={q.author} />
      </View>
      <Pressable onPress={() => navigation.navigate('Question', { qid: q.id })}>
        <T v="h3">{q.headline}</T>
      </Pressable>
      <CallPanel q={q} compact showTakes onOpen={() => navigation.navigate('Question', { qid: q.id })} />
      <View style={[s.rowBetween, { paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border }]}>
        <View style={[s.row, { gap: space.lg }]}>
          <Pressable style={s.row} onPress={() => navigation.navigate('Question', { qid: q.id })} accessibilityLabel="Open takes">
            <Icon name="comment-outline" size={17} color={colors.textSecondary} />
            <T v="monoSm" c={colors.textSecondary}>{q.comments || 0}</T>
          </Pressable>
          <Pressable style={s.row} onPress={() => shareQuestion(q)} accessibilityLabel="Share">
            <Icon name="share-variant-outline" size={17} color={colors.textSecondary} />
            <T v="label" c={colors.textSecondary}>Share</T>
          </Pressable>
        </View>
        <Pressable disabled={reported || q.author === state.user.handle} onPress={() => onReport(q)} hitSlop={6}>
          <T v="label" c={colors.textSecondary}>{reported ? 'Reported' : q.author === state.user.handle ? 'Your question' : 'Report'}</T>
        </Pressable>
      </View>
    </Card>
  );
}

const REASONS = ['Not a YES/NO question', 'Hate or harassment', 'About a private person', 'Spam or promotion', 'Misleading'];

export function ReportSheet({ q, onClose }) {
  const { dispatch } = useStore();
  const [reason, setReason] = useState(null);
  return (
    <Sheet visible={!!q} onClose={onClose} title="Report this call" subtitle={q ? `"${q.headline}"` : ''}>
      <View style={{ gap: space.sm }}>
        {REASONS.map((r) => (
          <Pressable key={r} onPress={() => setReason(r)} style={[s.rowBetween, { padding: space.md, borderRadius: 12, borderWidth: 1, borderColor: reason === r ? colors.primary : colors.border, backgroundColor: colors.surfaceCard }]}>
            <T v="body">{r}</T>
            <Icon name={reason === r ? 'radiobox-marked' : 'radiobox-blank'} size={20} color={reason === r ? colors.primary : colors.textMuted} />
          </Pressable>
        ))}
      </View>
      <Btn title="Send report" disabled={!reason} onPress={() => { dispatch({ type: 'REPORT', qid: q.id }); dispatch({ type: 'TOAST', msg: 'Thanks. Moderators review reports within 24h.' }); onClose(); }} />
    </Sheet>
  );
}

export default function DebatesScreen({ navigation }) {
  const { state } = useStore();
  const [tab, setTab] = useState('Trending');
  const [reporting, setReporting] = useState(null);

  let list = state.questions.filter((q) => q.kind === 'debate' && (q.status === 'open' || (q.status === 'review' && q.author === state.user.handle)));
  if (tab === 'Popular') list = [...list].sort((a, b) => b.total - a.total);
  if (tab === 'Latest') list = [...list.filter((q) => q.age === 'now'), ...list.filter((q) => q.age !== 'now')];
  if (tab === 'Following') list = list.filter((q) => state.following.includes(q.author));

  return (
    <Screen header={<Header onBack={() => navigation.goBack()} title="Community debates" subtitle="One-line takes & user calls" right={<Btn title="Ask" icon="plus" size="sm" onPress={() => navigation.navigate('Ask')} />} />}>
      <ChipRow items={['Trending', 'Popular', 'Latest', 'Following']} value={tab} onChange={setTab} small />
      {list.length ? list.map((q) => <DebateCard key={q.id} q={q} navigation={navigation} onReport={setReporting} />) : (
        <EmptyState icon="account-search-outline" title="Nothing from people you follow yet" body="Follow sharp callers from Ranks to fill this feed." action="Open Ranks" onAction={() => navigation.navigate('Tabs', { screen: 'Ranks' })} />
      )}
      <ReportSheet q={reporting} onClose={() => setReporting(null)} />
    </Screen>
  );
}
