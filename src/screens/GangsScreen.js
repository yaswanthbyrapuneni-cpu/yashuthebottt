import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { colors, space, radius } from '../theme';
import { T, Icon, Screen, Header, Logo, Card, Avatar, Badge, Btn, Sheet, Field, EmptyState, SectionTitle, styles as s } from '../ui';
import { useStore } from '../store';
import { gangBattle, friendActivity } from '../data';
import { CallPanel } from '../components';

export async function copyInvite(gang, dispatch) {
  await Clipboard.setStringAsync(`Join my gang "${gang.name}" on CallIt with code ${gang.code}`);
  dispatch({ type: 'TOAST', msg: `Invite code ${gang.code} copied` });
}

function GangSheet({ mode, onClose }) {
  const { state, dispatch } = useStore();
  const [value, setValue] = useState('');
  const create = mode === 'create';
  const v = value.trim();
  let error = null;
  if (v && create && (v.length < 3 || v.length > 32)) error = 'Gang names are 3–32 characters.';
  if (v && create && state.gangs.some((g) => g.name.toLowerCase() === v.toLowerCase())) error = 'You already have a gang with this name.';
  if (v && !create && !/^CALLIT-[A-Z]{3}-\d{2}$/i.test(v)) error = 'Codes look like CALLIT-BLR-94.';
  if (v && !create && state.gangs.some((g) => g.code.toUpperCase() === v.toUpperCase())) error = 'You\u2019re already in this gang.';

  const submit = () => {
    if (create) {
      dispatch({ type: 'CREATE_GANG', name: v });
      dispatch({ type: 'TOAST', msg: `"${v}" created · share the invite code` });
    } else {
      dispatch({ type: 'JOIN_GANG', code: v.toUpperCase(), name: 'Indiranagar IPL Crew', members: 9 });
      dispatch({ type: 'TOAST', msg: 'Joined Indiranagar IPL Crew' });
    }
    setValue('');
    onClose();
  };

  return (
    <Sheet visible={!!mode} onClose={onClose} title={create ? 'Create a gang' : 'Join with invite code'} subtitle={create ? 'Up to 50 friends. Weekly accuracy battles.' : 'Ask a friend for their gang code. Try CALLIT-BLR-21.'}>
      <Field
        label={create ? 'Gang name' : 'Invite code'}
        value={value}
        onChangeText={setValue}
        placeholder={create ? 'e.g. Indiranagar IPL Crew' : 'CALLIT-BLR-94'}
        autoCapitalize={create ? 'words' : 'characters'}
        error={error}
        autoFocus
      />
      <Btn title={create ? 'Create gang' : 'Join gang'} disabled={!v || !!error} onPress={submit} />
    </Sheet>
  );
}

export default function GangsScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [sheet, setSheet] = useState(null);
  const b = gangBattle;
  const homeLead = b.home.acc >= b.away.acc;

  return (
    <Screen
      tabBar
      header={<Header left={<Logo />} title="Gangs" subtitle="Squad battles & group debates" right={(
        <>
          <Btn title="Join" size="sm" variant="secondary" onPress={() => setSheet('join')} />
          <Btn title="Create" icon="plus" size="sm" onPress={() => setSheet('create')} />
        </>
      )} />}
    >
      <Card style={{ gap: space.md }}>
        <View style={s.rowBetween}>
          <Badge label="Weekly gang battle" />
          <T v="monoSm" c={colors.textSecondary}>Ends {b.ends}</T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="title">{b.home.name}</T>
            <T v="mono" c={homeLead ? colors.onPrimaryContainer : colors.textSecondary}>{b.home.acc}% avg</T>
          </View>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
            <T v="labelSm" c={colors.textSecondary}>VS</T>
          </View>
          <View style={{ flex: 1, gap: 2, alignItems: 'flex-end' }}>
            <T v="title" style={{ textAlign: 'right' }}>{b.away.name}</T>
            <T v="mono" c={!homeLead ? colors.onPrimaryContainer : colors.textSecondary}>{b.away.acc}% avg</T>
          </View>
        </View>
        <View style={{ height: 8, borderRadius: 8, overflow: 'hidden', flexDirection: 'row', backgroundColor: colors.surfaceSecondary }}>
          <View style={{ flex: b.home.acc, backgroundColor: colors.primary }} />
          <View style={{ width: 2 }} />
          <View style={{ flex: b.away.acc, backgroundColor: colors.borderStrong }} />
        </View>
        <T v="bodySm" c={colors.textSecondary}>Your gang leads by {(b.home.acc - b.away.acc).toFixed(1)} pts. Resolved calls only count.</T>
      </Card>

      <View style={{ gap: space.md }}>
        <SectionTitle title="My gangs" subtitle={`${state.gangs.length} gangs`} />
        {state.gangs.length ? state.gangs.map((g) => (
          <Card key={g.id} onPress={() => navigation.navigate('GangDetail', { id: g.id })} style={{ gap: space.md }}>
            <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
              <View style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="account-group" size={24} color={colors.onPrimaryContainer} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="title">{g.name}</T>
                <T v="bodySm" c={colors.textSecondary}>{g.members} member{g.members === 1 ? '' : 's'} · weekly leader @{g.winner}</T>
              </View>
              <Icon name="chevron-right" size={22} color={colors.textSecondary} />
            </View>
            <View style={[s.rowBetween, { paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border }]}>
              <T v="labelSm" c={colors.textSecondary}>Your rank: <T v="labelSm">#{g.yourRank} in gang</T></T>
              <Pressable onPress={() => copyInvite(g, dispatch)} hitSlop={8} style={s.row}>
                <Icon name="link-variant" size={15} color={colors.onPrimaryContainer} />
                <T v="label" c={colors.onPrimaryContainer}>Copy invite</T>
              </Pressable>
            </View>
          </Card>
        )) : (
          <EmptyState icon="account-group-outline" title="No gangs yet" body="Create one for your hostel, office or watch-party crew." action="Create a gang" onAction={() => setSheet('create')} />
        )}
      </View>

      <View style={{ gap: space.md }}>
        <SectionTitle title="Friend activity" />
        {friendActivity.map((a) => (
          <Card key={a.id} style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
            <Avatar handle={a.user} size={36} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="bodySm"><T v="label">@{a.user}</T> {a.text}</T>
              <T v="labelSm" c={colors.textSecondary}>{a.meta}</T>
            </View>
          </Card>
        ))}
      </View>
      <GangSheet mode={sheet} onClose={() => setSheet(null)} />
    </Screen>
  );
}

export function GangDetailScreen({ navigation, route }) {
  const { state, dispatch } = useStore();
  const g = state.gangs.find((x) => x.id === route.params?.id);
  const [confirm, setConfirm] = useState(false);
  if (!g) {
    return (
      <Screen header={<Header onBack={() => navigation.goBack()} title="Gang" />}>
        <EmptyState icon="account-group-outline" title="You left this gang" action="Back to Gangs" onAction={() => navigation.goBack()} />
      </Screen>
    );
  }
  const qs = state.questions.filter((q) => q.kind === 'gang' && q.gangId === g.id);
  return (
    <Screen header={<Header onBack={() => navigation.goBack()} title={g.name} subtitle={`${g.members} members · code ${g.code}`} right={<Btn title="Invite" icon="link-variant" size="sm" variant="tonal" onPress={() => copyInvite(g, dispatch)} />} />}>
      <Card style={{ gap: space.md }}>
        <View style={s.rowBetween}>
          <T v="h3">Gang leaderboard</T>
          <Badge tone="warning" icon="fire" label="Weekly battle" />
        </View>
        {g.board.map((m, i) => {
          const you = m.handle === state.user.handle;
          return (
            <View key={m.handle} style={[s.rowBetween, { paddingVertical: space.sm, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }]}>
              <View style={s.row}>
                <T v="mono" c={i === 0 ? colors.warning : colors.textSecondary} style={{ width: 24 }}>{String(i + 1).padStart(2, '0')}</T>
                <Avatar handle={m.handle} size={32} ring={you ? colors.primary : null} />
                <T v="label">@{m.handle}{you ? ' (you)' : ''}</T>
              </View>
              <View style={s.row}>
                <T v="mono" c={colors.yes}>{m.acc.toFixed(1)}%</T>
                <T v="mono" c={colors.warning}>{m.streak}d</T>
              </View>
            </View>
          );
        })}
      </Card>

      <View style={{ gap: space.md }}>
        <SectionTitle title="Gang-only calls" action="Ask the gang" onAction={() => navigation.navigate('Ask')} />
        {qs.length ? qs.map((q) => (
          <Card key={q.id} style={{ gap: space.md }}>
            <Badge label="Gang-only" />
            <T v="h3">{q.headline}</T>
            <CallPanel q={q} compact />
          </Card>
        )) : <EmptyState icon="forum-outline" title="No gang calls yet" body="Ask something only your gang can call." action="Ask the gang" onAction={() => navigation.navigate('Ask')} />}
      </View>

      {confirm ? (
        <Card tone="secondary" style={{ gap: space.md }}>
          <T v="title">Leave {g.name}?</T>
          <T v="bodySm" c={colors.textSecondary}>Your calls stay on your profile. You can rejoin with the invite code.</T>
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <Btn title="Cancel" variant="secondary" full onPress={() => setConfirm(false)} />
            <Btn title="Leave gang" variant="tonal" full onPress={() => { dispatch({ type: 'LEAVE_GANG', id: g.id }); dispatch({ type: 'TOAST', msg: `Left ${g.name}` }); navigation.goBack(); }} />
          </View>
        </Card>
      ) : (
        <Btn title="Leave gang" variant="ghost" icon="logout" size="sm" onPress={() => setConfirm(true)} />
      )}
    </Screen>
  );
}
