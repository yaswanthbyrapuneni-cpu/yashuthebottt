import React, { useRef, useState } from 'react';
import { View, Share, Linking, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import { colors, space, radius, categoryArt } from '../theme';
import { T, Icon, Screen, Header, Logo, Badge, Btn, ChipRow, EmptyState, styles as s } from '../ui';
import { useStore, getStats, fmtK } from '../store';
import { convictionLabel } from '../components';

const TEMPLATES = [
  { value: 'minimal', label: 'Minimal dark' },
  { value: 'violet', label: 'Electric violet' },
  { value: 'midnight', label: 'Midnight' },
  { value: 'stadium', label: 'Category art' },
];

function bgFor(tpl, category) {
  if (tpl === 'violet') return ['#3B2A8C', '#231B42', '#120E24'];
  if (tpl === 'midnight') return ['#0B1220', '#14213D', '#231B42'];
  if (tpl === 'stadium') return (categoryArt[category] || categoryArt.Everyday).grad;
  return [colors.surfaceCard, colors.surfaceCard, colors.surfaceSecondary];
}

export default function ShareCardScreen({ navigation, route }) {
  const { state, dispatch } = useStore();
  const st = getStats(state);
  const [tpl, setTpl] = useState('minimal');
  const cardRef = useRef(null);

  const fallback = Object.entries(state.calls).map(([id, c]) => ({ q: state.questions.find((x) => x.id === id), c }))
    .find(({ q, c }) => q && q.status === 'resolved' && q.outcome === c.choice);
  const q = state.questions.find((x) => x.id === route.params?.qid) || fallback?.q;
  const call = q ? state.calls[q.id] : null;
  const valid = q && call && q.status === 'resolved' && q.outcome === call.choice;

  if (!valid) {
    return (
      <Screen header={<Header onBack={() => navigation.goBack()} title="I Called It" />}>
        <EmptyState icon="trophy-outline" title="No verified wins to share yet" body="Cards unlock only for calls that resolved in your favour, so every card is real." action="See open calls" onAction={() => navigation.navigate('Tabs', { screen: 'Calls', params: { tab: 'open' } })} />
      </Screen>
    );
  }

  const crowdRight = call.choice === 'YES' ? q.yesPct : 100 - q.yesPct;
  const caption = `I called it! "${q.headline}" → ${q.outcome}. Only ${crowdRight}% of ${fmtK(q.total)} callers got it right. My Prediction IQ: ${st.iq}. Call it. Prove it. #CallIt`;

  const shareImage = async () => {
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your I Called It card' });
      } else {
        await Share.share({ message: caption });
      }
    } catch (e) {
      dispatch({ type: 'TOAST', msg: Platform.OS === 'web' ? 'Image sharing works in the Expo Go app' : 'Couldn\u2019t create the image. Try again.' });
    }
  };

  const whatsapp = async () => {
    const url = `whatsapp://send?text=${encodeURIComponent(caption)}`;
    try {
      await Linking.openURL(url);
    } catch (e) { Share.share({ message: caption }).catch(() => {}); }
  };

  const copy = async () => {
    await Clipboard.setStringAsync(caption);
    dispatch({ type: 'TOAST', msg: 'Caption copied' });
  };

  return (
    <Screen header={<Header onBack={() => navigation.goBack()} title="I Called It" subtitle="9:16 story card" right={<Badge tone="yes" icon="check-decagram" label="Verified result" />} />}>
      <View style={{ alignItems: 'center' }}>
        <View ref={cardRef} collapsable={false} style={{ width: 300, aspectRatio: 9 / 16, borderRadius: radius.xxl, overflow: 'hidden', borderWidth: 1, borderColor: tpl === 'minimal' ? colors.border : colors.primary }}>
          <LinearGradient colors={bgFor(tpl, q.category)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, padding: space.xl, justifyContent: 'space-between' }}>
            <View style={s.rowBetween}>
              <View style={s.row}><Logo size={28} /><T v="title">CallIt</T></View>
              <Badge label={q.category} />
            </View>
            <View style={{ gap: space.md }}>
              <View style={s.row}>
                <Icon name="check-decagram" size={18} color={colors.yes} />
                <T v="mono" c={colors.yes} style={{ letterSpacing: 1.5 }}>I CALLED IT!</T>
              </View>
              <T v="h2" style={{ fontSize: 24, lineHeight: 30 }}>{q.headline}</T>
              <View style={{ flexDirection: 'row', gap: space.sm }}>
                <View style={cardBox}>
                  <T v="labelSm" c={colors.textSecondary}>My call</T>
                  <T v="h3" c={call.choice === 'YES' ? colors.yes : colors.no}>{call.choice}</T>
                  <T v="labelSm" c={colors.textSecondary}>{convictionLabel(call.conviction)}</T>
                </View>
                <View style={cardBox}>
                  <T v="labelSm" c={colors.textSecondary}>Final result</T>
                  <T v="h3">{q.outcome}{q.finalNote ? ` (${q.finalNote})` : ''}</T>
                  <T v="labelSm" c={colors.textSecondary}>Source verified</T>
                </View>
              </View>
              <View style={[cardBoxBase, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                <View style={{ flexShrink: 1 }}>
                  <T v="labelSm" c={colors.textSecondary}>Crowd who got it right</T>
                  <T v="mono">{crowdRight}% of {fmtK(q.total)} (sample)</T>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <T v="labelSm" c={colors.textSecondary}>My IQ</T>
                  <T v="mono" c={colors.onPrimaryContainer}>{st.iq}</T>
                </View>
              </View>
            </View>
            <View style={[s.rowBetween, { paddingTop: space.md, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' }]}>
              <T v="mono" c={colors.textSecondary} style={{ fontSize: 12 }}>@{state.user.handle}</T>
              <T v="labelSm" c={colors.textSecondary}>Call it. Prove it.</T>
            </View>
          </LinearGradient>
        </View>
      </View>

      <View style={{ gap: space.sm }}>
        <T v="label" c={colors.textSecondary}>Card style</T>
        <ChipRow items={TEMPLATES} value={tpl} onChange={setTpl} small />
      </View>

      <View style={{ gap: space.md }}>
        <Btn title="Share image" icon="image-outline" size="lg" onPress={shareImage} />
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Btn title="WhatsApp" icon="whatsapp" variant="secondary" full onPress={whatsapp} />
          <Btn title="Copy caption" icon="content-copy" variant="secondary" full onPress={copy} />
        </View>
        <T v="bodySm" c={colors.textSecondary} style={{ textAlign: 'center' }}>Share image opens your phone's share sheet, so you can post it to Instagram Stories or save it.</T>
      </View>
    </Screen>
  );
}

const cardBoxBase = { padding: space.md, borderRadius: radius.md, backgroundColor: 'rgba(8,12,21,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', gap: 2 };
const cardBox = { ...cardBoxBase, flex: 1 };
