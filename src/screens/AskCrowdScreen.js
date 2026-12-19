import React, { useState } from 'react';
import { View } from 'react-native';
import { colors, space, radius, CATEGORIES } from '../theme';
import { T, Icon, Screen, Header, Card, Media, Badge, Btn, Field, ChipRow, Segmented, EmptyState, styles as s } from '../ui';
import { useStore } from '../store';

const CLOSES = ['6 hours', '24 hours', '3 days', '1 week'];
const RESOLVES = ['Same day', '1 week after', '1 month after'];
const BANNED = ['bet', 'wager', 'odds', 'stake', 'payout', 'coins', 'satta'];

export default function AskCrowdScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [kind, setKind] = useState('prediction');
  const [headline, setHeadline] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('Cricket');
  const [audience, setAudience] = useState('public');
  const [closes, setCloses] = useState('24 hours');
  const [resolves, setResolves] = useState('Same day');
  const [rule, setRule] = useState('');
  const [source, setSource] = useState('');
  const [preview, setPreview] = useState(false);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(null);

  const h = headline.trim();
  const errors = {};
  if (h.length < 10) errors.headline = 'Write at least 10 characters.';
  else if (h.length > 120) errors.headline = 'Keep it under 120 characters.';
  else if (!h.endsWith('?')) errors.headline = 'Phrase it as a YES/NO question ending with "?"';
  else if (BANNED.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(h))) errors.headline = 'No betting language. CallIt is free and money-free.';
  if (kind === 'prediction') {
    if (rule.trim().length < 15) errors.rule = 'Say exactly what makes it YES, e.g. "YES if India win the final".';
    if (!/^(https?:\/\/)?[\w-]+(\.[\w-]+)+/i.test(source.trim()) && source.trim().length < 6) errors.source = 'Add a public source (website or official handle).';
  }
  const valid = Object.keys(errors).length === 0;
  const show = (k) => (tried ? errors[k] : null);

  const audiences = [{ value: 'public', label: 'Public (India)' }, ...state.gangs.map((g) => ({ value: g.id, label: g.name }))];

  const submit = () => {
    setTried(true);
    if (!valid) return;
    const isGang = audience !== 'public';
    dispatch({
      type: 'PUBLISH_QUESTION',
      q: {
        headline: h, desc: desc.trim(), category, opinion: kind === 'opinion',
        kind: isGang ? 'gang' : 'debate', gangId: isGang ? audience : undefined, status: isGang ? 'open' : 'review',
        closes: closes === '6 hours' ? 'in 6 hours' : `in ${closes}`,
        resolution: kind === 'prediction' ? { rule: rule.trim(), source: source.trim() } : undefined,
      },
    });
    setDone(isGang ? 'gang' : 'public');
  };

  if (done) {
    return (
      <Screen header={<Header onBack={() => navigation.goBack()} title="Ask the crowd" />}>
        <EmptyState
          icon={done === 'gang' ? 'account-group' : 'clock-check-outline'}
          title={done === 'gang' ? 'Posted to your gang' : 'Submitted for review'}
          body={done === 'gang' ? 'Your gang can call it right away.' : 'Moderators check every public call before it goes live — usually within 30 minutes. You\u2019ll get a notification.'}
          action={done === 'gang' ? 'Open Gangs' : 'See it in Debates'}
          onAction={() => (done === 'gang' ? navigation.navigate('Tabs', { screen: 'Gangs' }) : navigation.replace('Debates'))}
        />
        <Btn title="Ask another" variant="secondary" onPress={() => { setDone(null); setHeadline(''); setDesc(''); setRule(''); setSource(''); setTried(false); }} />
      </Screen>
    );
  }

  return (
    <Screen
      header={<Header onBack={() => navigation.goBack()} title="Ask the crowd" subtitle="Create a YES/NO call for India or your gang" right={<Btn title={preview ? 'Edit' : 'Preview'} size="sm" variant="secondary" onPress={() => setPreview(!preview)} />} />}
      footer={<Btn title={audience === 'public' ? 'Submit for review' : 'Post to gang'} size="lg" onPress={submit} />}
    >
      {preview ? (
        <Card padded={false}>
          <Media category={category} height={110}>
            <View style={{ position: 'absolute', top: 12, left: 12, flexDirection: 'row', gap: 6 }}>
              <Badge label={category} />
              <Badge tone="neutral" label={audiences.find((a) => a.value === audience)?.label} />
            </View>
          </Media>
          <View style={{ padding: space.lg, paddingTop: 0, gap: space.sm }}>
            <T v="h2">{h || 'Will RCB win their home opener?'}</T>
            <T v="body" c={colors.textSecondary}>{desc.trim() || 'Add context so people can make a sharp call.'}</T>
            {kind === 'prediction' ? <T v="labelSm" c={colors.textSecondary}>Resolves: {rule.trim() || '—'} · Source: {source.trim() || '—'}</T> : <Badge tone="neutral" label="Opinion · no IQ effect" />}
            <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.sm }}>
              <Btn title="NO" icon="close" variant="no" full disabled />
              <Btn title="YES" icon="check" variant="yes" full disabled />
            </View>
          </View>
        </Card>
      ) : null}

      <View style={{ gap: space.lg }}>
        <View style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Type of call</T>
          <Segmented options={[{ value: 'prediction', label: 'Prediction', icon: 'target' }, { value: 'opinion', label: 'Opinion', icon: 'forum-outline' }]} value={kind} onChange={setKind} />
          <T v="bodySm" c={colors.textSecondary}>{kind === 'prediction' ? 'Has a real-world answer. Resolves and counts toward Prediction IQ.' : 'A matter of taste. Shows the crowd split, never resolves.'}</T>
        </View>
        <Field label="Question (YES/NO)" value={headline} onChangeText={setHeadline} placeholder="e.g. Will RCB win their home opener?" max={120} error={show('headline')} />
        <Field label="Context (optional)" value={desc} onChangeText={setDesc} placeholder="Add a line of context" multiline />
        <View style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Category</T>
          <ChipRow items={CATEGORIES} value={category} onChange={setCategory} small />
        </View>
        <View style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Audience</T>
          <ChipRow items={audiences} value={audience} onChange={setAudience} small />
        </View>
        <View style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Calls close in</T>
          <ChipRow items={CLOSES} value={closes} onChange={setCloses} small />
        </View>
        {kind === 'prediction' ? (
          <>
            <Field label="Resolves YES if…" value={rule} onChangeText={setRule} placeholder="YES if RCB win the match at Chinnaswamy" error={show('rule')} />
            <Field label="Resolution source" value={source} onChangeText={setSource} placeholder="e.g. iplt20.com or @official handle" autoCapitalize="none" error={show('source')} hint="Admins check this source before resolving." />
            <View style={{ gap: 6 }}>
              <T v="label" c={colors.onSurfaceSecondary}>Result expected</T>
              <ChipRow items={RESOLVES} value={resolves} onChange={setResolves} small />
              <T v="bodySm" c={colors.textSecondary}>Always after calls close, so nobody calls with the answer known.</T>
            </View>
          </>
        ) : null}
        <View style={{ flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceSecondary }}>
          <Icon name="shield-check-outline" size={18} color={colors.textSecondary} style={{ flexShrink: 0, marginTop: 1 }} />
          <T v="bodySm" c={colors.textSecondary} style={{ flex: 1 }}>Community guidelines: questions must be objective, money-free and respectful. No hate speech, no private individuals, no betting language.</T>
        </View>
        {tried && !valid ? <T v="bodySm" c={colors.onNoContainer}>Fix the highlighted fields to continue.</T> : null}
      </View>
    </Screen>
  );
}
