import React, { useEffect, useRef } from 'react';
import {
  View, Text, Pressable, ScrollView, StyleSheet, Animated, Modal, TextInput,
  KeyboardAvoidingView, Platform, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, radius, space, type, categoryArt, motion } from './theme';

// ---------- haptics ----------
let hapticsOn = true;
export const setHapticsEnabled = (v) => { hapticsOn = v; };
export function haptic(kind = 'light') {
  if (!hapticsOn || Platform.OS === 'web') return;
  try {
    if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === 'warning') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    else if (kind === 'select') Haptics.selectionAsync();
    else Haptics.impactAsync(kind === 'heavy' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  } catch (e) { /* no-op */ }
}

// ---------- text & icons ----------
export function T({ v = 'body', c = colors.onSurface, style, children, ...rest }) {
  return <Text style={[type[v], { color: c }, style]} {...rest}>{children}</Text>;
}

export function Icon({ name, size = 18, color = colors.onSurface, style }) {
  return <MaterialCommunityIcons name={name} size={size} color={color} style={style} />;
}

// ---------- layout ----------
export const TAB_BAR_HEIGHT = 64;

export function Screen({ header, children, scroll = true, tabBar = false, contentStyle, scrollRef, scrollEnabled = true, footer }) {
  const insets = useSafeAreaInsets();
  // the tab bar sits in layout flow, so tab screens only need breathing room
  const bottomPad = (tabBar ? 0 : insets.bottom) + space.xl;
  return (
    <View style={styles.screen}>
      {header}
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          scrollEnabled={scrollEnabled}
          contentContainerStyle={[{ padding: space.page, paddingBottom: bottomPad + (footer ? 72 : 0), gap: space.xl }, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingBottom: bottomPad }, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={[styles.footer, { paddingBottom: (tabBar ? 0 : insets.bottom) + space.md }]}>{footer}</View> : null}
    </View>
  );
}

export function Header({ title, subtitle, onBack, left, right, logo }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
      <View style={styles.headerLeft}>
        {onBack ? <IconBtn icon="arrow-left" onPress={onBack} label="Back" /> : null}
        {logo ? <Logo /> : null}
        {left}
        <View style={{ flexShrink: 1 }}>
          {title ? <T v="title" numberOfLines={1} style={{ fontSize: 18, lineHeight: 22 }}>{title}</T> : null}
          {subtitle ? <T v="bodySm" c={colors.textSecondary} numberOfLines={2}>{subtitle}</T> : null}
        </View>
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
}

export function Logo({ size = 32 }) {
  return (
    <View style={{ width: size, height: size, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
      <T v="title" c={colors.onPrimary} style={{ fontSize: size * 0.5, lineHeight: size * 0.62, fontFamily: 'Inter_800ExtraBold' }}>C</T>
    </View>
  );
}

export function IconBtn({ icon, onPress, label, badge, size = 36, tone = 'default' }) {
  const bg = tone === 'primary' ? colors.primaryContainer : colors.surfaceCard;
  return (
    <Pressable
      onPress={() => { haptic('select'); onPress && onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: 1, borderColor: pressed ? colors.borderStrong : colors.border, alignItems: 'center', justifyContent: 'center' }]}
    >
      <Icon name={icon} size={size * 0.5} color={tone === 'primary' ? colors.onPrimaryContainer : colors.onSurface} />
      {badge ? <View style={styles.badgeDot}>{typeof badge === 'number' ? <T v="monoSm" c={colors.onPrimary} style={{ fontSize: 10, lineHeight: 12 }}>{badge > 9 ? '9+' : badge}</T> : null}</View> : null}
    </Pressable>
  );
}

// ---------- buttons ----------
const BTN = {
  primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
  yes: { bg: colors.yes, fg: colors.onYes, border: colors.yes },
  no: { bg: colors.no, fg: colors.onNo, border: colors.no },
  yesSoft: { bg: colors.yesContainer, fg: colors.onYesContainer, border: colors.yes },
  noSoft: { bg: colors.noContainer, fg: colors.onNoContainer, border: colors.no },
  secondary: { bg: colors.surfaceCard, fg: colors.onSurface, border: colors.border },
  ghost: { bg: 'transparent', fg: colors.textSecondary, border: 'transparent' },
  tonal: { bg: colors.primaryContainer, fg: colors.onPrimaryContainer, border: colors.primary },
};

export function Btn({ title, onPress, variant = 'primary', icon, iconRight, size = 'md', disabled, style, full, haptics = 'light' }) {
  const v = BTN[variant];
  const pad = size === 'sm' ? { paddingVertical: 8, paddingHorizontal: 12 } : size === 'lg' ? { paddingVertical: 16, paddingHorizontal: 20 } : { paddingVertical: 12, paddingHorizontal: 16 };
  const scale = useRef(new Animated.Value(1)).current;
  const to = (val) => Animated.timing(scale, { toValue: val, duration: motion.stateChange, useNativeDriver: Platform.OS !== 'web' }).start();
  return (
    <Animated.View style={[{ transform: [{ scale }] }, full && { flex: 1 }, style]}>
      <Pressable
        disabled={disabled}
        onPressIn={() => to(0.97)}
        onPressOut={() => to(1)}
        onPress={() => { if (haptics) haptic(haptics); onPress && onPress(); }}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        style={[styles.btn, pad, { backgroundColor: v.bg, borderColor: v.border, opacity: disabled ? 0.45 : 1 }]}
      >
        {icon ? <Icon name={icon} size={size === 'sm' ? 15 : 18} color={v.fg} /> : null}
        <T v={size === 'sm' ? 'label' : 'labelLg'} c={v.fg} numberOfLines={1}>{title}</T>
        {iconRight ? <Icon name={iconRight} size={size === 'sm' ? 15 : 18} color={v.fg} /> : null}
      </Pressable>
    </Animated.View>
  );
}

// ---------- chips, badges ----------
export function Chip({ label, selected, onPress, icon, small }) {
  return (
    <Pressable
      onPress={() => { haptic('select'); onPress && onPress(); }}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, small && { paddingVertical: 5, paddingHorizontal: 12 }, selected ? { backgroundColor: colors.primary, borderColor: colors.primary } : null]}
    >
      {icon ? <Icon name={icon} size={14} color={selected ? colors.onPrimary : colors.textSecondary} /> : null}
      <T v={small ? 'labelSm' : 'label'} c={selected ? colors.onPrimary : colors.textSecondary} numberOfLines={1}>{label}</T>
    </Pressable>
  );
}

export function ChipRow({ items, value, onChange, small }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingRight: space.page }}>
      {items.map((it) => {
        const key = typeof it === 'string' ? it : it.value;
        const label = typeof it === 'string' ? it : it.label;
        return <Chip key={key} label={label} small={small} selected={value === key} onPress={() => onChange(key)} />;
      })}
    </ScrollView>
  );
}

const BADGE = {
  primary: [colors.primaryContainer, colors.onPrimaryContainer],
  yes: [colors.yesContainer, colors.onYesContainer],
  no: [colors.noContainer, colors.onNoContainer],
  neutral: [colors.surfaceElevated, colors.onSurfaceSecondary],
  warning: [colors.warningContainer, colors.warning],
  solid: [colors.primary, colors.onPrimary],
};

export function Badge({ label, tone = 'primary', icon, mono, style }) {
  const [bg, fg] = BADGE[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      {icon ? <Icon name={icon} size={12} color={fg} /> : null}
      <T v={mono ? 'monoSm' : 'labelSm'} c={fg} numberOfLines={1}>{label}</T>
    </View>
  );
}

// LIVE uses violet + a pulsing dot so coral stays reserved for NO
export function LiveBadge({ label = 'LIVE' }) {
  return (
    <View style={[styles.badge, { backgroundColor: colors.primary }]}>
      <PulseDot color={colors.onPrimary} />
      <T v="labelSm" c={colors.onPrimary}>{label}</T>
    </View>
  );
}

export function PulseDot({ color = colors.primary, size = 6 }) {
  const a = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(a, { toValue: 0.3, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [a]);
  return <Animated.View style={{ width: size, height: size, borderRadius: size, backgroundColor: color, opacity: a }} />;
}

export function MonoPill({ label, style }) {
  return (
    <View style={[styles.monoPill, style]}>
      <T v="mono" style={{ fontSize: 12 }}>{label}</T>
    </View>
  );
}

// ---------- surfaces ----------
export function Card({ children, style, onPress, tone = 'card', padded = true }) {
  const bg = tone === 'secondary' ? colors.surfaceSecondary : tone === 'elevated' ? colors.surfaceElevated : colors.surfaceCard;
  const base = [styles.card, { backgroundColor: bg }, padded && { padding: space.lg }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={() => { haptic('select'); onPress(); }} style={({ pressed }) => [...base, pressed && { borderColor: colors.borderStrong }]}>
      {children}
    </Pressable>
  );
}

export function Media({ category = 'Cricket', height = 150, children, style }) {
  const art = categoryArt[category] || categoryArt.Everyday;
  return (
    <View style={[{ height, overflow: 'hidden' }, style]}>
      <LinearGradient colors={art.grad} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.mediaGlowA} />
      <View style={styles.mediaGlowB} />
      <Icon name={art.icon} size={height * 0.78} color="rgba(255,255,255,0.06)" style={{ position: 'absolute', right: -height * 0.08, bottom: -height * 0.14 }} />
      <LinearGradient colors={['transparent', 'rgba(23,29,43,0.0)', colors.surfaceCard]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

const AV_COLORS = ['#3B2F6B', '#1F4A5A', '#4A2E3E', '#2F4A2E', '#4A3F22', '#26344F', '#3F2A4F'];
export function Avatar({ handle = '?', size = 40, ring }) {
  const clean = handle.replace('@', '');
  let h = 0; for (let i = 0; i < clean.length; i += 1) h = (h * 31 + clean.charCodeAt(i)) % 997;
  const bg = AV_COLORS[h % AV_COLORS.length];
  const initials = clean.charAt(0).toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: ring ? 2 : 1, borderColor: ring || colors.border }}>
      <T v="labelLg" c="#F3F4F6" style={{ fontSize: size * 0.42, lineHeight: size * 0.5, fontFamily: 'Inter_700Bold' }}>{initials}</T>
    </View>
  );
}

// ---------- data viz ----------
export function SplitBar({ yes, animate = true, height = 12, showLabels = true, big = false }) {
  const anim = useRef(new Animated.Value(animate ? 0 : 1)).current;
  useEffect(() => {
    if (!animate) return;
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: motion.surfaceEnter * 2, easing: Easing.bezier(0.2, 0, 0, 1), useNativeDriver: false }).start();
  }, [animate, anim]);
  const yesW = anim.interpolate({ inputRange: [0, 1], outputRange: ['50%', `${yes}%`] });
  return (
    <View style={{ gap: 6 }}>
      {showLabels ? (
        <View style={styles.rowBetween}>
          <T v={big ? 'h3' : 'mono'} c={colors.yes} style={{ fontVariant: ['tabular-nums'] }}>{yes}% YES</T>
          <T v={big ? 'h3' : 'mono'} c={colors.no} style={{ fontVariant: ['tabular-nums'] }}>{100 - yes}% NO</T>
        </View>
      ) : null}
      <View style={{ height, borderRadius: height, overflow: 'hidden', flexDirection: 'row', backgroundColor: colors.no }}>
        <Animated.View style={{ width: yesW, backgroundColor: colors.yes, borderRightWidth: 2, borderColor: colors.surfaceCard }} />
      </View>
    </View>
  );
}

export function ProgressBar({ value, color = colors.primary, height = 8, track = colors.surfaceSecondary }) {
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, value))}%`, height, borderRadius: height, backgroundColor: color }} />
    </View>
  );
}

// ---------- misc ----------
export function SectionTitle({ title, subtitle, action, onAction }) {
  return (
    <View style={[styles.rowBetween, { alignItems: 'flex-end' }]}>
      <View style={{ flexShrink: 1 }}>
        <T v="h3">{title}</T>
        {subtitle ? <T v="bodySm" c={colors.textSecondary}>{subtitle}</T> : null}
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}><T v="label" c={colors.onPrimaryContainer}>{action}</T></Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({ icon = 'weather-night', title, body, action, onAction }) {
  return (
    <Card style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.xl }}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={24} color={colors.onPrimaryContainer} />
      </View>
      <T v="title" style={{ textAlign: 'center' }}>{title}</T>
      {body ? <T v="bodySm" c={colors.textSecondary} style={{ textAlign: 'center' }}>{body}</T> : null}
      {action ? <Btn title={action} onPress={onAction} variant="tonal" size="sm" style={{ marginTop: space.sm }} /> : null}
    </Card>
  );
}

export function Divider({ style }) {
  return <View style={[{ height: 1, backgroundColor: colors.border }, style]} />;
}

export function Segmented({ options, value, onChange, disabled }) {
  return (
    <View style={[styles.segmented, disabled && { opacity: 0.7 }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            disabled={disabled}
            onPress={() => { haptic('select'); onChange(o.value); }}
            accessibilityRole="button"
            accessibilityState={{ selected: on, disabled: !!disabled }}
            style={[styles.segItem, on && { backgroundColor: colors.surfaceElevated }]}
          >
            {o.icon ? <Icon name={o.icon} size={15} color={on ? colors.onSurface : colors.textSecondary} /> : null}
            <T v="label" c={on ? colors.onSurface : colors.textSecondary} numberOfLines={1}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Sheet({ visible, onClose, title, subtitle, children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
          <View style={styles.grabber} />
          <View style={[styles.rowBetween, { alignItems: 'flex-start' }]}>
            <View style={{ flexShrink: 1, gap: 2 }}>
              <T v="h3">{title}</T>
              {subtitle ? <T v="bodySm" c={colors.textSecondary}>{subtitle}</T> : null}
            </View>
            <IconBtn icon="close" onPress={onClose} label="Close" size={32} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: space.lg, paddingTop: space.lg }} style={{ maxHeight: 560 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Field({ label, value, onChangeText, placeholder, multiline, max, error, hint, prefix, keyboardType, autoCapitalize, autoFocus, maxLength }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <View style={styles.rowBetween}>
          <T v="label" c={colors.onSurfaceSecondary}>{label}</T>
          {max ? <T v="monoSm" c={value.length > max ? colors.no : colors.textSecondary}>{value.length}/{max}</T> : null}
        </View>
      ) : null}
      <View style={[styles.input, multiline && { minHeight: 88, alignItems: 'flex-start' }, error && { borderColor: colors.no }]}>
        {prefix ? <T v="body" c={colors.textSecondary} style={{ marginRight: 8 }}>{prefix}</T> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          multiline={multiline}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoFocus={autoFocus}
          maxLength={maxLength}
          selectionColor={colors.primary}
          style={[type.body, { color: colors.onSurface, flex: 1, paddingVertical: Platform.OS === 'web' ? 4 : 0, textAlignVertical: multiline ? 'top' : 'center', outlineStyle: 'none' }]}
        />
      </View>
      {error ? <T v="bodySm" c={colors.onNoContainer}>{error}</T> : hint ? <T v="bodySm" c={colors.textSecondary}>{hint}</T> : null}
    </View>
  );
}

export function Toast({ toast }) {
  const insets = useSafeAreaInsets();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (toast) {
      a.setValue(0);
      Animated.timing(a, { toValue: 1, duration: motion.surfaceEnter, useNativeDriver: Platform.OS !== 'web' }).start();
    }
  }, [toast, a]);
  if (!toast) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.toast, { bottom: insets.bottom + TAB_BAR_HEIGHT + 16, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
      <Icon name="check-circle-outline" size={18} color={colors.onPrimaryContainer} />
      <T v="labelLg" c={colors.onSurface} style={{ flexShrink: 1 }}>{toast.msg}</T>
    </Animated.View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, paddingHorizontal: space.page, paddingBottom: space.md, backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexShrink: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.page, paddingTop: space.md, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
  badgeDot: { position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, paddingHorizontal: 3, borderRadius: 9, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.background },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: radius.md, borderWidth: 1 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.full, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.full, alignSelf: 'flex-start' },
  monoPill: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: 'rgba(17,24,39,0.9)', borderWidth: 1, borderColor: colors.border },
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  mediaGlowA: { position: 'absolute', width: 220, height: 220, borderRadius: 110, top: -110, left: -40, backgroundColor: 'rgba(124,92,255,0.10)' },
  mediaGlowB: { position: 'absolute', width: 160, height: 160, borderRadius: 80, top: -60, right: 30, backgroundColor: 'rgba(255,255,255,0.04)' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  segmented: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border },
  segItem: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, paddingHorizontal: 8, borderRadius: radius.sm },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: { marginTop: 'auto', backgroundColor: colors.surfaceSecondary, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space.page, paddingTop: space.sm },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, marginBottom: space.md },
  input: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 11 },
  toast: { position: 'absolute', left: space.page, right: space.page, flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.primary },
});
