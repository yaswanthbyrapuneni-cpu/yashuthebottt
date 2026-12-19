import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, Animated, PanResponder, Platform, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space, radius, CATEGORIES } from '../theme';
import {
  T, Icon, Screen, Logo, IconBtn, Avatar, Card, Media, Badge, LiveBadge, MonoPill, ChipRow,
  SplitBar, Segmented, Btn, EmptyState, SectionTitle, haptic, styles as s,
} from '../ui';
import { useStore, fmtK, fmtNum } from '../store';
import { DAILY_DONE_BEFORE } from '../data';
import { CONVICTIONS, IqRuleNote, YourCallBadge, CitySplit, TakeRow, CallPanel } from '../components';

const pad2 = (n) => String(n).padStart(2, '0');

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning!';
  if (h < 17) return 'Afternoon!';
  return 'Evening!';
}

function HomeHeader({ navigation, done, target }) {
  const { state } = useStore();
  const insets = useSafeAreaInsets();
  const unread = state.notifications.filter((n) => !n.read).length;
  return (
    <View style={{ paddingTop: insets.top + space.md, paddingHorizontal: space.page, paddingBottom: space.md, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
      <View style={[s.row, { flexShrink: 1 }]}>
        <Logo />
        <View style={{ flexShrink: 1 }}>
          <T v="title" numberOfLines={1}>CallIt</T>
          <T v="bodySm" c={colors.textSecondary} numberOfLines={1}>{greeting()}</T>
        </View>
      </View>
      <View style={s.row}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border }} accessibilityLabel={`Daily calls ${done} of ${target}`}>
          <Icon name="fire" size={14} color={colors.warning} />
          <T v="mono" style={{ fontSize: 12 }}>{pad2(done)}/{pad2(target)}</T>
        </View>
        <IconBtn icon="plus" label="Ask the crowd" onPress={() => navigation.navigate('Ask')} />
        <IconBtn icon="bell-outline" label={`Notifications, ${unread} unread`} badge={unread || null} onPress={() => navigation.navigate('Notifications')} />
        <Pressable onPress={() => navigation.navigate('Profile')} accessibilityLabel="Your profile">
          <Avatar handle={state.user.handle} size={36} />
        </Pressable>
      </View>
    </View>
  );
}

function SwipeCard({ q, number, target, onDrag, onVote, called, onNext, onOpen }) {
  const pan = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [conviction, setConviction] = useState('hunch');
  const call = called;
  const native = Platform.OS !== 'web';

  useEffect(() => { setConviction('hunch'); pan.setValue(0); }, [q.id, pan]);

  const commit = (choice) => {
    haptic('heavy');
    Animated.timing(pan, { toValue: choice === 'YES' ? 480 : -480, duration: 180, useNativeDriver: native }).start(() => {
      pan.setValue(0);
      fade.setValue(0);
      onVote(choice, conviction);
      Animated.timing(fade, { toValue: 1, duration: 240, useNativeDriver: native }).start();
    });
  };

  const responder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !call && Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
    onPanResponderGrant: () => onDrag(true),
    onPanResponderMove: (_, g) => pan.setValue(g.dx),
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_, g) => {
      onDrag(false);
      if (g.dx > 90) commit('YES');
      else if (g.dx < -90) commit('NO');
      else Animated.spring(pan, { toValue: 0, useNativeDriver: native, friction: 6 }).start();
    },
    onPanResponderTerminate: () => { onDrag(false); Animated.spring(pan, { toValue: 0, useNativeDriver: native }).start(); },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [call, conviction, q.id]);

  const rotate = pan.interpolate({ inputRange: [-240, 0, 240], outputRange: ['-7deg', '0deg', '7deg'] });
  const yesOpacity = pan.interpolate({ inputRange: [0, 90], outputRange: [0, 1], extrapolate: 'clamp' });
  const noOpacity = pan.interpolate({ inputRange: [-90, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <Animated.View {...responder.panHandlers} style={{ opacity: fade, transform: [{ translateX: pan }, { rotate }] }}>
      <Card padded={false}>
        <Media category={q.category} height={150}>
          <View style={{ position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Badge label={q.category} />
            <MonoPill label={`${pad2(number)}/${pad2(target)}`} />
          </View>
          <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 54, left: 18, opacity: yesOpacity, transform: [{ rotate: '-10deg' }], borderWidth: 2, borderColor: colors.yes, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 2 }}>
            <T v="h2" c={colors.yes}>YES</T>
          </Animated.View>
          <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 54, right: 18, opacity: noOpacity, transform: [{ rotate: '10deg' }], borderWidth: 2, borderColor: colors.no, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 2 }}>
            <T v="h2" c={colors.no}>NO</T>
          </Animated.View>
        </Media>

        <View style={{ padding: space.lg, gap: space.md }}>
          <View style={{ gap: 4 }}>
            <T v="h2">{q.headline}</T>
            <T v="body" c={colors.textSecondary}>{q.desc}</T>
            <View style={[s.row, { marginTop: 2 }]}>
              <Icon name="clock-outline" size={13} color={colors.textMuted} />
              <T v="labelSm" c={colors.textMuted}>Closes {q.closes}</T>
            </View>
          </View>

          {!call ? (
            <>
              {!q.opinion ? (
                <View style={{ gap: 6 }}>
                  <Segmented options={CONVICTIONS} value={conviction} onChange={setConviction} />
                  <IqRuleNote conviction={conviction} />
                </View>
              ) : <IqRuleNote opinion />}
              <View style={{ flexDirection: 'row', gap: space.md }}>
                <Btn title="NO" icon="close" variant="no" full onPress={() => commit('NO')} haptics={false} />
                <Btn title="YES" icon="check" variant="yes" full onPress={() => commit('YES')} haptics={false} />
              </View>
              <View style={s.rowBetween}>
                <View style={s.row}><Icon name="arrow-left" size={14} color={colors.no} /><T v="labelSm" c={colors.textSecondary}>Swipe left for NO</T></View>
                <View style={s.row}><T v="labelSm" c={colors.textSecondary}>Swipe right for YES</T><Icon name="arrow-right" size={14} color={colors.yes} /></View>
              </View>
            </>
          ) : (
            <View style={{ gap: space.md, paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={[s.rowBetween, { flexWrap: 'wrap' }]}>
                <YourCallBadge call={call} opinion={q.opinion} />
                <T v="monoSm" c={colors.textSecondary}>{fmtNum(q.total)} calls (sample)</T>
              </View>
              <SplitBar yes={q.yesPct} big />
              <CitySplit cities={q.cities} />
              {q.takes && q.takes.length ? (
                <View style={{ gap: space.sm }}>
                  <T v="label" c={colors.textSecondary}>Top one-line takes</T>
                  {q.takes.slice(0, 2).map((tk) => <TakeRow key={tk.id} qid={q.id} take={tk} />)}
                </View>
              ) : null}
              <View style={{ flexDirection: 'row', gap: space.md }}>
                <Btn title="Discuss" icon="comment-outline" variant="secondary" full onPress={onOpen} />
                <Btn title="Next call" iconRight="arrow-right" variant="primary" full onPress={onNext} />
              </View>
            </View>
          )}
        </View>
      </Card>
    </Animated.View>
  );
}

export default function PulseHomeScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [filter, setFilter] = useState('All');
  const [revealId, setRevealId] = useState(null);
  const [scrollOn, setScrollOn] = useState(true);

  const allDaily = state.questions.filter((q) => q.kind === 'daily');
  const target = DAILY_DONE_BEFORE + allDaily.length;
  const deck = allDaily.filter((q) => filter === 'All' || q.category === filter);
  const current = revealId ? state.questions.find((q) => q.id === revealId) : deck.find((q) => !state.calls[q.id] && q.status === 'open');
  const number = current ? DAILY_DONE_BEFORE + allDaily.indexOf(current) + 1 : 0;

  const live = state.questions.filter((q) => q.kind === 'live' && q.status === 'open');
  const brand = state.questions.find((q) => q.id === 'b1');
  const brandActive = state.campaigns.find((c) => c.id === 'c1')?.active;
  const trending = state.questions.filter((q) => q.kind === 'debate' && q.status === 'open').sort((a, b) => b.total - a.total).slice(0, 3);

  const vote = (choice, conviction) => {
    dispatch({ type: 'CALL', qid: current.id, choice, conviction });
    setRevealId(current.id);
  };

  return (
    <Screen tabBar scrollEnabled={scrollOn} header={<HomeHeader navigation={navigation} done={state.dailyDone} target={target} />}>
      {/* Featured live event */}
      <Card padded={false} onPress={() => navigation.navigate('LivePulse')}>
        <Media category="Cricket" height={118}>
          <View style={{ position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <LiveBadge label="LIVE PULSE" />
            <MonoPill label={`${fmtK(live[0] ? live[0].viewers : 0)} calling`} />
          </View>
        </Media>
        <View style={{ padding: space.lg, paddingTop: 0, flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="h3">IND vs AUS · Semi-final live</T>
            <T v="bodySm" c={colors.textSecondary}>{live.length} live calls open now · Tap to join</T>
          </View>
          <Icon name="arrow-right" size={22} color={colors.textSecondary} />
        </View>
      </Card>

      {/* Today's India Pulse */}
      <View style={{ gap: space.md }}>
        <View style={[s.rowBetween, { alignItems: 'flex-start' }]}>
          <View style={{ flexShrink: 1 }}>
            <T v="h2">Today's India Pulse</T>
            <T v="bodySm" c={colors.textSecondary}>Swipe right YES · left NO · sample crowd data</T>
          </View>
          <Btn title="Debates" size="sm" variant="secondary" onPress={() => navigation.navigate('Debates')} />
        </View>
        <ChipRow items={['All', ...CATEGORIES]} value={filter} onChange={(v) => { setFilter(v); setRevealId(null); }} />
      </View>

      {current ? (
        <SwipeCard
          q={current}
          number={number}
          target={target}
          called={state.calls[current.id]}
          onDrag={(d) => setScrollOn(!d)}
          onVote={vote}
          onNext={() => setRevealId(null)}
          onOpen={() => navigation.navigate('Question', { qid: current.id })}
        />
      ) : deck.length === 0 ? (
        <EmptyState icon="filter-variant-remove" title={`No ${filter} calls in today's deck`} body="New calls drop every morning at 8 AM IST." action="Show all categories" onAction={() => setFilter('All')} />
      ) : (
        <EmptyState
          icon="fire"
          title={filter === 'All' ? 'Today\u2019s Pulse is done' : `All ${filter} calls made`}
          body={`${state.dailyDone}/${target} calls today · your ${14}-day streak is safe. Results land on the Calls tab as they resolve.`}
          action={filter === 'All' ? 'See my open calls' : 'Show all categories'}
          onAction={() => (filter === 'All' ? navigation.navigate('Calls', { tab: 'open' }) : setFilter('All'))}
        />
      )}

      {/* Brand Pulse */}
      {brand && brandActive ? (
        <Card tone="secondary" style={{ gap: space.md }}>
          <View style={s.rowBetween}>
            <Badge tone="neutral" label="Brand Pulse · Sponsored" />
            <T v="labelSm" c={colors.textSecondary}>{brand.sponsor}</T>
          </View>
          <View style={{ gap: 4 }}>
            <T v="h3">{brand.headline}</T>
            <T v="bodySm" c={colors.textSecondary}>{brand.desc}</T>
          </View>
          <CallPanel q={brand} compact />
        </Card>
      ) : null}

      {/* Trending */}
      <View style={{ gap: space.md }}>
        <SectionTitle title="Trending across India" action="See all" onAction={() => navigation.navigate('Debates')} />
        {trending.map((q) => {
          const mine = state.calls[q.id];
          return (
            <Card key={q.id} onPress={() => navigation.navigate('Question', { qid: q.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={s.row}>
                  <Badge label={q.category} />
                  <T v="monoSm" c={colors.textSecondary}>{fmtK(q.total)} calls</T>
                </View>
                <T v="title">{q.headline}</T>
              </View>
              {mine ? (
                <T v="mono" c={q.yesPct >= 50 ? colors.yes : colors.no}>{q.yesPct >= 50 ? `${q.yesPct}% YES` : `${100 - q.yesPct}% NO`}</T>
              ) : (
                <View style={{ alignItems: 'flex-end' }}>
                  <T v="labelSm" c={colors.onPrimaryContainer}>Call it</T>
                  <Icon name="chevron-right" size={18} color={colors.onPrimaryContainer} />
                </View>
              )}
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
