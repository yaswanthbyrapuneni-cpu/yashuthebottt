import React from 'react';
import { View, Pressable } from 'react-native';
import { colors, space, radius } from '../theme';
import { T, Icon, Screen, Header, Btn, EmptyState, haptic, styles as s } from '../ui';
import { useStore } from '../store';

const META = {
  resolved: { icon: 'check-decagram', color: colors.yes, bg: colors.yesContainer, label: 'Prediction resolved' },
  missed: { icon: 'close-circle-outline', color: colors.no, bg: colors.noContainer, label: 'Prediction resolved' },
  void: { icon: 'cancel', color: colors.textSecondary, bg: colors.surfaceElevated, label: 'Update' },
  invite: { icon: 'account-plus-outline', color: colors.onPrimaryContainer, bg: colors.primaryContainer, label: 'Gang invitation' },
  rank: { icon: 'trending-up', color: colors.onPrimaryContainer, bg: colors.primaryContainer, label: 'Ranking change' },
  streak: { icon: 'fire', color: colors.warning, bg: colors.warningContainer, label: 'Streak reminder' },
  debate: { icon: 'forum-outline', color: colors.onPrimaryContainer, bg: colors.primaryContainer, label: 'Trending debate' },
  achievement: { icon: 'trophy-outline', color: colors.warning, bg: colors.warningContainer, label: 'Achievement unlocked' },
};

export default function NotificationsScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const unread = state.notifications.filter((n) => !n.read).length;

  const open = (n) => {
    haptic('select');
    dispatch({ type: 'MARK_READ', id: n.id });
    if (n.target) navigation.navigate(n.target.screen, n.target.params);
  };

  return (
    <Screen header={<Header onBack={() => navigation.goBack()} title="Notifications" subtitle={unread ? `${unread} unread` : 'All caught up'} right={unread ? <Btn title="Mark all read" size="sm" variant="ghost" onPress={() => dispatch({ type: 'MARK_ALL_READ' })} /> : null} />}>
      {state.notifications.length === 0 ? <EmptyState icon="bell-outline" title="No notifications" /> : null}
      <View style={{ gap: space.md }}>
        {state.notifications.map((n) => {
          const m = META[n.type] || META.debate;
          return (
            <Pressable
              key={n.id}
              onPress={() => (n.invite ? dispatch({ type: 'MARK_READ', id: n.id }) : open(n))}
              style={({ pressed }) => [{ flexDirection: 'row', gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: n.read ? colors.border : colors.primary, backgroundColor: pressed ? colors.surfaceElevated : colors.surfaceCard }]}
            >
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: m.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={m.icon} size={20} color={m.color} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={s.rowBetween}>
                  <T v="labelSm" c={m.color === colors.textSecondary ? colors.textSecondary : m.color}>{m.label}</T>
                  <View style={s.row}>
                    <T v="monoSm" c={colors.textSecondary}>{n.time}</T>
                    {!n.read ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} /> : null}
                  </View>
                </View>
                <T v="title">{n.title}</T>
                <T v="bodySm" c={colors.textSecondary}>{n.body}</T>
                {n.invite ? (
                  <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
                    <Btn title="Decline" size="sm" variant="secondary" full onPress={() => dispatch({ type: 'INVITE_RESPONSE', nid: n.id, accept: false })} />
                    <Btn title="Join gang" size="sm" full onPress={() => { dispatch({ type: 'INVITE_RESPONSE', nid: n.id, accept: true }); dispatch({ type: 'TOAST', msg: `Joined ${n.invite.name}` }); }} />
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
