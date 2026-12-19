import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, space, radius, fonts, CATEGORIES } from '../theme';
import { T, Icon, Logo, Btn, Field, Chip, IconBtn, styles as s } from '../ui';
import { useStore } from '../store';
import { RANK_CITIES } from '../data';

function Dots({ step }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {[1, 2, 3].map((i) => <View key={i} style={{ height: 4, width: i === step ? 24 : 12, borderRadius: 2, backgroundColor: i <= step ? colors.primary : colors.borderStrong }} />)}
    </View>
  );
}

export default function OnboardingScreen() {
  const { state, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(30);
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [handleEdited, setHandleEdited] = useState(false);
  const [city, setCity] = useState('Bengaluru');
  const [interests, setInterests] = useState(['Cricket']);
  const otpRef = useRef(null);

  useEffect(() => {
    if (step !== 2) return undefined;
    setTimer(30);
    const id = setInterval(() => setTimer((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [step]);

  useEffect(() => {
    if (!handleEdited) setHandle(name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 14) + (name.trim() ? `_${city.slice(0, 3).toLowerCase()}` : ''));
  }, [name, city, handleEdited]);

  const phoneOk = /^[6-9]\d{9}$/.test(phone);
  const handleOk = /^[a-z0-9_]{3,20}$/.test(handle);
  const profileOk = name.trim().length >= 2 && handleOk && interests.length >= 2;

  const finish = (skip) => {
    dispatch({
      type: 'COMPLETE_ONBOARDING',
      user: skip ? {} : { name: name.trim(), handle, city, interests, phone },
    });
  };

  const toggleInterest = (c) => setInterests((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]));

  if (step === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={['#231B42', '#0E1222', colors.background]} locations={[0, 0.45, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 520 }} />
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: space.xl, paddingTop: insets.top + 56, paddingBottom: insets.bottom + space.xl, gap: space.xl }}>
          <Logo size={56} />
          <View style={{ gap: space.md }}>
            <T v="displayLg" style={{ fontSize: 44, lineHeight: 48 }}>Call it.{'\n'}Prove it.</T>
            <T v="bodyLg" c={colors.textSecondary}>India's free opinion and Prediction IQ network. Make sharp YES/NO calls on cricket, cinema, tech and everyday life. Money-free, always.</T>
          </View>
          <View style={{ gap: space.md }}>
            {[
              ['gesture-swipe-horizontal', 'Swipe today\u2019s India Pulse', '8 fresh calls every morning'],
              ['brain', 'Build your Prediction IQ', 'Only objectively resolved calls count'],
              ['account-group-outline', 'Battle with your gang', 'Weekly accuracy face-offs'],
            ].map(([icon, title, sub]) => (
              <View key={title} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
                <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={icon} size={20} color={colors.onPrimaryContainer} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="title">{title}</T>
                  <T v="bodySm" c={colors.textSecondary}>{sub}</T>
                </View>
              </View>
            ))}
          </View>
          <View style={{ marginTop: 'auto', gap: space.sm }}>
            <Btn title="Get started" size="lg" iconRight="arrow-right" onPress={() => setStep(1)} />
            <Btn title="Skip and explore the demo" variant="ghost" onPress={() => finish(true)} />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[s.rowBetween, { paddingTop: insets.top + space.md, paddingHorizontal: space.page, paddingBottom: space.md }]}>
        <IconBtn icon="arrow-left" label="Back" onPress={() => setStep(step - 1)} />
        <Dots step={step} />
        <View style={{ width: 36 }} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.xl, paddingBottom: insets.bottom + space.xl, gap: space.xl, flexGrow: 1 }}>
        {step === 1 ? (
          <>
            <View style={{ gap: space.sm }}>
              <T v="h1">What's your number?</T>
              <T v="body" c={colors.textSecondary}>We'll send a 6-digit code. One account per number keeps leaderboards fair.</T>
            </View>
            <Field label="Mobile number" prefix="+91" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" keyboardType="number-pad" autoFocus error={phone.length === 10 && !phoneOk ? 'Indian mobile numbers start with 6, 7, 8 or 9.' : null} hint="Demo build: no SMS is sent." />
            <View style={{ marginTop: 'auto' }}><Btn title="Send code" size="lg" disabled={!phoneOk} onPress={() => setStep(2)} /></View>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <View style={{ gap: space.sm }}>
              <T v="h1">Enter the code</T>
              <T v="body" c={colors.textSecondary}>Sent to +91 {phone.slice(0, 5)} {phone.slice(5)}. In this demo any 6 digits work.</T>
            </View>
            <Pressable onPress={() => otpRef.current && otpRef.current.focus()} style={{ flexDirection: 'row', gap: space.sm }}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={{ flex: 1, height: 56, borderRadius: radius.md, borderWidth: 1, borderColor: otp.length === i ? colors.primary : colors.border, backgroundColor: colors.surfaceCard, alignItems: 'center', justifyContent: 'center' }}>
                  <T v="h2" style={{ fontFamily: fonts.mono }}>{otp[i] || ''}</T>
                </View>
              ))}
            </Pressable>
            <TextInput ref={otpRef} value={otp} onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoFocus maxLength={6} textContentType="oneTimeCode" autoComplete="sms-otp" style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }} />
            <Pressable disabled={timer > 0} onPress={() => setTimer(30)}>
              <T v="label" c={timer > 0 ? colors.textSecondary : colors.onPrimaryContainer}>{timer > 0 ? `Resend code in 0:${String(timer).padStart(2, '0')}` : 'Resend code'}</T>
            </Pressable>
            <View style={{ marginTop: 'auto' }}><Btn title="Verify" size="lg" disabled={otp.length !== 6} onPress={() => setStep(3)} /></View>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <View style={{ gap: space.sm }}>
              <T v="h1">Set up your profile</T>
              <T v="body" c={colors.textSecondary}>Your city puts you on a local leaderboard. Pick at least 2 interests for your daily deck.</T>
            </View>
            <Field label="Your name" value={name} onChangeText={setName} placeholder="Aarav Sharma" autoCapitalize="words" />
            <Field label="CallIt handle" prefix="@" value={handle} onChangeText={(t) => { setHandleEdited(true); setHandle(t.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20)); }} placeholder="aarav_blr" autoCapitalize="none" error={handle && !handleOk ? '3–20 characters: letters, numbers, underscore.' : null} />
            <View style={{ gap: 6 }}>
              <T v="label" c={colors.onSurfaceSecondary}>City</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {RANK_CITIES.map((c) => <Chip key={c} label={c} small selected={city === c} onPress={() => setCity(c)} />)}
              </View>
            </View>
            <View style={{ gap: 6 }}>
              <T v="label" c={colors.onSurfaceSecondary}>Interests ({interests.length} picked)</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {CATEGORIES.map((c) => <Chip key={c} label={c} small icon={interests.includes(c) ? 'check' : undefined} selected={interests.includes(c)} onPress={() => toggleInterest(c)} />)}
              </View>
            </View>
            <View style={{ marginTop: 'auto' }}><Btn title="Start calling" size="lg" iconRight="arrow-right" disabled={!profileOk} onPress={() => finish(false)} /></View>
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
