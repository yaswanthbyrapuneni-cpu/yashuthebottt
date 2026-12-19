import React, { useState } from 'react';
import { View, Switch, Pressable } from 'react-native';
import { colors, space, radius } from '../theme';
import { T, Icon, Screen, Header, Btn, Card, styles as s } from '../ui';
import { useStore } from '../store';

function Row({ icon, label, value, onPress, right, last }) {
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => [s.rowBetween, { paddingVertical: 14, paddingHorizontal: space.lg, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border, backgroundColor: pressed ? colors.surfaceElevated : 'transparent' }]}>
      <View style={[s.row, { gap: space.md, flexShrink: 1 }]}>
        <Icon name={icon} size={19} color={colors.textSecondary} />
        <T v="body" numberOfLines={1}>{label}</T>
      </View>
      {right || (value ? <T v="bodySm" c={colors.textSecondary} numberOfLines={1} style={{ maxWidth: 170 }}>{value}</T> : onPress ? <Icon name="chevron-right" size={20} color={colors.textMuted} /> : null)}
    </Pressable>
  );
}

function Toggle({ value, onChange }) {
  return <Switch value={value} onValueChange={onChange} trackColor={{ false: colors.borderStrong, true: colors.primary }} thumbColor="#FFFFFF" activeThumbColor="#FFFFFF" ios_backgroundColor={colors.borderStrong} />;
}

function Group({ title, children }) {
  return (
    <View style={{ gap: space.sm }}>
      <T v="label" c={colors.textSecondary} style={{ paddingHorizontal: 4 }}>{title}</T>
      <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceCard, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

export default function SettingsScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const u = state.user;
  const set = (key) => (value) => dispatch({ type: 'SETTING', key, value });
  const phone = u.phone ? `+91 ••••• •${u.phone.slice(-4)}` : 'Not added';

  return (
    <Screen header={<Header onBack={() => navigation.goBack()} title="Settings" />}>
      <Group title="Account">
        <Row icon="account-outline" label="Name" value={u.name} />
        <Row icon="at" label="CallIt ID" value={`@${u.handle} · ${u.id}`} />
        <Row icon="phone-outline" label="Phone" value={phone} />
        <Row icon="map-marker-outline" label="City" value={u.city} last />
      </Group>

      <Group title="Notifications">
        <Row icon="check-decagram-outline" label="Resolved calls" right={<Toggle value={state.settings.pushResolved} onChange={set('pushResolved')} />} />
        <Row icon="account-group-outline" label="Gang activity" right={<Toggle value={state.settings.pushGang} onChange={set('pushGang')} />} />
        <Row icon="fire" label="Streak reminders" right={<Toggle value={state.settings.pushStreak} onChange={set('pushStreak')} />} last />
      </Group>

      <Group title="Experience">
        <Row icon="vibrate" label="Haptic feedback" right={<Toggle value={state.settings.haptics} onChange={set('haptics')} />} />
        <Row icon="file-document-outline" label="Community guidelines" onPress={() => dispatch({ type: 'TOAST', msg: 'Objective, money-free, respectful. No private individuals.' })} last />
      </Group>

      <Card tone="secondary" style={{ gap: 6 }}>
        <View style={s.row}><Icon name="information-outline" size={17} color={colors.onPrimaryContainer} /><T v="label" c={colors.onPrimaryContainer}>About this prototype</T></View>
        <T v="bodySm" c={colors.textSecondary}>Crowd numbers, cities and leaderboards are sample data. CallIt is free and money-free: there are no stakes, coins or payouts. Prediction IQ only counts objectively resolved calls.</T>
      </Card>

      <Group title="Team tools (demo only)">
        <Row icon="view-dashboard-outline" label="Admin console" onPress={() => navigation.navigate('Admin')} />
        <Row icon="restore" label="Reset demo data" onPress={() => setConfirmReset(true)} last />
      </Group>

      {confirmReset ? (
        <Card style={{ gap: space.md, borderColor: colors.warning }}>
          <T v="title">Reset the demo?</T>
          <T v="bodySm" c={colors.textSecondary}>Clears your calls, takes and gangs from this session and starts onboarding again.</T>
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <Btn title="Cancel" variant="secondary" full onPress={() => setConfirmReset(false)} />
            <Btn title="Reset" variant="tonal" full onPress={() => dispatch({ type: 'RESET' })} />
          </View>
        </Card>
      ) : null}

      <T v="monoSm" c={colors.textMuted} style={{ textAlign: 'center' }}>CallIt prototype · v0.1.0 · Expo SDK 58</T>
    </Screen>
  );
}
