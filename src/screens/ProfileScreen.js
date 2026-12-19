import React from 'react';
import { View, Share } from 'react-native';
import { colors, space, radius } from '../theme';
import { T, Icon, Screen, Header, IconBtn, Card, Avatar, Badge, Btn, ProgressBar, SectionTitle, styles as s } from '../ui';
import { useStore, getStats, fmtNum } from '../store';
import { levels, badges } from '../data';

const LEVEL_FLOORS = [0, 1100, 1300, 1700];

export default function ProfileScreen({ navigation }) {
  const { state } = useStore();
  const st = getStats(state);
  const u = state.user;
  const lvl = LEVEL_FLOORS.filter((f) => st.iq >= f).length - 1;
  const next = LEVEL_FLOORS[lvl + 1];
  const pct = next ? ((st.iq - LEVEL_FLOORS[lvl]) / (next - LEVEL_FLOORS[lvl])) * 100 : 100;

  return (
    <Screen tabBar header={<Header title="Profile" right={<IconBtn icon="cog-outline" label="Settings" onPress={() => navigation.navigate('Settings')} />} />}>
      <Card style={{ gap: space.lg }}>
        <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
          <Avatar handle={u.handle} size={76} ring={colors.primary} />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="h2" numberOfLines={1}>{u.name}</T>
            <Badge label={levels[lvl]} icon="star-four-points" />
            <T v="mono" c={colors.textSecondary} style={{ fontSize: 12 }}>@{u.handle} · {u.id}</T>
            <T v="bodySm" c={colors.textSecondary} numberOfLines={1}>{u.city} · {u.interests.slice(0, 2).join(' & ')} calls</T>
          </View>
        </View>
        <View style={{ flexDirection: 'row', paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.border }}>
          {[
            [fmtNum(st.iq), 'IQ', colors.onSurface],
            [`${st.accuracy.toFixed(1)}%`, 'Accuracy', colors.yes],
            [st.resolved, 'Resolved', colors.onSurface],
            [`${st.streak}d`, 'Streak', colors.warning],
          ].map(([v, l, c]) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
              <T v="h3" c={c} style={{ fontVariant: ['tabular-nums'] }}>{v}</T>
              <T v="labelSm" c={colors.textSecondary}>{l}</T>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Btn title="Share profile" icon="share-variant-outline" variant="secondary" full onPress={() => Share.share({ message: `I'm @${u.handle} on CallIt — Prediction IQ ${st.iq}, ${st.accuracy.toFixed(1)}% accurate over ${st.resolved} calls. Think you can beat me?` }).catch(() => {})} />
          <Btn title="View calls" icon="chart-box-outline" full onPress={() => navigation.navigate('Calls')} />
        </View>
      </Card>

      <Card style={{ gap: space.md }}>
        <View style={s.rowBetween}>
          <T v="h3">Progression</T>
          <T v="mono" c={colors.textSecondary} style={{ fontSize: 12 }}>Level {lvl + 1} · {levels[lvl]}</T>
        </View>
        <ProgressBar value={pct} height={10} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {levels.map((l, i) => (
            <View key={l} style={{ paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: i === lvl ? colors.primaryContainer : 'transparent', borderWidth: 1, borderColor: i === lvl ? colors.primary : colors.border }}>
              <T v="labelSm" c={i <= lvl ? colors.onSurface : colors.textMuted}>{l}</T>
            </View>
          ))}
        </View>
        {next ? <T v="bodySm" c={colors.textSecondary}>{fmtNum(next - st.iq)} IQ to {levels[lvl + 1]}</T> : <T v="bodySm" c={colors.textSecondary}>Top level reached.</T>}
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Card style={{ flex: 1, gap: 4 }}>
          <View style={s.row}><Icon name="shield-outline" size={16} color={colors.warning} /><T v="label" c={colors.warning}>Streak freeze</T></View>
          <T v="h3">{st.freezes} shields</T>
          <T v="bodySm" c={colors.textSecondary}>Protects your {st.streak}-day streak</T>
        </Card>
        <Card style={{ flex: 1, gap: 4 }}>
          <View style={s.row}><Icon name="palette-outline" size={16} color={colors.onPrimaryContainer} /><T v="label" c={colors.onPrimaryContainer}>Card styles</T></View>
          <T v="h3">4 unlocked</T>
          <T v="bodySm" c={colors.textSecondary}>For I Called It cards</T>
        </Card>
      </View>

      <View style={{ gap: space.md }}>
        <SectionTitle title="Achievement badges" subtitle={`${badges.filter((b) => b.unlocked).length} of ${badges.length} unlocked`} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {badges.map((b) => (
            <View key={b.id} style={{ flexBasis: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceCard, opacity: b.unlocked ? 1 : 0.55 }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: b.unlocked ? colors.primaryContainer : colors.surfaceSecondary }}>
                <Icon name={b.unlocked ? b.icon : 'lock-outline'} size={17} color={b.unlocked ? colors.onPrimaryContainer : colors.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="label" numberOfLines={1}>{b.name}</T>
                {!b.unlocked ? <T v="labelSm" c={colors.textMuted} numberOfLines={1}>{b.hint}</T> : null}
              </View>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}
