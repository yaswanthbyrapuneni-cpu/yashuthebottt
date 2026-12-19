# CallIt — Expo frontend (prototype)

India's free social opinion & Prediction IQ network. This branch holds the full mobile frontend,
built in Expo SDK 58 (React Native 0.88) from the Stitch "CallIt Dark Editorial" design system.

> All crowd numbers, cities, leaderboards and brands are **sample data**. There is no backend yet —
> state lives in memory and resets when the app reloads.

## Run it

**On your phone (no setup):** open the Expo Snack link and scan the QR with Expo Go.

**Locally:**

```bash
npm install
npx expo start          # scan the QR with Expo Go (same Wi-Fi), or press a / i
npx expo start --tunnel # if your phone is on a different network
```

## Screens

| Area | Screen | File |
|---|---|---|
| Auth | Welcome → phone → OTP (demo: any 6 digits) → profile | `src/screens/OnboardingScreen.js` |
| Tab: Pulse | Daily swipe deck, Live banner, Brand Pulse, Trending | `src/screens/PulseHomeScreen.js` |
| | Live Pulse (simulated live crowd) | `src/screens/LivePulseScreen.js` |
| | Community debates + report flow | `src/screens/DebatesScreen.js` |
| | Question detail, city split, one-line takes | `src/screens/QuestionDetailScreen.js` |
| | Ask the Crowd (validation, resolution rule + source, preview) | `src/screens/AskCrowdScreen.js` |
| Tab: Calls | Prediction IQ stats, trend chart, mastery, call history | `src/screens/CallsScreen.js` |
| | I Called It 9:16 share card (image share, WhatsApp, caption) | `src/screens/ShareCardScreen.js` |
| Tab: Gangs | Weekly battle, my gangs, create/join, gang detail | `src/screens/GangsScreen.js` |
| Tab: Ranks | National / City / Friends / Weekly / Monthly + pinned "you" | `src/screens/RanksScreen.js` |
| Tab: Profile | Stats, progression, badges | `src/screens/ProfileScreen.js` |
| | Notifications (tap-through, inline gang invites) | `src/screens/NotificationsScreen.js` |
| | Settings + demo tools | `src/screens/SettingsScreen.js` |
| Team | Admin console: resolve YES/NO/Void with evidence, moderation, Brand Pulse | `src/screens/AdminScreen.js` |

## Try this demo loop

1. Pulse tab → pick **100% Sure** → swipe right (YES) on "Will India reach the final?"
2. Profile → ⚙ Settings → **Admin console** → Resolve → that question → YES → evidence `bcci.tv/match-centre`
3. Bell → "You nailed it" (+30 IQ) → opens your **I Called It** card → Share image

## Structure

```
App.js                 navigation (stack + custom 5-tab bar), fonts, providers
src/theme.js           design tokens (colours, type scale, radii, spacing, motion)
src/ui.js              primitives: Text, Button, Chip, Card, Badge, SplitBar, Sheet, Field, Toast…
src/components.js      CallPanel (locked calls), takes, city split, stat tiles
src/store.js           reducer: calls, IQ scoring, resolution, gangs, notifications, moderation
src/data.js            sample data
```

## Product rules baked in

- A call locks the moment it's made (choice + conviction); results stay hidden until you call.
- IQ: Hunch +18 / −6, 100% Sure +30 / −15. Opinion calls never affect IQ.
- Every public question needs a resolution rule + source and passes moderation first.
- YES-green / NO-coral are used only for calls and accuracy; LIVE is violet, streaks are amber.

## Next steps for production

Backend (auth with real OTP, calls API, resolution jobs), persistence, push notifications,
real images, analytics, and swapping sample data for live data.

## Expo Snack copy

`snack/App.js` is the same app bundled into a single file (generated with esbuild, packages kept external)
so Expo Snack can load it from one URL. Snack's package server can't build `react-native-screens` for SDK 58,
so the Snack copy swaps React Navigation for `snack-shims/react-navigation.js` (a small drop-in with the same API
subset). The real app keeps React Navigation. Edit the files in `src/`, then regenerate:

```bash
npx esbuild App.js --bundle --format=esm --packages=external --jsx=preserve --loader:.js=jsx \
  --alias:@react-navigation/native=./snack-shims/react-navigation.js \
  --alias:@react-navigation/native-stack=./snack-shims/react-navigation.js \
  --alias:@react-navigation/bottom-tabs=./snack-shims/react-navigation.js \
  --outfile=snack/App.js
```
