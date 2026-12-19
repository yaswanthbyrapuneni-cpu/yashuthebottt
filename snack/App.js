// App.js
import React19, { useEffect as useEffect7 } from "react";
import { View as View18, Pressable as Pressable9, ActivityIndicator } from "react-native";

// snack-shims/react-navigation.js
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
  Children,
  isValidElement,
  Fragment
} from "react";
import { View, Animated, Dimensions, BackHandler, Platform, StyleSheet, Easing } from "react-native";
var DarkTheme = {
  dark: true,
  colors: { primary: "#7C5CFF", background: "#080C15", card: "#111827", text: "#FFFFFF", border: "#262D3D", notification: "#7C5CFF" },
  fonts: {}
};
var NavCtx = createContext(null);
function flattenScreens(children) {
  const out = [];
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    if (c.type === Fragment) {
      out.push(...flattenScreens(c.props.children));
      return;
    }
    out.push(c.props);
  });
  return out;
}
function NavigationContainer({ children }) {
  return <View style={{ flex: 1 }}>{children}</View>;
}
function useFocusEffect(effect) {
  useEffect(() => effect(), [effect]);
}
var seq = 0;
var mk = (name, params) => ({ key: `${name}-${++seq}`, name, params });
var native = Platform.OS !== "web";
function StackCard({ animation, first, children, top, visible, onSettled }) {
  const width = Dimensions.get("window").width;
  const height = Dimensions.get("window").height;
  const a = useRef(new Animated.Value(first ? 1 : 0)).current;
  useEffect(() => {
    if (!first) Animated.timing(a, { toValue: 1, duration: 260, easing: Easing.bezier(0.2, 0, 0, 1), useNativeDriver: native }).start(() => onSettled && onSettled());
    else if (onSettled) onSettled();
  }, [a, first]);
  let anim = { transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [width, 0] }) }] };
  if (animation === "fade") anim = { opacity: a };
  if (animation === "slide_from_bottom") anim = { transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }] };
  return <Animated.View pointerEvents={top ? "auto" : "none"} style={[StyleSheet.absoluteFill, { display: visible ? "flex" : "none" }, anim]}>
      {children}
    </Animated.View>;
}
function createNativeStackNavigator() {
  function Screen2() {
    return null;
  }
  function Navigator({ children, screenOptions = {} }) {
    const screens = flattenScreens(children);
    const names = screens.map((s) => s.name);
    const namesKey = names.join("|");
    const [stack, setStack] = useState(() => [mk(names[0])]);
    const [settled, setSettled] = useState(null);
    const tabsRef = useRef(null);
    useEffect(() => {
      setStack((prev) => prev.every((r) => names.includes(r.name)) ? prev : [mk(names[0])]);
    }, [namesKey]);
    const ctrl = useMemo(() => {
      const switchTabs = (name, params) => tabsRef.current && tabsRef.current.switchTab(name, params);
      const api = {
        navigate(name, params) {
          const tabs = tabsRef.current;
          if (tabs && tabs.names.includes(name)) {
            setStack((prev) => prev.slice(0, 1));
            switchTabs(name, params);
            return;
          }
          setStack((prev) => {
            const i = prev.findIndex((r) => r.name === name);
            if (i >= 0) {
              const next = prev.slice(0, i + 1);
              if (params && !params.screen) next[i] = { ...next[i], params };
              return next;
            }
            return [...prev, mk(name, params)];
          });
          if (params && params.screen) switchTabs(params.screen, params.params);
        },
        goBack() {
          setStack((prev) => prev.length > 1 ? prev.slice(0, -1) : prev);
        },
        replace(name, params) {
          setStack((prev) => [...prev.slice(0, -1), mk(name, params)]);
        },
        canGoBack: () => true,
        emit: () => ({ defaultPrevented: false }),
        registerTabs(t2) {
          tabsRef.current = t2;
        }
      };
      return api;
    }, []);
    const stackRef = useRef(stack);
    stackRef.current = stack;
    useEffect(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (stackRef.current.length > 1) {
          ctrl.goBack();
          return true;
        }
        return false;
      });
      return () => sub.remove();
    }, [ctrl]);
    return <NavCtx.Provider value={ctrl}>
        <View style={[{ flex: 1 }, screenOptions.contentStyle]}>
          {stack.map((route, i) => {
      const def = screens.find((s) => s.name === route.name);
      if (!def) return null;
      const Comp = def.component;
      const animation = def.options && def.options.animation || screenOptions.animation || "slide_from_right";
      const top = i === stack.length - 1;
      const topKey = stack[stack.length - 1].key;
      const visible = top || i === stack.length - 2 && settled !== topKey;
      return <StackCard key={route.key} first={i === 0} animation={animation} top={top} visible={visible} onSettled={top ? () => setSettled(route.key) : void 0}>
                <View style={[{ flex: 1 }, screenOptions.contentStyle]}>
                  <Comp navigation={ctrl} route={route} />
                </View>
              </StackCard>;
    })}
        </View>
      </NavCtx.Provider>;
  }
  return { Navigator, Screen: Screen2 };
}
function createBottomTabNavigator() {
  function Screen2() {
    return null;
  }
  function Navigator({ children, tabBar, screenOptions = {} }) {
    const screens = flattenScreens(children);
    const names = screens.map((s) => s.name);
    const namesKey = names.join("|");
    const root = useContext(NavCtx);
    const [index, setIndex] = useState(0);
    const [params, setParams] = useState({});
    const [visited, setVisited] = useState({ 0: true });
    const switchTab = useCallback((name, p) => {
      const i = names.indexOf(name);
      if (i < 0) return;
      setIndex(i);
      setVisited((v) => ({ ...v, [i]: true }));
      if (p !== void 0) setParams((prev) => ({ ...prev, [name]: p }));
    }, [namesKey]);
    useEffect(() => {
      root.registerTabs({ names, switchTab });
      return () => root.registerTabs(null);
    }, [root, switchTab]);
    const routes = names.map((n) => ({ key: `tab-${n}`, name: n, params: params[n] }));
    const tabNav = useMemo(() => ({ ...root, navigate: (name, p) => root.navigate(name, p), emit: () => ({ defaultPrevented: false }) }), [root]);
    return <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {screens.map((s, i) => visited[i] ? <View key={s.name} style={[StyleSheet.absoluteFill, screenOptions.sceneStyle, { display: i === index ? "flex" : "none" }]}>
              <s.component navigation={tabNav} route={routes[i]} />
            </View> : null)}
        </View>
        {tabBar ? tabBar({ state: { index, routes }, navigation: tabNav, descriptors: {} }) : null}
      </View>;
  }
  return { Navigator, Screen: Screen2 };
}

// App.js
import { SafeAreaProvider, useSafeAreaInsets as useSafeAreaInsets4 } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from "@expo-google-fonts/inter";
import { JetBrainsMono_600SemiBold } from "@expo-google-fonts/jetbrains-mono";

// src/theme.js
var colors = {
  primary: "#7C5CFF",
  onPrimary: "#0C0C0C",
  primaryContainer: "#231B42",
  onPrimaryContainer: "#E0D8FF",
  // YES / NO are reserved for calls only (and verified accuracy for YES)
  yes: "#10B981",
  onYes: "#042F2E",
  yesContainer: "#0B2922",
  onYesContainer: "#6EE7B7",
  no: "#F43F5E",
  onNo: "#1E1E1E",
  noContainer: "#2E121B",
  onNoContainer: "#FDA4AF",
  background: "#080C15",
  surface: "#080C15",
  surfaceSecondary: "#111827",
  surfaceCard: "#171D2B",
  surfaceElevated: "#1E2638",
  onSurface: "#FFFFFF",
  onSurfaceSecondary: "#E5E7EB",
  textSecondary: "#9CA3AF",
  textMuted: "#6B7280",
  border: "#262D3D",
  borderStrong: "#374151",
  // Streaks / warnings (amber) — used instead of YES-green for streak flames
  warning: "#F59E0B",
  onWarning: "#111827",
  warningContainer: "#2B2110"
};
var radius = { sm: 6, base: 10, md: 12, lg: 16, xl: 20, xxl: 24, full: 9999 };
var space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, section: 28, page: 16 };
var fonts = {
  regular: "Inter_400Regular",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extrabold: "Inter_800ExtraBold",
  mono: "JetBrainsMono_600SemiBold"
};
var tab = { fontVariant: ["tabular-nums"] };
var type = {
  displayLg: { fontFamily: fonts.extrabold, fontSize: 40, lineHeight: 46, letterSpacing: -0.75, ...tab },
  display: { fontFamily: fonts.extrabold, fontSize: 30, lineHeight: 36, letterSpacing: -0.5, ...tab },
  h1: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  h2: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  h3: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  title: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  bodyLg: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  bodySm: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  labelLg: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18, letterSpacing: 0.1 },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  labelSm: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.3 },
  mono: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18, ...tab },
  monoSm: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, ...tab }
};
var motion = { stateChange: 120, surfaceEnter: 240, surfaceExit: 160 };
var categoryArt = {
  Cricket: { icon: "cricket", grad: ["#0E2A3B", "#0B1726", "#080C15"] },
  Cinema: { icon: "movie-open-outline", grad: ["#2B1745", "#170F2B", "#080C15"] },
  Tech: { icon: "chip", grad: ["#10284A", "#0D1A33", "#080C15"] },
  "Hot Takes": { icon: "fire", grad: ["#3A2210", "#21160D", "#080C15"] },
  Everyday: { icon: "coffee-outline", grad: ["#25303F", "#161D29", "#080C15"] },
  City: { icon: "city-variant-outline", grad: ["#1D2B3A", "#121B27", "#080C15"] }
};
var CATEGORIES = ["Cricket", "Cinema", "Tech", "Hot Takes", "Everyday"];

// src/store.js
import React2, { createContext as createContext2, useContext as useContext2, useMemo as useMemo2, useReducer, useEffect as useEffect2 } from "react";

// src/data.js
var DAILY_DONE_BEFORE = 2;
var baseUser = {
  name: "Aarav Sharma",
  handle: "aarav_blr",
  city: "Bengaluru",
  id: "CI-88412",
  phone: "",
  interests: ["Cricket", "Tech", "Cinema"]
};
var baseStats = { iq: 1420, resolved: 68, correct: 52, streak: 14, freezes: 2, iqThisWeek: 42 };
var accuracyTrend = [
  { label: "W1", value: 68.2 },
  { label: "W2", value: 70.1 },
  { label: "W3", value: 69.4 },
  { label: "W4", value: 72.8 },
  { label: "W5", value: 74 },
  { label: "Now", value: 76.5 }
];
var mastery = [
  { cat: "Cricket", title: "Cricket Expert", correct: 23, total: 28 },
  { cat: "Cinema", title: "Cinema Critic", correct: 12, total: 16 },
  { cat: "Tech", title: "Tech Insider", correct: 11, total: 14 },
  { cat: "Everyday", title: "Everyday Observer", correct: 6, total: 10 }
];
var levels = ["Observer", "Sharp Mind", "Trendspotter", "Master Forecaster"];
var t = (id, user, text, up) => ({ id, user, text, up });
var initialQuestions = [
  // ---------- Daily deck ----------
  {
    id: "d1",
    kind: "daily",
    category: "Cricket",
    headline: "Will India reach the final?",
    desc: "Wankhede knockout under lights. Closes before the toss at 7:00 PM IST.",
    yesPct: 74,
    total: 34820,
    closes: "Today, 7:00 PM",
    cities: [["Mumbai", 81], ["Bengaluru", 72], ["Hyderabad", 76]],
    resolution: { rule: "YES if India win the semi-final (incl. super over).", source: "bcci.tv/match-centre" },
    takes: [t("d1a", "ananya_hyd", "Middle-order spin will seal it after the powerplay.", 142), t("d1b", "rohan_mum", "Dew at Wankhede makes chasing a cheat code. Toss decides it.", 97)],
    status: "open"
  },
  {
    id: "d2",
    kind: "daily",
    category: "Cinema",
    headline: "Will the big Sankranti release cross \u20B9500 Cr worldwide in 10 days?",
    desc: "Pan-India action sequel opens on 6,200 screens this Friday.",
    yesPct: 63,
    total: 28410,
    closes: "Fri, 9:00 AM",
    cities: [["Hyderabad", 84], ["Chennai", 68], ["Delhi", 49]],
    resolution: { rule: "YES if producer-verified worldwide gross \u2265 \u20B9500 Cr by day 10.", source: "Official producer handle" },
    takes: [t("d2a", "divya_hyd", "Telugu states alone will do half of it. Easy YES.", 88), t("d2b", "kabir_del", "Hindi belt is tired of sequels. Watch the Monday drop.", 54)],
    status: "open"
  },
  {
    id: "d3",
    kind: "daily",
    category: "Tech",
    headline: "Will an Indian AI startup hit a $1B valuation in 2027?",
    desc: "Voice-first regional LLMs are raising record rounds in Bengaluru.",
    yesPct: 82,
    total: 19950,
    closes: "Sun, 11:59 PM",
    cities: [["Bengaluru", 88], ["Mumbai", 79], ["Visakhapatnam", 77]],
    resolution: { rule: "YES if a priced round values an India-HQ AI startup at \u2265 $1B in 2027.", source: "Company press release" },
    takes: [t("d3a", "karthik_vsk", "Indic voice is the wedge. Someone gets there by Q3.", 121), t("d3b", "nikhil_blr", "Valuations need revenue now. 2028 more likely.", 40)],
    status: "open"
  },
  {
    id: "d4",
    kind: "daily",
    category: "Hot Takes",
    headline: "Is filter coffee better than cold brew?",
    desc: "Eternal South vs metro caf\xE9 debate. Settling this once and for all.",
    yesPct: 69,
    total: 41200,
    closes: "Opinion \xB7 no resolution",
    cities: [["Chennai", 92], ["Bengaluru", 78], ["Mumbai", 51]],
    resolution: { rule: "Opinion call \u2014 shows the crowd split, does not affect Prediction IQ.", source: "\u2014" },
    opinion: true,
    takes: [t("d4a", "meera_chn", "Decoction at 6 AM > anything in a plastic cup.", 210), t("d4b", "priya_mum", "Cold brew in Mumbai humidity is survival, not a trend.", 133)],
    status: "open"
  },
  {
    id: "d5",
    kind: "daily",
    category: "Everyday",
    headline: "Will Namma Metro Yellow Line run every 10 minutes by March?",
    desc: "More trains are arriving in batches. Current frequency is about 25 minutes.",
    yesPct: 41,
    total: 15230,
    closes: "Mar 1, 9:00 AM",
    cities: [["Bengaluru", 38], ["Mumbai", 47], ["Delhi", 45]],
    resolution: { rule: "YES if BMRCL publishes \u2264 10-min peak headway by 31 Mar.", source: "bmrc.co.in" },
    takes: [t("d5a", "nikhil_blr", "Trains arrive, signalling approval doesn\u2019t. NO.", 77), t("d5b", "arjun_blr", "Silk Board folks deserve this. Manifesting YES.", 61)],
    status: "open"
  },
  {
    id: "d6",
    kind: "daily",
    category: "Cricket",
    headline: "Will a spinner be Player of the Match in the final?",
    desc: "Slow, dry surface expected. Both sides carry three spin options.",
    yesPct: 57,
    total: 12780,
    closes: "Sun, 7:00 PM",
    cities: [["Chennai", 66], ["Mumbai", 52], ["Hyderabad", 58]],
    resolution: { rule: "YES if the official Player of the Match is a specialist spinner.", source: "bcci.tv" },
    takes: [t("d6a", "rohan_mum", "Death overs decide finals. Pacer gets it.", 45), t("d6b", "ananya_hyd", "Three wickets in the middle overs = POTM. Spinner.", 52)],
    status: "open"
  },
  // ---------- Brand Pulse ----------
  {
    id: "b1",
    kind: "brand",
    category: "Tech",
    sponsor: "Nimbus Phones",
    headline: "Will transparent-back phones go mainstream in India by 2027?",
    desc: "Call to see how Bengaluru and Delhi techies split on design-first phones.",
    yesPct: 62,
    total: 12400,
    cities: [["Bengaluru", 68], ["Delhi", 57], ["Mumbai", 60]],
    takes: [],
    status: "open",
    opinion: true
  },
  // ---------- Community debates ----------
  {
    id: "db1",
    kind: "debate",
    category: "Hot Takes",
    author: "rohan_mum",
    age: "3h",
    headline: "Is working from home better than office work?",
    desc: "Hybrid mandates are back across Bengaluru and Pune tech parks.",
    yesPct: 79,
    total: 19120,
    cities: [["Bengaluru", 86], ["Pune", 81], ["Mumbai", 72]],
    takes: [t("db1a", "aarav_blr", "Saves 2 hours of Silk Board traffic every single day.", 318), t("db1b", "kabir_del", "Juniors learn nothing on mute. Office wins for year one.", 144)],
    status: "open",
    opinion: true,
    comments: 84
  },
  {
    id: "db2",
    kind: "debate",
    category: "Cinema",
    author: "ananya_hyd",
    age: "6h",
    headline: "Are 8-episode OTT thrillers better than 3-hour theatricals?",
    desc: "Streaming budgets are rising while theatrical windows shrink.",
    yesPct: 64,
    total: 11450,
    cities: [["Hyderabad", 58], ["Mumbai", 71], ["Delhi", 66]],
    takes: [t("db2a", "divya_hyd", "Interval biryani is part of the movie. Theatre wins.", 201)],
    status: "open",
    opinion: true,
    comments: 42
  },
  {
    id: "db3",
    kind: "debate",
    category: "Everyday",
    author: "karthik_vsk",
    age: "1d",
    headline: "Will Vizag metro start construction before 2028?",
    desc: "Tenders were floated this year. Land acquisition is the open question.",
    yesPct: 46,
    total: 8730,
    cities: [["Visakhapatnam", 52], ["Hyderabad", 44], ["Bengaluru", 41]],
    resolution: { rule: "YES if civil works officially begin before 1 Jan 2028.", source: "State government notification" },
    takes: [t("db3a", "teja_vsk", "Beach Road traffic says we needed it yesterday.", 93)],
    status: "open",
    comments: 27
  },
  {
    id: "db4",
    kind: "debate",
    category: "Tech",
    author: "meera_chn",
    age: "2d",
    headline: "Should colleges allow AI tools in exams?",
    desc: "Several autonomous colleges are piloting open-AI assessments.",
    yesPct: 38,
    total: 22610,
    cities: [["Chennai", 35], ["Bengaluru", 44], ["Delhi", 33]],
    takes: [t("db4a", "sana_pune", "Test judgement, not memory. Allow it with viva.", 167)],
    status: "open",
    opinion: true,
    comments: 119
  },
  // ---------- Live Pulse ----------
  {
    id: "l1",
    kind: "live",
    category: "Cricket",
    event: "IND vs AUS \xB7 16th over",
    headline: "Should India bring in a spinner next over?",
    yesPct: 66,
    total: 48200,
    viewers: 48200,
    cities: [],
    takes: [],
    status: "open",
    opinion: true
  },
  {
    id: "l2",
    kind: "live",
    category: "Cinema",
    event: "Teaser drop \xB7 first hour",
    headline: "Will the teaser cross 15M views in 24 hours?",
    yesPct: 79,
    total: 22700,
    viewers: 22700,
    resolution: { rule: "YES if the official upload shows \u2265 15M views at 24h.", source: "youtube.com" },
    cities: [],
    takes: [],
    status: "open"
  },
  {
    id: "l3",
    kind: "live",
    category: "Tech",
    event: "Developer day keynote",
    headline: "Will the new voice API launch with a free tier for students?",
    yesPct: 85,
    total: 9400,
    viewers: 9400,
    resolution: { rule: "YES if official pricing lists a free student tier.", source: "Official pricing page" },
    cities: [],
    takes: [],
    status: "open"
  },
  {
    id: "l4",
    kind: "live",
    category: "Cricket",
    event: "WPL \xB7 powerplay",
    headline: "Will Mumbai score 50+ in the powerplay?",
    yesPct: 58,
    total: 12100,
    viewers: 12100,
    resolution: { rule: "YES if 50 or more runs after 6.0 overs.", source: "Official scorecard" },
    cities: [],
    takes: [],
    status: "open"
  },
  // ---------- Gang-only ----------
  {
    id: "gq1",
    kind: "gang",
    gangId: "g1",
    category: "Everyday",
    headline: "Will Koramangala get its 2nd flyover lane open before Diwali?",
    yesPct: 36,
    total: 14,
    cities: [],
    takes: [],
    status: "open",
    resolution: { rule: "YES if BBMP opens the lane to traffic before Diwali.", source: "BBMP notice" }
  },
  {
    id: "gq2",
    kind: "gang",
    gangId: "g2",
    category: "Cricket",
    headline: "Will Rohit open in the next home ODI?",
    yesPct: 71,
    total: 11,
    cities: [],
    takes: [],
    status: "open",
    resolution: { rule: "YES if he opens the batting in the next home ODI.", source: "Official scorecard" }
  },
  // ---------- Your resolved history (shows on Calls) ----------
  {
    id: "h1",
    kind: "history",
    category: "Cricket",
    date: "16 Dec",
    headline: "Will Shubman Gill score a 50+ in the 1st innings?",
    yesPct: 61,
    total: 28400,
    cities: [],
    takes: [],
    status: "resolved",
    outcome: "YES",
    evidence: "bcci.tv",
    finalNote: "78*"
  },
  {
    id: "h2",
    kind: "history",
    category: "Tech",
    date: "12 Dec",
    headline: "Will a made-in-India flagship phone ship before Q4?",
    yesPct: 62,
    total: 17300,
    cities: [],
    takes: [],
    status: "resolved",
    outcome: "NO",
    evidence: "Company newsroom"
  },
  {
    id: "h3",
    kind: "history",
    category: "Cinema",
    date: "09 Dec",
    headline: "Will the Diwali OTT premiere beat its theatrical opening buzz?",
    yesPct: 72,
    total: 20900,
    cities: [],
    takes: [],
    status: "resolved",
    outcome: "NO",
    evidence: "Platform top-10 list"
  },
  {
    id: "h4",
    kind: "history",
    category: "Everyday",
    date: "05 Dec",
    headline: "Will Bengaluru record a sub-15\xB0C morning before Dec 10?",
    yesPct: 55,
    total: 9800,
    cities: [],
    takes: [],
    status: "resolved",
    outcome: "YES",
    evidence: "IMD Bengaluru"
  }
];
var initialCalls = {
  h1: { choice: "YES", conviction: "sure" },
  h2: { choice: "NO", conviction: "hunch" },
  h3: { choice: "YES", conviction: "hunch" },
  h4: { choice: "YES", conviction: "sure" }
};
var rankPool = [
  { handle: "ananya_hyd", city: "Hyderabad", iq: 1580, acc: 81.2, resolved: 85, streak: 19, weekly: 38, monthly: 164 },
  { handle: "aarav_blr", city: "Bengaluru", iq: 1420, acc: 76.5, resolved: 68, streak: 14, weekly: 42, monthly: 131, you: true },
  { handle: "rohan_mum", city: "Mumbai", iq: 1390, acc: 74.8, resolved: 103, streak: 9, weekly: 21, monthly: 96 },
  { handle: "karthik_vsk", city: "Visakhapatnam", iq: 1355, acc: 74, resolved: 50, streak: 11, weekly: 55, monthly: 120 },
  { handle: "meera_chn", city: "Chennai", iq: 1310, acc: 73.2, resolved: 56, streak: 8, weekly: 12, monthly: 88 },
  { handle: "kabir_del", city: "Delhi", iq: 1285, acc: 71.4, resolved: 49, streak: 15, weekly: 30, monthly: 102 },
  { handle: "divya_hyd", city: "Hyderabad", iq: 1240, acc: 70.8, resolved: 65, streak: 6, weekly: 18, monthly: 70 },
  { handle: "sana_pune", city: "Pune", iq: 1222, acc: 70.1, resolved: 44, streak: 4, weekly: 47, monthly: 90 },
  { handle: "nikhil_blr", city: "Bengaluru", iq: 1214, acc: 69.8, resolved: 72, streak: 12, weekly: 9, monthly: 64 },
  { handle: "priya_mum", city: "Mumbai", iq: 1198, acc: 69, resolved: 39, streak: 3, weekly: 26, monthly: 58 },
  { handle: "arjun_blr", city: "Bengaluru", iq: 1176, acc: 68.4, resolved: 41, streak: 7, weekly: 33, monthly: 77 },
  { handle: "isha_del", city: "Delhi", iq: 1150, acc: 67.9, resolved: 37, streak: 2, weekly: 15, monthly: 49 },
  { handle: "teja_vsk", city: "Visakhapatnam", iq: 1132, acc: 67.5, resolved: 33, streak: 5, weekly: 40, monthly: 81 },
  { handle: "farhan_hyd", city: "Hyderabad", iq: 1101, acc: 66.8, resolved: 52, streak: 1, weekly: 7, monthly: 35 },
  { handle: "lakshmi_chn", city: "Chennai", iq: 1093, acc: 66.2, resolved: 30, streak: 6, weekly: 19, monthly: 44 }
];
var RANK_CITIES = ["Bengaluru", "Mumbai", "Hyderabad", "Chennai", "Delhi", "Visakhapatnam", "Pune", "Kolkata"];
var initialFollowing = ["ananya_hyd", "rohan_mum", "meera_chn", "karthik_vsk", "nikhil_blr"];
var initialGangs = [
  {
    id: "g1",
    name: "Koramangala Hot Takes",
    members: 18,
    winner: "ananya_hyd",
    yourRank: 2,
    code: "CALLIT-BLR-94",
    board: [
      { handle: "ananya_hyd", acc: 81.2, streak: 19 },
      { handle: "aarav_blr", acc: 76.5, streak: 14 },
      { handle: "rohan_mum", acc: 72, streak: 9 },
      { handle: "nikhil_blr", acc: 70.4, streak: 12 }
    ]
  },
  {
    id: "g2",
    name: "Wankhede Watchparty",
    members: 12,
    winner: "rohan_mum",
    yourRank: 1,
    code: "CALLIT-MUM-12",
    board: [
      { handle: "aarav_blr", acc: 76.5, streak: 14 },
      { handle: "rohan_mum", acc: 74.8, streak: 9 },
      { handle: "priya_mum", acc: 69, streak: 3 }
    ]
  }
];
var gangBattle = {
  ends: "Sun 11:59 PM",
  home: { name: "Koramangala Hot Takes", acc: 78.4 },
  away: { name: "Bandra Film Club", acc: 74.1 }
};
var friendActivity = [
  { id: "fa1", user: "ananya_hyd", text: 'called YES (100% Sure) on "Will India reach the final?"', meta: "12m ago \xB7 Koramangala Hot Takes" },
  { id: "fa2", user: "meera_chn", text: 'unlocked the "Cinema Critic" badge', meta: "1h ago" },
  { id: "fa3", user: "rohan_mum", text: 'started a debate: "Is working from home better than office work?"', meta: "3h ago" }
];
var initialNotifications = [
  { id: "n1", type: "resolved", title: 'You nailed "Will Shubman Gill score 50+?"', body: "Tap to make your I Called It story card.", time: "14m", read: false, target: { screen: "ShareCard", params: { qid: "h1" } } },
  { id: "n2", type: "invite", title: "@ananya_hyd invited you to Hyderabad Cinema Buffs", body: "16 members \xB7 Weekly battle starts Monday.", time: "1h", read: false, invite: { name: "Hyderabad Cinema Buffs", members: 16 } },
  { id: "n3", type: "rank", title: "You\u2019re #1 in Bengaluru", body: "Prediction IQ rose +42 to 1,420 this week.", time: "3h", read: false, target: { screen: "Tabs", params: { screen: "Ranks" } } },
  { id: "n4", type: "streak", title: "Keep your 14-day streak alive", body: "Make 1 more call before midnight IST.", time: "5h", read: true, target: { screen: "Tabs", params: { screen: "Pulse" } } },
  { id: "n5", type: "debate", title: "@rohan_mum\u2019s debate crossed 19k calls", body: '"Is working from home better than office work?"', time: "1d", read: true, target: { screen: "Question", params: { qid: "db1" } } },
  { id: "n6", type: "achievement", title: 'Unlocked "Cricket Expert" badge', body: "82% accuracy across 28 resolved cricket calls.", time: "2d", read: true, target: { screen: "Tabs", params: { screen: "Profile" } } }
];
var badges = [
  { id: "first", name: "First Call", icon: "check-decagram-outline", unlocked: true },
  { id: "sharp", name: "Sharp Mind", icon: "brain", unlocked: true },
  { id: "contra", name: "Contrarian", icon: "swap-horizontal", unlocked: true },
  { id: "cricket", name: "Cricket Expert", icon: "cricket", unlocked: true },
  { id: "cinema", name: "Cinema Critic", icon: "movie-open-outline", unlocked: true },
  { id: "tech", name: "Tech Insider", icon: "chip", unlocked: true },
  { id: "streak30", name: "30-Day Streak", icon: "fire", unlocked: false, hint: "16 days to go" },
  { id: "oracle", name: "Oracle", icon: "crystal-ball", unlocked: false, hint: "90% over 50 calls" }
];
var adminMetrics = [
  { label: "Total users (sample)", value: "412,800", sub: "+14.2% MoM", tone: "yes" },
  { label: "Daily active users", value: "94,320", sub: "6.8 calls/user avg", tone: "muted" },
  { label: "New registrations (24h)", value: "3,840", sub: "Top city: Bengaluru", tone: "muted" }
];
var initialModeration = [
  { id: "m1", kind: "Take", who: "user_991", text: '"Best deals here \u2192 bit.ly/xxxx"', reason: "Off-topic promotional link" },
  { id: "m2", kind: "Question", who: "user_204", text: '"Will my neighbour\u2019s wedding get called off?"', reason: "About a private individual" },
  { id: "m3", kind: "Take", who: "user_377", text: '"YES YES YES YES YES YES"', reason: "Spam / repeated text" }
];
var initialCampaigns = [
  { id: "c1", brand: "Nimbus Phones", title: "Transparent-back phones", calls: "12.4k", ctr: "4.8%", active: true },
  { id: "c2", brand: "FizzUp", title: "Cold coffee vs chai in metros", calls: "8.1k", ctr: "3.9%", active: false }
];

// src/store.js
var IQ_RULES = {
  hunch: { win: 18, loss: -6 },
  sure: { win: 30, loss: -15 }
};
var uid = 100;
var nextId = (p) => `${p}${++uid}`;
var initialState = () => ({
  onboarded: false,
  user: { ...baseUser },
  questions: initialQuestions.map((q) => ({ ...q, takes: [...q.takes || []] })),
  calls: { ...initialCalls },
  upvoted: {},
  following: [...initialFollowing],
  reported: {},
  gangs: initialGangs.map((g) => ({ ...g })),
  notifications: initialNotifications.map((n) => ({ ...n })),
  moderation: [...initialModeration],
  campaigns: initialCampaigns.map((c) => ({ ...c })),
  sessionIq: 0,
  // IQ change from resolutions in this session
  sessionResolved: 0,
  sessionCorrect: 0,
  dailyDone: DAILY_DONE_BEFORE,
  settings: { haptics: true, pushResolved: true, pushGang: true, pushStreak: true },
  toast: null
});
function pushNotification(state, n) {
  return [{ id: nextId("n"), time: "now", read: false, ...n }, ...state.notifications];
}
function reducer(state, action) {
  switch (action.type) {
    case "COMPLETE_ONBOARDING": {
      const user = { ...state.user, ...action.user };
      const old = state.user.handle;
      if (user.handle === old) return { ...state, onboarded: true, user };
      const swap = (h) => h === old ? user.handle : h;
      return {
        ...state,
        onboarded: true,
        user,
        gangs: state.gangs.map((g) => ({ ...g, winner: swap(g.winner), board: g.board.map((m) => ({ ...m, handle: swap(m.handle) })) })),
        questions: state.questions.map((q) => ({ ...q, author: q.author && swap(q.author), takes: (q.takes || []).map((tk) => ({ ...tk, user: swap(tk.user), mine: tk.user === old || tk.mine })) }))
      };
    }
    case "CALL": {
      const { qid, choice, conviction } = action;
      if (state.calls[qid]) return state;
      const q = state.questions.find((x) => x.id === qid);
      const questions = state.questions.map((x) => {
        if (x.id !== qid) return x;
        const yesVotes = Math.round(x.yesPct / 100 * x.total) + (choice === "YES" ? 1 : 0);
        const total = x.total + 1;
        return { ...x, total, yesPct: Math.round(yesVotes / total * 100) };
      });
      return {
        ...state,
        questions,
        calls: { ...state.calls, [qid]: { choice, conviction: conviction || "hunch", at: Date.now() } },
        dailyDone: q && q.kind === "daily" ? state.dailyDone + 1 : state.dailyDone
      };
    }
    case "UPVOTE": {
      const key = `${action.qid}:${action.takeId}`;
      const on = !state.upvoted[key];
      return {
        ...state,
        upvoted: { ...state.upvoted, [key]: on },
        questions: state.questions.map((q) => q.id !== action.qid ? q : {
          ...q,
          takes: q.takes.map((tk) => tk.id === action.takeId ? { ...tk, up: tk.up + (on ? 1 : -1) } : tk)
        })
      };
    }
    case "ADD_TAKE":
      return {
        ...state,
        questions: state.questions.map((q) => q.id !== action.qid ? q : {
          ...q,
          comments: (q.comments || 0) + 1,
          takes: [{ id: nextId("tk"), user: state.user.handle, text: action.text, up: 0, mine: true }, ...q.takes]
        })
      };
    case "FOLLOW": {
      const has = state.following.includes(action.handle);
      return { ...state, following: has ? state.following.filter((h) => h !== action.handle) : [...state.following, action.handle] };
    }
    case "REPORT":
      return { ...state, reported: { ...state.reported, [action.qid]: true } };
    case "PUBLISH_QUESTION": {
      const q = {
        id: nextId("u"),
        kind: "debate",
        author: state.user.handle,
        age: "now",
        yesPct: 50,
        total: 0,
        cities: [],
        takes: [],
        comments: 0,
        status: "review",
        ...action.q
      };
      return {
        ...state,
        questions: [q, ...state.questions],
        moderation: q.status === "review" ? [{ id: nextId("m"), kind: "New question", who: state.user.handle, text: `"${q.headline}"`, reason: "Awaiting review before going public", qid: q.id }, ...state.moderation] : state.moderation
      };
    }
    case "RESOLVE": {
      const { qid, outcome, evidence } = action;
      const q = state.questions.find((x) => x.id === qid);
      if (!q || q.status === "resolved" || q.status === "void") return state;
      const questions = state.questions.map((x) => x.id === qid ? { ...x, status: outcome === "VOID" ? "void" : "resolved", outcome, evidence, date: "Today" } : x);
      const mine = state.calls[qid];
      let { sessionIq, sessionResolved, sessionCorrect, notifications } = state;
      if (mine && outcome !== "VOID") {
        const correct = mine.choice === outcome;
        const rule = IQ_RULES[mine.conviction] || IQ_RULES.hunch;
        const delta = correct ? rule.win : rule.loss;
        sessionIq += delta;
        sessionResolved += 1;
        sessionCorrect += correct ? 1 : 0;
        notifications = pushNotification({ notifications }, correct ? {
          type: "resolved",
          title: `You nailed "${q.headline}"`,
          body: `Resolved ${outcome} \xB7 Prediction IQ +${delta}. Tap to make your story card.`,
          target: { screen: "ShareCard", params: { qid } }
        } : {
          type: "missed",
          title: `Missed: "${q.headline}"`,
          body: `Resolved ${outcome} \xB7 Prediction IQ ${delta}. Every forecaster misses some.`,
          target: { screen: "Tabs", params: { screen: "Calls" } }
        });
      } else if (mine && outcome === "VOID") {
        notifications = pushNotification({ notifications }, {
          type: "void",
          title: `Voided: "${q.headline}"`,
          body: "This call was cancelled. No change to your Prediction IQ.",
          target: { screen: "Tabs", params: { screen: "Calls" } }
        });
      }
      return { ...state, questions, sessionIq, sessionResolved, sessionCorrect, notifications };
    }
    case "SCHEDULE_CALL": {
      const q = {
        id: nextId("s"),
        kind: "daily",
        yesPct: 50,
        total: 0,
        cities: [],
        takes: [],
        status: "open",
        closes: "Today, 7:00 PM",
        ...action.q
      };
      return { ...state, questions: [...state.questions, q] };
    }
    case "MODERATE": {
      const item = state.moderation.find((m) => m.id === action.id);
      let questions = state.questions;
      if (item && item.qid) {
        questions = questions.map((q) => q.id !== item.qid ? q : { ...q, status: action.decision === "approve" ? "open" : "rejected" });
      }
      let notifications = state.notifications;
      if (item && item.qid) {
        notifications = pushNotification(state, action.decision === "approve" ? { type: "debate", title: "Your question is live", body: item.text, target: { screen: "Question", params: { qid: item.qid } } } : { type: "void", title: "Your question wasn\u2019t approved", body: `${item.text} didn\u2019t meet the community guidelines.` });
      }
      return { ...state, questions, notifications, moderation: state.moderation.filter((m) => m.id !== action.id) };
    }
    case "TOGGLE_CAMPAIGN":
      return { ...state, campaigns: state.campaigns.map((c) => c.id === action.id ? { ...c, active: !c.active } : c) };
    case "CREATE_GANG":
      return {
        ...state,
        gangs: [{ id: nextId("g"), name: action.name, members: 1, winner: state.user.handle, yourRank: 1, code: `CALLIT-${state.user.city.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`, board: [{ handle: state.user.handle, acc: 76.5, streak: 14 }], isNew: true }, ...state.gangs]
      };
    case "JOIN_GANG":
      return {
        ...state,
        gangs: [...state.gangs, { id: nextId("g"), name: action.name, members: action.members || 9, winner: "ananya_hyd", yourRank: action.members ? action.members + 1 : 10, code: action.code, board: [{ handle: "ananya_hyd", acc: 81.2, streak: 19 }, { handle: state.user.handle, acc: 76.5, streak: 14 }] }]
      };
    case "LEAVE_GANG":
      return { ...state, gangs: state.gangs.filter((g) => g.id !== action.id) };
    case "INVITE_RESPONSE": {
      const n = state.notifications.find((x) => x.id === action.nid);
      let gangs = state.gangs;
      if (n && action.accept) {
        gangs = [...gangs, { id: nextId("g"), name: n.invite.name, members: n.invite.members + 1, winner: "ananya_hyd", yourRank: n.invite.members + 1, code: "CALLIT-HYD-31", board: [{ handle: "ananya_hyd", acc: 81.2, streak: 19 }, { handle: state.user.handle, acc: 76.5, streak: 14 }] }];
      }
      return {
        ...state,
        gangs,
        notifications: state.notifications.map((x) => x.id === action.nid ? { ...x, read: true, invite: null, body: action.accept ? "Joined \xB7 say hi to the gang." : "Invite declined." } : x)
      };
    }
    case "MARK_READ":
      return { ...state, notifications: state.notifications.map((n) => n.id === action.id ? { ...n, read: true } : n) };
    case "MARK_ALL_READ":
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case "LIVE_TICK":
      return {
        ...state,
        questions: state.questions.map((q) => {
          if (q.kind !== "live" || q.status !== "open") return q;
          const viewers = q.viewers + Math.floor(Math.random() * 120);
          const drift = Math.random() < 0.5 ? -1 : 1;
          const yesPct = Math.min(95, Math.max(5, q.yesPct + (Math.random() < 0.35 ? drift : 0)));
          return { ...q, viewers, total: q.total + Math.floor(Math.random() * 60), yesPct };
        })
      };
    case "SETTING":
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };
    case "TOAST":
      return { ...state, toast: { msg: action.msg, id: Date.now() } };
    case "CLEAR_TOAST":
      return { ...state, toast: null };
    case "RESET":
      return initialState();
    default:
      return state;
  }
}
var Ctx = createContext2(null);
function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, void 0, initialState);
  useEffect2(() => {
    if (!state.toast) return void 0;
    const id = setTimeout(() => dispatch({ type: "CLEAR_TOAST" }), 2400);
    return () => clearTimeout(id);
  }, [state.toast]);
  const value = useMemo2(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
function useStore() {
  return useContext2(Ctx);
}
function getStats(state) {
  const resolved = baseStats.resolved + state.sessionResolved;
  const correct = baseStats.correct + state.sessionCorrect;
  const open = Object.keys(state.calls).filter((id) => {
    const q = state.questions.find((x) => x.id === id);
    return q && q.status === "open" && !q.opinion;
  }).length;
  return {
    iq: baseStats.iq + state.sessionIq,
    iqThisWeek: baseStats.iqThisWeek + state.sessionIq,
    resolved,
    correct,
    missed: resolved - correct,
    accuracy: correct / resolved * 100,
    streak: baseStats.streak,
    freezes: baseStats.freezes,
    open
  };
}
function useQuestion(qid) {
  const { state } = useStore();
  return state.questions.find((q) => q.id === qid);
}
var fmtK = (n) => n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}k` : `${n}`;
var fmtNum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// src/ui.js
import React3, { useEffect as useEffect3, useRef as useRef2 } from "react";
import {
  View as View2,
  Text,
  Pressable,
  ScrollView,
  StyleSheet as StyleSheet2,
  Animated as Animated2,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform as Platform2,
  Easing as Easing2
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
var hapticsOn = true;
var setHapticsEnabled = (v) => {
  hapticsOn = v;
};
function haptic(kind = "light") {
  if (!hapticsOn || Platform2.OS === "web") return;
  try {
    if (kind === "success") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === "warning") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    else if (kind === "select") Haptics.selectionAsync();
    else Haptics.impactAsync(kind === "heavy" ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  } catch (e) {
  }
}
function T({ v = "body", c = colors.onSurface, style, children, ...rest }) {
  return <Text style={[type[v], { color: c }, style]} {...rest}>{children}</Text>;
}
function Icon({ name, size = 18, color = colors.onSurface, style }) {
  return <MaterialCommunityIcons name={name} size={size} color={color} style={style} />;
}
var TAB_BAR_HEIGHT = 64;
function Screen({ header, children, scroll = true, tabBar = false, contentStyle, scrollRef, scrollEnabled = true, footer }) {
  const insets = useSafeAreaInsets();
  const bottomPad = (tabBar ? 0 : insets.bottom) + space.xl;
  return <View2 style={styles.screen}>
      {header}
      {scroll ? <ScrollView
    ref={scrollRef}
    scrollEnabled={scrollEnabled}
    contentContainerStyle={[{ padding: space.page, paddingBottom: bottomPad + (footer ? 72 : 0), gap: space.xl }, contentStyle]}
    keyboardShouldPersistTaps="handled"
    showsVerticalScrollIndicator={false}
  >
          {children}
        </ScrollView> : <View2 style={[{ flex: 1, paddingBottom: bottomPad }, contentStyle]}>{children}</View2>}
      {footer ? <View2 style={[styles.footer, { paddingBottom: (tabBar ? 0 : insets.bottom) + space.md }]}>{footer}</View2> : null}
    </View2>;
}
function Header({ title, subtitle, onBack, left, right, logo }) {
  const insets = useSafeAreaInsets();
  return <View2 style={[styles.header, { paddingTop: insets.top + space.md }]}>
      <View2 style={styles.headerLeft}>
        {onBack ? <IconBtn icon="arrow-left" onPress={onBack} label="Back" /> : null}
        {logo ? <Logo /> : null}
        {left}
        <View2 style={{ flexShrink: 1 }}>
          {title ? <T v="title" numberOfLines={1} style={{ fontSize: 18, lineHeight: 22 }}>{title}</T> : null}
          {subtitle ? <T v="bodySm" c={colors.textSecondary} numberOfLines={2}>{subtitle}</T> : null}
        </View2>
      </View2>
      {right ? <View2 style={styles.headerRight}>{right}</View2> : null}
    </View2>;
}
function Logo({ size = 32 }) {
  return <View2 style={{ width: size, height: size, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
      <T v="title" c={colors.onPrimary} style={{ fontSize: size * 0.5, lineHeight: size * 0.62, fontFamily: "Inter_800ExtraBold" }}>C</T>
    </View2>;
}
function IconBtn({ icon, onPress, label, badge, size = 36, tone = "default" }) {
  const bg = tone === "primary" ? colors.primaryContainer : colors.surfaceCard;
  return <Pressable
    onPress={() => {
      haptic("select");
      onPress && onPress();
    }}
    accessibilityRole="button"
    accessibilityLabel={label}
    hitSlop={6}
    style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: 1, borderColor: pressed ? colors.borderStrong : colors.border, alignItems: "center", justifyContent: "center" }]}
  >
      <Icon name={icon} size={size * 0.5} color={tone === "primary" ? colors.onPrimaryContainer : colors.onSurface} />
      {badge ? <View2 style={styles.badgeDot}>{typeof badge === "number" ? <T v="monoSm" c={colors.onPrimary} style={{ fontSize: 10, lineHeight: 12 }}>{badge > 9 ? "9+" : badge}</T> : null}</View2> : null}
    </Pressable>;
}
var BTN = {
  primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
  yes: { bg: colors.yes, fg: colors.onYes, border: colors.yes },
  no: { bg: colors.no, fg: colors.onNo, border: colors.no },
  yesSoft: { bg: colors.yesContainer, fg: colors.onYesContainer, border: colors.yes },
  noSoft: { bg: colors.noContainer, fg: colors.onNoContainer, border: colors.no },
  secondary: { bg: colors.surfaceCard, fg: colors.onSurface, border: colors.border },
  ghost: { bg: "transparent", fg: colors.textSecondary, border: "transparent" },
  tonal: { bg: colors.primaryContainer, fg: colors.onPrimaryContainer, border: colors.primary }
};
function Btn({ title, onPress, variant = "primary", icon, iconRight, size = "md", disabled, style, full, haptics = "light" }) {
  const v = BTN[variant];
  const pad = size === "sm" ? { paddingVertical: 8, paddingHorizontal: 12 } : size === "lg" ? { paddingVertical: 16, paddingHorizontal: 20 } : { paddingVertical: 12, paddingHorizontal: 16 };
  const scale = useRef2(new Animated2.Value(1)).current;
  const to = (val) => Animated2.timing(scale, { toValue: val, duration: motion.stateChange, useNativeDriver: Platform2.OS !== "web" }).start();
  return <Animated2.View style={[{ transform: [{ scale }] }, full && { flex: 1 }, style]}>
      <Pressable
    disabled={disabled}
    onPressIn={() => to(0.97)}
    onPressOut={() => to(1)}
    onPress={() => {
      if (haptics) haptic(haptics);
      onPress && onPress();
    }}
    accessibilityRole="button"
    accessibilityState={{ disabled: !!disabled }}
    style={[styles.btn, pad, { backgroundColor: v.bg, borderColor: v.border, opacity: disabled ? 0.45 : 1 }]}
  >
        {icon ? <Icon name={icon} size={size === "sm" ? 15 : 18} color={v.fg} /> : null}
        <T v={size === "sm" ? "label" : "labelLg"} c={v.fg} numberOfLines={1}>{title}</T>
        {iconRight ? <Icon name={iconRight} size={size === "sm" ? 15 : 18} color={v.fg} /> : null}
      </Pressable>
    </Animated2.View>;
}
function Chip({ label, selected, onPress, icon, small }) {
  return <Pressable
    onPress={() => {
      haptic("select");
      onPress && onPress();
    }}
    accessibilityRole="button"
    accessibilityState={{ selected: !!selected }}
    style={[styles.chip, small && { paddingVertical: 5, paddingHorizontal: 12 }, selected ? { backgroundColor: colors.primary, borderColor: colors.primary } : null]}
  >
      {icon ? <Icon name={icon} size={14} color={selected ? colors.onPrimary : colors.textSecondary} /> : null}
      <T v={small ? "labelSm" : "label"} c={selected ? colors.onPrimary : colors.textSecondary} numberOfLines={1}>{label}</T>
    </Pressable>;
}
function ChipRow({ items, value, onChange, small }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingRight: space.page }}>
      {items.map((it) => {
    const key = typeof it === "string" ? it : it.value;
    const label = typeof it === "string" ? it : it.label;
    return <Chip key={key} label={label} small={small} selected={value === key} onPress={() => onChange(key)} />;
  })}
    </ScrollView>;
}
var BADGE = {
  primary: [colors.primaryContainer, colors.onPrimaryContainer],
  yes: [colors.yesContainer, colors.onYesContainer],
  no: [colors.noContainer, colors.onNoContainer],
  neutral: [colors.surfaceElevated, colors.onSurfaceSecondary],
  warning: [colors.warningContainer, colors.warning],
  solid: [colors.primary, colors.onPrimary]
};
function Badge({ label, tone = "primary", icon, mono, style }) {
  const [bg, fg] = BADGE[tone];
  return <View2 style={[styles.badge, { backgroundColor: bg }, style]}>
      {icon ? <Icon name={icon} size={12} color={fg} /> : null}
      <T v={mono ? "monoSm" : "labelSm"} c={fg} numberOfLines={1}>{label}</T>
    </View2>;
}
function LiveBadge({ label = "LIVE" }) {
  return <View2 style={[styles.badge, { backgroundColor: colors.primary }]}>
      <PulseDot color={colors.onPrimary} />
      <T v="labelSm" c={colors.onPrimary}>{label}</T>
    </View2>;
}
function PulseDot({ color = colors.primary, size = 6 }) {
  const a = useRef2(new Animated2.Value(0.3)).current;
  useEffect3(() => {
    const loop = Animated2.loop(Animated2.sequence([
      Animated2.timing(a, { toValue: 1, duration: 700, useNativeDriver: Platform2.OS !== "web" }),
      Animated2.timing(a, { toValue: 0.3, duration: 700, useNativeDriver: Platform2.OS !== "web" })
    ]));
    loop.start();
    return () => loop.stop();
  }, [a]);
  return <Animated2.View style={{ width: size, height: size, borderRadius: size, backgroundColor: color, opacity: a }} />;
}
function MonoPill({ label, style }) {
  return <View2 style={[styles.monoPill, style]}>
      <T v="mono" style={{ fontSize: 12 }}>{label}</T>
    </View2>;
}
function Card({ children, style, onPress, tone = "card", padded = true }) {
  const bg = tone === "secondary" ? colors.surfaceSecondary : tone === "elevated" ? colors.surfaceElevated : colors.surfaceCard;
  const base = [styles.card, { backgroundColor: bg }, padded && { padding: space.lg }, style];
  if (!onPress) return <View2 style={base}>{children}</View2>;
  return <Pressable onPress={() => {
    haptic("select");
    onPress();
  }} style={({ pressed }) => [...base, pressed && { borderColor: colors.borderStrong }]}>
      {children}
    </Pressable>;
}
function Media({ category = "Cricket", height = 150, children, style }) {
  const art = categoryArt[category] || categoryArt.Everyday;
  return <View2 style={[{ height, overflow: "hidden" }, style]}>
      <LinearGradient colors={art.grad} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={StyleSheet2.absoluteFill} />
      <View2 style={styles.mediaGlowA} />
      <View2 style={styles.mediaGlowB} />
      <Icon name={art.icon} size={height * 0.78} color="rgba(255,255,255,0.06)" style={{ position: "absolute", right: -height * 0.08, bottom: -height * 0.14 }} />
      <LinearGradient colors={["transparent", "rgba(23,29,43,0.0)", colors.surfaceCard]} locations={[0, 0.5, 1]} style={StyleSheet2.absoluteFill} />
      {children}
    </View2>;
}
var AV_COLORS = ["#3B2F6B", "#1F4A5A", "#4A2E3E", "#2F4A2E", "#4A3F22", "#26344F", "#3F2A4F"];
function Avatar({ handle = "?", size = 40, ring }) {
  const clean = handle.replace("@", "");
  let h = 0;
  for (let i = 0; i < clean.length; i += 1) h = (h * 31 + clean.charCodeAt(i)) % 997;
  const bg = AV_COLORS[h % AV_COLORS.length];
  const initials = clean.charAt(0).toUpperCase();
  return <View2 style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: "center", justifyContent: "center", borderWidth: ring ? 2 : 1, borderColor: ring || colors.border }}>
      <T v="labelLg" c="#F3F4F6" style={{ fontSize: size * 0.42, lineHeight: size * 0.5, fontFamily: "Inter_700Bold" }}>{initials}</T>
    </View2>;
}
function SplitBar({ yes, animate = true, height = 12, showLabels = true, big = false }) {
  const anim = useRef2(new Animated2.Value(animate ? 0 : 1)).current;
  useEffect3(() => {
    if (!animate) return;
    anim.setValue(0);
    Animated2.timing(anim, { toValue: 1, duration: motion.surfaceEnter * 2, easing: Easing2.bezier(0.2, 0, 0, 1), useNativeDriver: false }).start();
  }, [animate, anim]);
  const yesW = anim.interpolate({ inputRange: [0, 1], outputRange: ["50%", `${yes}%`] });
  return <View2 style={{ gap: 6 }}>
      {showLabels ? <View2 style={styles.rowBetween}>
          <T v={big ? "h3" : "mono"} c={colors.yes} style={{ fontVariant: ["tabular-nums"] }}>{yes}% YES</T>
          <T v={big ? "h3" : "mono"} c={colors.no} style={{ fontVariant: ["tabular-nums"] }}>{100 - yes}% NO</T>
        </View2> : null}
      <View2 style={{ height, borderRadius: height, overflow: "hidden", flexDirection: "row", backgroundColor: colors.no }}>
        <Animated2.View style={{ width: yesW, backgroundColor: colors.yes, borderRightWidth: 2, borderColor: colors.surfaceCard }} />
      </View2>
    </View2>;
}
function ProgressBar({ value, color = colors.primary, height = 8, track = colors.surfaceSecondary }) {
  return <View2 style={{ height, borderRadius: height, backgroundColor: track, overflow: "hidden" }}>
      <View2 style={{ width: `${Math.max(0, Math.min(100, value))}%`, height, borderRadius: height, backgroundColor: color }} />
    </View2>;
}
function SectionTitle({ title, subtitle, action, onAction }) {
  return <View2 style={[styles.rowBetween, { alignItems: "flex-end" }]}>
      <View2 style={{ flexShrink: 1 }}>
        <T v="h3">{title}</T>
        {subtitle ? <T v="bodySm" c={colors.textSecondary}>{subtitle}</T> : null}
      </View2>
      {action ? <Pressable onPress={onAction} hitSlop={8}><T v="label" c={colors.onPrimaryContainer}>{action}</T></Pressable> : null}
    </View2>;
}
function EmptyState({ icon = "weather-night", title, body, action, onAction }) {
  return <Card style={{ alignItems: "center", gap: space.sm, paddingVertical: space.xl }}>
      <View2 style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primaryContainer, alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={24} color={colors.onPrimaryContainer} />
      </View2>
      <T v="title" style={{ textAlign: "center" }}>{title}</T>
      {body ? <T v="bodySm" c={colors.textSecondary} style={{ textAlign: "center" }}>{body}</T> : null}
      {action ? <Btn title={action} onPress={onAction} variant="tonal" size="sm" style={{ marginTop: space.sm }} /> : null}
    </Card>;
}
function Segmented({ options, value, onChange, disabled }) {
  return <View2 style={[styles.segmented, disabled && { opacity: 0.7 }]}>
      {options.map((o) => {
    const on = o.value === value;
    return <Pressable
      key={o.value}
      disabled={disabled}
      onPress={() => {
        haptic("select");
        onChange(o.value);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled: !!disabled }}
      style={[styles.segItem, on && { backgroundColor: colors.surfaceElevated }]}
    >
            {o.icon ? <Icon name={o.icon} size={15} color={on ? colors.onSurface : colors.textSecondary} /> : null}
            <T v="label" c={on ? colors.onSurface : colors.textSecondary} numberOfLines={1}>{o.label}</T>
          </Pressable>;
  })}
    </View2>;
}
function Sheet({ visible, onClose, title, subtitle, children }) {
  const insets = useSafeAreaInsets();
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform2.OS === "ios" ? "padding" : void 0} style={{ flex: 1 }}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
        <View2 style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
          <View2 style={styles.grabber} />
          <View2 style={[styles.rowBetween, { alignItems: "flex-start" }]}>
            <View2 style={{ flexShrink: 1, gap: 2 }}>
              <T v="h3">{title}</T>
              {subtitle ? <T v="bodySm" c={colors.textSecondary}>{subtitle}</T> : null}
            </View2>
            <IconBtn icon="close" onPress={onClose} label="Close" size={32} />
          </View2>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: space.lg, paddingTop: space.lg }} style={{ maxHeight: 560 }}>
            {children}
          </ScrollView>
        </View2>
      </KeyboardAvoidingView>
    </Modal>;
}
function Field({ label, value, onChangeText, placeholder, multiline, max, error, hint, prefix, keyboardType, autoCapitalize, autoFocus, maxLength }) {
  return <View2 style={{ gap: 6 }}>
      {label ? <View2 style={styles.rowBetween}>
          <T v="label" c={colors.onSurfaceSecondary}>{label}</T>
          {max ? <T v="monoSm" c={value.length > max ? colors.no : colors.textSecondary}>{value.length}/{max}</T> : null}
        </View2> : null}
      <View2 style={[styles.input, multiline && { minHeight: 88, alignItems: "flex-start" }, error && { borderColor: colors.no }]}>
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
    style={[type.body, { color: colors.onSurface, flex: 1, paddingVertical: Platform2.OS === "web" ? 4 : 0, textAlignVertical: multiline ? "top" : "center", outlineStyle: "none" }]}
  />
      </View2>
      {error ? <T v="bodySm" c={colors.onNoContainer}>{error}</T> : hint ? <T v="bodySm" c={colors.textSecondary}>{hint}</T> : null}
    </View2>;
}
function Toast({ toast }) {
  const insets = useSafeAreaInsets();
  const a = useRef2(new Animated2.Value(0)).current;
  useEffect3(() => {
    if (toast) {
      a.setValue(0);
      Animated2.timing(a, { toValue: 1, duration: motion.surfaceEnter, useNativeDriver: Platform2.OS !== "web" }).start();
    }
  }, [toast, a]);
  if (!toast) return null;
  return <Animated2.View pointerEvents="none" style={[styles.toast, { bottom: insets.bottom + TAB_BAR_HEIGHT + 16, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
      <Icon name="check-circle-outline" size={18} color={colors.onPrimaryContainer} />
      <T v="labelLg" c={colors.onSurface} style={{ flexShrink: 1 }}>{toast.msg}</T>
    </Animated2.View>;
}
var styles = StyleSheet2.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md, paddingHorizontal: space.page, paddingBottom: space.md, backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: space.md, flexShrink: 1 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: space.sm },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: space.page, paddingTop: space.md, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
  badgeDot: { position: "absolute", top: -3, right: -3, minWidth: 17, height: 17, paddingHorizontal: 3, borderRadius: 9, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.background },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: radius.md, borderWidth: 1 },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.full, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border },
  badge: { flexDirection: "row", alignItems: "center", gap: 5, paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.full, alignSelf: "flex-start" },
  monoPill: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: "rgba(17,24,39,0.9)", borderWidth: 1, borderColor: colors.border },
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  mediaGlowA: { position: "absolute", width: 220, height: 220, borderRadius: 110, top: -110, left: -40, backgroundColor: "rgba(124,92,255,0.10)" },
  mediaGlowB: { position: "absolute", width: 160, height: 160, borderRadius: 80, top: -60, right: 30, backgroundColor: "rgba(255,255,255,0.04)" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.sm },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  segmented: { flexDirection: "row", gap: 4, padding: 4, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border },
  segItem: { flex: 1, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", paddingVertical: 9, paddingHorizontal: 8, borderRadius: radius.sm },
  scrim: { ...StyleSheet2.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.6)" },
  sheet: { marginTop: "auto", backgroundColor: colors.surfaceSecondary, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space.page, paddingTop: space.sm },
  grabber: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, marginBottom: space.md },
  input: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 11 },
  toast: { position: "absolute", left: space.page, right: space.page, flexDirection: "row", alignItems: "center", gap: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.primary }
});

// src/screens/OnboardingScreen.js
import React4, { useEffect as useEffect4, useRef as useRef3, useState as useState2 } from "react";
import { View as View3, TextInput as TextInput2, Pressable as Pressable2, ScrollView as ScrollView2, KeyboardAvoidingView as KeyboardAvoidingView2, Platform as Platform3 } from "react-native";
import { useSafeAreaInsets as useSafeAreaInsets2 } from "react-native-safe-area-context";
import { LinearGradient as LinearGradient2 } from "expo-linear-gradient";
function Dots({ step }) {
  return <View3 style={{ flexDirection: "row", gap: 6 }}>
      {[1, 2, 3].map((i) => <View3 key={i} style={{ height: 4, width: i === step ? 24 : 12, borderRadius: 2, backgroundColor: i <= step ? colors.primary : colors.borderStrong }} />)}
    </View3>;
}
function OnboardingScreen() {
  const { state, dispatch } = useStore();
  const insets = useSafeAreaInsets2();
  const [step, setStep] = useState2(0);
  const [phone, setPhone] = useState2("");
  const [otp, setOtp] = useState2("");
  const [timer, setTimer] = useState2(30);
  const [name, setName] = useState2("");
  const [handle, setHandle] = useState2("");
  const [handleEdited, setHandleEdited] = useState2(false);
  const [city, setCity] = useState2("Bengaluru");
  const [interests, setInterests] = useState2(["Cricket"]);
  const otpRef = useRef3(null);
  useEffect4(() => {
    if (step !== 2) return void 0;
    setTimer(30);
    const id = setInterval(() => setTimer((t2) => t2 > 0 ? t2 - 1 : 0), 1e3);
    return () => clearInterval(id);
  }, [step]);
  useEffect4(() => {
    if (!handleEdited) setHandle(name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 14) + (name.trim() ? `_${city.slice(0, 3).toLowerCase()}` : ""));
  }, [name, city, handleEdited]);
  const phoneOk = /^[6-9]\d{9}$/.test(phone);
  const handleOk = /^[a-z0-9_]{3,20}$/.test(handle);
  const profileOk = name.trim().length >= 2 && handleOk && interests.length >= 2;
  const finish = (skip) => {
    dispatch({
      type: "COMPLETE_ONBOARDING",
      user: skip ? {} : { name: name.trim(), handle, city, interests, phone }
    });
  };
  const toggleInterest = (c) => setInterests((cur) => cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]);
  if (step === 0) {
    return <View3 style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient2 colors={["#231B42", "#0E1222", colors.background]} locations={[0, 0.45, 1]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: 520 }} />
        <ScrollView2 contentContainerStyle={{ flexGrow: 1, padding: space.xl, paddingTop: insets.top + 56, paddingBottom: insets.bottom + space.xl, gap: space.xl }}>
          <Logo size={56} />
          <View3 style={{ gap: space.md }}>
            <T v="displayLg" style={{ fontSize: 44, lineHeight: 48 }}>Call it.{"\n"}Prove it.</T>
            <T v="bodyLg" c={colors.textSecondary}>India's free opinion and Prediction IQ network. Make sharp YES/NO calls on cricket, cinema, tech and everyday life. Money-free, always.</T>
          </View3>
          <View3 style={{ gap: space.md }}>
            {[
      ["gesture-swipe-horizontal", "Swipe today\u2019s India Pulse", "8 fresh calls every morning"],
      ["brain", "Build your Prediction IQ", "Only objectively resolved calls count"],
      ["account-group-outline", "Battle with your gang", "Weekly accuracy face-offs"]
    ].map(([icon, title, sub]) => <View3 key={title} style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
                <View3 style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primaryContainer, alignItems: "center", justifyContent: "center" }}>
                  <Icon name={icon} size={20} color={colors.onPrimaryContainer} />
                </View3>
                <View3 style={{ flex: 1 }}>
                  <T v="title">{title}</T>
                  <T v="bodySm" c={colors.textSecondary}>{sub}</T>
                </View3>
              </View3>)}
          </View3>
          <View3 style={{ marginTop: "auto", gap: space.sm }}>
            <Btn title="Get started" size="lg" iconRight="arrow-right" onPress={() => setStep(1)} />
            <Btn title="Skip and explore the demo" variant="ghost" onPress={() => finish(true)} />
          </View3>
        </ScrollView2>
      </View3>;
  }
  return <KeyboardAvoidingView2 behavior={Platform3.OS === "ios" ? "padding" : void 0} style={{ flex: 1, backgroundColor: colors.background }}>
      <View3 style={[styles.rowBetween, { paddingTop: insets.top + space.md, paddingHorizontal: space.page, paddingBottom: space.md }]}>
        <IconBtn icon="arrow-left" label="Back" onPress={() => setStep(step - 1)} />
        <Dots step={step} />
        <View3 style={{ width: 36 }} />
      </View3>
      <ScrollView2 keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.xl, paddingBottom: insets.bottom + space.xl, gap: space.xl, flexGrow: 1 }}>
        {step === 1 ? <>
            <View3 style={{ gap: space.sm }}>
              <T v="h1">What's your number?</T>
              <T v="body" c={colors.textSecondary}>We'll send a 6-digit code. One account per number keeps leaderboards fair.</T>
            </View3>
            <Field label="Mobile number" prefix="+91" value={phone} onChangeText={(t2) => setPhone(t2.replace(/\D/g, "").slice(0, 10))} placeholder="98765 43210" keyboardType="number-pad" autoFocus error={phone.length === 10 && !phoneOk ? "Indian mobile numbers start with 6, 7, 8 or 9." : null} hint="Demo build: no SMS is sent." />
            <View3 style={{ marginTop: "auto" }}><Btn title="Send code" size="lg" disabled={!phoneOk} onPress={() => setStep(2)} /></View3>
          </> : null}

        {step === 2 ? <>
            <View3 style={{ gap: space.sm }}>
              <T v="h1">Enter the code</T>
              <T v="body" c={colors.textSecondary}>Sent to +91 {phone.slice(0, 5)} {phone.slice(5)}. In this demo any 6 digits work.</T>
            </View3>
            <Pressable2 onPress={() => otpRef.current && otpRef.current.focus()} style={{ flexDirection: "row", gap: space.sm }}>
              {[0, 1, 2, 3, 4, 5].map((i) => <View3 key={i} style={{ flex: 1, height: 56, borderRadius: radius.md, borderWidth: 1, borderColor: otp.length === i ? colors.primary : colors.border, backgroundColor: colors.surfaceCard, alignItems: "center", justifyContent: "center" }}>
                  <T v="h2" style={{ fontFamily: fonts.mono }}>{otp[i] || ""}</T>
                </View3>)}
            </Pressable2>
            <TextInput2 ref={otpRef} value={otp} onChangeText={(t2) => setOtp(t2.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" autoFocus maxLength={6} textContentType="oneTimeCode" autoComplete="sms-otp" style={{ position: "absolute", opacity: 0, height: 1, width: 1 }} />
            <Pressable2 disabled={timer > 0} onPress={() => setTimer(30)}>
              <T v="label" c={timer > 0 ? colors.textSecondary : colors.onPrimaryContainer}>{timer > 0 ? `Resend code in 0:${String(timer).padStart(2, "0")}` : "Resend code"}</T>
            </Pressable2>
            <View3 style={{ marginTop: "auto" }}><Btn title="Verify" size="lg" disabled={otp.length !== 6} onPress={() => setStep(3)} /></View3>
          </> : null}

        {step === 3 ? <>
            <View3 style={{ gap: space.sm }}>
              <T v="h1">Set up your profile</T>
              <T v="body" c={colors.textSecondary}>Your city puts you on a local leaderboard. Pick at least 2 interests for your daily deck.</T>
            </View3>
            <Field label="Your name" value={name} onChangeText={setName} placeholder="Aarav Sharma" autoCapitalize="words" />
            <Field label="CallIt handle" prefix="@" value={handle} onChangeText={(t2) => {
    setHandleEdited(true);
    setHandle(t2.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20));
  }} placeholder="aarav_blr" autoCapitalize="none" error={handle && !handleOk ? "3\u201320 characters: letters, numbers, underscore." : null} />
            <View3 style={{ gap: 6 }}>
              <T v="label" c={colors.onSurfaceSecondary}>City</T>
              <View3 style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
                {RANK_CITIES.map((c) => <Chip key={c} label={c} small selected={city === c} onPress={() => setCity(c)} />)}
              </View3>
            </View3>
            <View3 style={{ gap: 6 }}>
              <T v="label" c={colors.onSurfaceSecondary}>Interests ({interests.length} picked)</T>
              <View3 style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
                {CATEGORIES.map((c) => <Chip key={c} label={c} small icon={interests.includes(c) ? "check" : void 0} selected={interests.includes(c)} onPress={() => toggleInterest(c)} />)}
              </View3>
            </View3>
            <View3 style={{ marginTop: "auto" }}><Btn title="Start calling" size="lg" iconRight="arrow-right" disabled={!profileOk} onPress={() => finish(false)} /></View3>
          </> : null}
      </ScrollView2>
    </KeyboardAvoidingView2>;
}

// src/screens/PulseHomeScreen.js
import React6, { useMemo as useMemo3, useRef as useRef4, useState as useState4, useEffect as useEffect5 } from "react";
import { View as View5, Animated as Animated3, PanResponder, Platform as Platform4, Pressable as Pressable4 } from "react-native";
import { useSafeAreaInsets as useSafeAreaInsets3 } from "react-native-safe-area-context";

// src/components.js
import React5, { useState as useState3 } from "react";
import { View as View4, Pressable as Pressable3 } from "react-native";
var CONVICTIONS = [
  { value: "hunch", label: "Hunch", icon: "lightbulb-outline" },
  { value: "sure", label: "100% Sure", icon: "lightning-bolt" }
];
function convictionLabel(c) {
  return c === "sure" ? "100% Sure" : "Hunch";
}
function IqRuleNote({ conviction, opinion }) {
  if (opinion) return <T v="bodySm" c={colors.textSecondary}>Opinion call · shows the crowd split, no effect on Prediction IQ.</T>;
  const r = IQ_RULES[conviction];
  return <T v="bodySm" c={colors.textSecondary}>
      {conviction === "sure" ? "100% Sure" : "Hunch"}: <T v="bodySm" c={colors.onYesContainer}>+{r.win} IQ</T> if right · <T v="bodySm" c={colors.onNoContainer}>{r.loss} IQ</T> if wrong
    </T>;
}
function CallPanel({ q, compact, onCalled, showTakes = false, onOpen }) {
  const { state, dispatch } = useStore();
  const call = state.calls[q.id];
  const [conviction, setConviction] = useState3("hunch");
  const make = (choice) => {
    haptic("heavy");
    dispatch({ type: "CALL", qid: q.id, choice, conviction });
    onCalled && onCalled(choice);
  };
  if (q.status === "review") {
    return <Badge tone="warning" icon="clock-outline" label="In review · goes live after moderation" />;
  }
  if (!call && q.status === "open") {
    return <View4 style={{ gap: space.md }}>
        {!q.opinion && !compact ? <View4 style={{ gap: 6 }}>
            <Segmented options={CONVICTIONS} value={conviction} onChange={setConviction} />
            <IqRuleNote conviction={conviction} />
          </View4> : null}
        <View4 style={{ flexDirection: "row", gap: space.md }}>
          <Btn title="NO" icon="close" variant="no" full onPress={() => make("NO")} size={compact ? "sm" : "md"} haptics={false} />
          <Btn title="YES" icon="check" variant="yes" full onPress={() => make("YES")} size={compact ? "sm" : "md"} haptics={false} />
        </View4>
        <T v="labelSm" c={colors.textMuted}>Call first to see how {q.kind === "gang" ? "your gang" : "India"} split · {fmtNum(q.total)} calls{q.kind === "gang" ? "" : " (sample)"}</T>
      </View4>;
  }
  return <View4 style={{ gap: space.sm }}>
      <View4 style={[styles.rowBetween, { flexWrap: "wrap" }]}>
        {call ? <YourCallBadge call={call} opinion={q.opinion} /> : <Badge tone="neutral" label="Calls closed" icon="lock-outline" />}
        <T v="monoSm" c={colors.textSecondary}>{fmtNum(q.total)} calls (sample)</T>
      </View4>
      <SplitBar yes={q.yesPct} />
      {q.status === "resolved" ? <OutcomeLine q={q} call={call} /> : null}
      {showTakes && q.takes && q.takes[0] ? <TakeRow qid={q.id} take={q.takes[0]} /> : null}
      {onOpen ? <Pressable3 onPress={onOpen} hitSlop={6} style={[styles.row, { alignSelf: "flex-start" }]}>
          <T v="label" c={colors.onPrimaryContainer}>See takes & city split</T>
          <Icon name="chevron-right" size={16} color={colors.onPrimaryContainer} />
        </Pressable3> : null}
    </View4>;
}
function YourCallBadge({ call, opinion }) {
  const yes = call.choice === "YES";
  return <Badge tone={yes ? "yes" : "no"} icon="lock" label={opinion ? `You called ${call.choice}` : `You called ${call.choice} \xB7 ${convictionLabel(call.conviction)}`} />;
}
function OutcomeLine({ q, call }) {
  if (q.status === "void") return <Badge tone="neutral" label="Voided · no IQ change" />;
  const right = call && call.choice === q.outcome;
  return <View4 style={[styles.row, { flexWrap: "wrap" }]}>
      <Badge tone={q.outcome === "YES" ? "yes" : "no"} label={`Resolved ${q.outcome}`} icon="check-decagram" />
      {call ? <Badge tone={right ? "yes" : "no"} label={right ? "You called it" : "Missed"} /> : null}
      {q.evidence ? <T v="labelSm" c={colors.textSecondary}>Source: {q.evidence}</T> : null}
    </View4>;
}
function TakeRow({ qid, take }) {
  const { state, dispatch } = useStore();
  const on = !!state.upvoted[`${qid}:${take.id}`];
  return <View4 style={{ flexDirection: "row", alignItems: "center", gap: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border }}>
      <View4 style={{ flex: 1, gap: 2 }}>
        <T v="bodySm">"{take.text}"</T>
        <T v="labelSm" c={colors.textSecondary}>@{take.user}{take.mine || take.user === state.user.handle ? " \xB7 you" : ""}</T>
      </View4>
      <Pressable3
    onPress={() => {
      haptic("select");
      dispatch({ type: "UPVOTE", qid, takeId: take.id });
    }}
    accessibilityRole="button"
    accessibilityLabel={on ? "Remove upvote" : "Upvote take"}
    style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6, paddingHorizontal: 8, borderRadius: radius.sm, borderWidth: 1, borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primaryContainer : colors.surfaceCard }}
  >
        <Icon name="arrow-up" size={14} color={on ? colors.onPrimaryContainer : colors.textSecondary} />
        <T v="monoSm" c={on ? colors.onPrimaryContainer : colors.textSecondary}>{take.up}</T>
      </Pressable3>
    </View4>;
}
function CitySplit({ cities }) {
  if (!cities || !cities.length) return null;
  return <View4 style={{ padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border, gap: space.sm }}>
      <T v="label" c={colors.textSecondary}>City-wise split (sample)</T>
      <View4 style={{ flexDirection: "row", gap: space.sm }}>
        {cities.map(([city, pct]) => <View4 key={city} style={{ flex: 1, gap: 2 }}>
            <T v="labelSm" c={colors.textSecondary} numberOfLines={1}>{city}</T>
            <T v="mono" c={pct >= 50 ? colors.yes : colors.no}>{pct >= 50 ? `${pct}% YES` : `${100 - pct}% NO`}</T>
          </View4>)}
      </View4>
    </View4>;
}
function StatTile({ label, value, sub, valueColor = colors.onSurface, subColor = colors.textSecondary, icon, iconColor }) {
  return <View4 style={{ flex: 1, minWidth: 140, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border, gap: 4 }}>
      <T v="label" c={colors.textSecondary} numberOfLines={1}>{label}</T>
      <View4 style={styles.row}>
        <T v="display" c={valueColor}>{value}</T>
        {icon ? <Icon name={icon} size={22} color={iconColor || valueColor} /> : null}
      </View4>
      {sub ? <T v="labelSm" c={subColor}>{sub}</T> : null}
    </View4>;
}

// src/screens/PulseHomeScreen.js
var pad2 = (n) => String(n).padStart(2, "0");
function greeting() {
  const h = (/* @__PURE__ */ new Date()).getHours();
  if (h < 12) return "Morning!";
  if (h < 17) return "Afternoon!";
  return "Evening!";
}
function HomeHeader({ navigation, done, target }) {
  const { state } = useStore();
  const insets = useSafeAreaInsets3();
  const unread = state.notifications.filter((n) => !n.read).length;
  return <View5 style={{ paddingTop: insets.top + space.md, paddingHorizontal: space.page, paddingBottom: space.md, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.sm }}>
      <View5 style={[styles.row, { flexShrink: 1 }]}>
        <Logo />
        <View5 style={{ flexShrink: 1 }}>
          <T v="title" numberOfLines={1}>CallIt</T>
          <T v="bodySm" c={colors.textSecondary} numberOfLines={1}>{greeting()}</T>
        </View5>
      </View5>
      <View5 style={styles.row}>
        <View5 style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border }} accessibilityLabel={`Daily calls ${done} of ${target}`}>
          <Icon name="fire" size={14} color={colors.warning} />
          <T v="mono" style={{ fontSize: 12 }}>{pad2(done)}/{pad2(target)}</T>
        </View5>
        <IconBtn icon="plus" label="Ask the crowd" onPress={() => navigation.navigate("Ask")} />
        <IconBtn icon="bell-outline" label={`Notifications, ${unread} unread`} badge={unread || null} onPress={() => navigation.navigate("Notifications")} />
        <Pressable4 onPress={() => navigation.navigate("Profile")} accessibilityLabel="Your profile">
          <Avatar handle={state.user.handle} size={36} />
        </Pressable4>
      </View5>
    </View5>;
}
function SwipeCard({ q, number, target, onDrag, onVote, called, onNext, onOpen }) {
  const pan = useRef4(new Animated3.Value(0)).current;
  const fade = useRef4(new Animated3.Value(1)).current;
  const [conviction, setConviction] = useState4("hunch");
  const call = called;
  const native2 = Platform4.OS !== "web";
  useEffect5(() => {
    setConviction("hunch");
    pan.setValue(0);
  }, [q.id, pan]);
  const commit = (choice) => {
    haptic("heavy");
    Animated3.timing(pan, { toValue: choice === "YES" ? 480 : -480, duration: 180, useNativeDriver: native2 }).start(() => {
      pan.setValue(0);
      fade.setValue(0);
      onVote(choice, conviction);
      Animated3.timing(fade, { toValue: 1, duration: 240, useNativeDriver: native2 }).start();
    });
  };
  const responder = useMemo3(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !call && Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
    onPanResponderGrant: () => onDrag(true),
    onPanResponderMove: (_, g) => pan.setValue(g.dx),
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_, g) => {
      onDrag(false);
      if (g.dx > 90) commit("YES");
      else if (g.dx < -90) commit("NO");
      else Animated3.spring(pan, { toValue: 0, useNativeDriver: native2, friction: 6 }).start();
    },
    onPanResponderTerminate: () => {
      onDrag(false);
      Animated3.spring(pan, { toValue: 0, useNativeDriver: native2 }).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [call, conviction, q.id]);
  const rotate = pan.interpolate({ inputRange: [-240, 0, 240], outputRange: ["-7deg", "0deg", "7deg"] });
  const yesOpacity = pan.interpolate({ inputRange: [0, 90], outputRange: [0, 1], extrapolate: "clamp" });
  const noOpacity = pan.interpolate({ inputRange: [-90, 0], outputRange: [1, 0], extrapolate: "clamp" });
  return <Animated3.View {...responder.panHandlers} style={{ opacity: fade, transform: [{ translateX: pan }, { rotate }] }}>
      <Card padded={false}>
        <Media category={q.category} height={150}>
          <View5 style={{ position: "absolute", top: 12, left: 12, right: 12, flexDirection: "row", justifyContent: "space-between" }}>
            <Badge label={q.category} />
            <MonoPill label={`${pad2(number)}/${pad2(target)}`} />
          </View5>
          <Animated3.View pointerEvents="none" style={{ position: "absolute", top: 54, left: 18, opacity: yesOpacity, transform: [{ rotate: "-10deg" }], borderWidth: 2, borderColor: colors.yes, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 2 }}>
            <T v="h2" c={colors.yes}>YES</T>
          </Animated3.View>
          <Animated3.View pointerEvents="none" style={{ position: "absolute", top: 54, right: 18, opacity: noOpacity, transform: [{ rotate: "10deg" }], borderWidth: 2, borderColor: colors.no, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 2 }}>
            <T v="h2" c={colors.no}>NO</T>
          </Animated3.View>
        </Media>

        <View5 style={{ padding: space.lg, gap: space.md }}>
          <View5 style={{ gap: 4 }}>
            <T v="h2">{q.headline}</T>
            <T v="body" c={colors.textSecondary}>{q.desc}</T>
            <View5 style={[styles.row, { marginTop: 2 }]}>
              <Icon name="clock-outline" size={13} color={colors.textMuted} />
              <T v="labelSm" c={colors.textMuted}>Closes {q.closes}</T>
            </View5>
          </View5>

          {!call ? <>
              {!q.opinion ? <View5 style={{ gap: 6 }}>
                  <Segmented options={CONVICTIONS} value={conviction} onChange={setConviction} />
                  <IqRuleNote conviction={conviction} />
                </View5> : <IqRuleNote opinion />}
              <View5 style={{ flexDirection: "row", gap: space.md }}>
                <Btn title="NO" icon="close" variant="no" full onPress={() => commit("NO")} haptics={false} />
                <Btn title="YES" icon="check" variant="yes" full onPress={() => commit("YES")} haptics={false} />
              </View5>
              <View5 style={styles.rowBetween}>
                <View5 style={styles.row}><Icon name="arrow-left" size={14} color={colors.no} /><T v="labelSm" c={colors.textSecondary}>Swipe left for NO</T></View5>
                <View5 style={styles.row}><T v="labelSm" c={colors.textSecondary}>Swipe right for YES</T><Icon name="arrow-right" size={14} color={colors.yes} /></View5>
              </View5>
            </> : <View5 style={{ gap: space.md, paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View5 style={[styles.rowBetween, { flexWrap: "wrap" }]}>
                <YourCallBadge call={call} opinion={q.opinion} />
                <T v="monoSm" c={colors.textSecondary}>{fmtNum(q.total)} calls (sample)</T>
              </View5>
              <SplitBar yes={q.yesPct} big />
              <CitySplit cities={q.cities} />
              {q.takes && q.takes.length ? <View5 style={{ gap: space.sm }}>
                  <T v="label" c={colors.textSecondary}>Top one-line takes</T>
                  {q.takes.slice(0, 2).map((tk) => <TakeRow key={tk.id} qid={q.id} take={tk} />)}
                </View5> : null}
              <View5 style={{ flexDirection: "row", gap: space.md }}>
                <Btn title="Discuss" icon="comment-outline" variant="secondary" full onPress={onOpen} />
                <Btn title="Next call" iconRight="arrow-right" variant="primary" full onPress={onNext} />
              </View5>
            </View5>}
        </View5>
      </Card>
    </Animated3.View>;
}
function PulseHomeScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [filter, setFilter] = useState4("All");
  const [revealId, setRevealId] = useState4(null);
  const [scrollOn, setScrollOn] = useState4(true);
  const allDaily = state.questions.filter((q) => q.kind === "daily");
  const target = DAILY_DONE_BEFORE + allDaily.length;
  const deck = allDaily.filter((q) => filter === "All" || q.category === filter);
  const current = revealId ? state.questions.find((q) => q.id === revealId) : deck.find((q) => !state.calls[q.id] && q.status === "open");
  const number = current ? DAILY_DONE_BEFORE + allDaily.indexOf(current) + 1 : 0;
  const live = state.questions.filter((q) => q.kind === "live" && q.status === "open");
  const brand = state.questions.find((q) => q.id === "b1");
  const brandActive = state.campaigns.find((c) => c.id === "c1")?.active;
  const trending = state.questions.filter((q) => q.kind === "debate" && q.status === "open").sort((a, b) => b.total - a.total).slice(0, 3);
  const vote = (choice, conviction) => {
    dispatch({ type: "CALL", qid: current.id, choice, conviction });
    setRevealId(current.id);
  };
  return <Screen tabBar scrollEnabled={scrollOn} header={<HomeHeader navigation={navigation} done={state.dailyDone} target={target} />}>
      {
    /* Featured live event */
  }
      <Card padded={false} onPress={() => navigation.navigate("LivePulse")}>
        <Media category="Cricket" height={118}>
          <View5 style={{ position: "absolute", top: 12, left: 12, right: 12, flexDirection: "row", justifyContent: "space-between" }}>
            <LiveBadge label="LIVE PULSE" />
            <MonoPill label={`${fmtK(live[0] ? live[0].viewers : 0)} calling`} />
          </View5>
        </Media>
        <View5 style={{ padding: space.lg, paddingTop: 0, flexDirection: "row", alignItems: "center", gap: space.md }}>
          <View5 style={{ flex: 1, gap: 2 }}>
            <T v="h3">IND vs AUS · Semi-final live</T>
            <T v="bodySm" c={colors.textSecondary}>{live.length} live calls open now · Tap to join</T>
          </View5>
          <Icon name="arrow-right" size={22} color={colors.textSecondary} />
        </View5>
      </Card>

      {
    /* Today's India Pulse */
  }
      <View5 style={{ gap: space.md }}>
        <View5 style={[styles.rowBetween, { alignItems: "flex-start" }]}>
          <View5 style={{ flexShrink: 1 }}>
            <T v="h2">Today's India Pulse</T>
            <T v="bodySm" c={colors.textSecondary}>Swipe right YES · left NO · sample crowd data</T>
          </View5>
          <Btn title="Debates" size="sm" variant="secondary" onPress={() => navigation.navigate("Debates")} />
        </View5>
        <ChipRow items={["All", ...CATEGORIES]} value={filter} onChange={(v) => {
    setFilter(v);
    setRevealId(null);
  }} />
      </View5>

      {current ? <SwipeCard
    q={current}
    number={number}
    target={target}
    called={state.calls[current.id]}
    onDrag={(d) => setScrollOn(!d)}
    onVote={vote}
    onNext={() => setRevealId(null)}
    onOpen={() => navigation.navigate("Question", { qid: current.id })}
  /> : deck.length === 0 ? <EmptyState icon="filter-variant-remove" title={`No ${filter} calls in today's deck`} body="New calls drop every morning at 8 AM IST." action="Show all categories" onAction={() => setFilter("All")} /> : <EmptyState
    icon="fire"
    title={filter === "All" ? "Today\u2019s Pulse is done" : `All ${filter} calls made`}
    body={`${state.dailyDone}/${target} calls today \xB7 your ${14}-day streak is safe. Results land on the Calls tab as they resolve.`}
    action={filter === "All" ? "See my open calls" : "Show all categories"}
    onAction={() => filter === "All" ? navigation.navigate("Calls", { tab: "open" }) : setFilter("All")}
  />}

      {
    /* Brand Pulse */
  }
      {brand && brandActive ? <Card tone="secondary" style={{ gap: space.md }}>
          <View5 style={styles.rowBetween}>
            <Badge tone="neutral" label="Brand Pulse · Sponsored" />
            <T v="labelSm" c={colors.textSecondary}>{brand.sponsor}</T>
          </View5>
          <View5 style={{ gap: 4 }}>
            <T v="h3">{brand.headline}</T>
            <T v="bodySm" c={colors.textSecondary}>{brand.desc}</T>
          </View5>
          <CallPanel q={brand} compact />
        </Card> : null}

      {
    /* Trending */
  }
      <View5 style={{ gap: space.md }}>
        <SectionTitle title="Trending across India" action="See all" onAction={() => navigation.navigate("Debates")} />
        {trending.map((q) => {
    const mine = state.calls[q.id];
    return <Card key={q.id} onPress={() => navigation.navigate("Question", { qid: q.id })} style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
              <View5 style={{ flex: 1, gap: 6 }}>
                <View5 style={styles.row}>
                  <Badge label={q.category} />
                  <T v="monoSm" c={colors.textSecondary}>{fmtK(q.total)} calls</T>
                </View5>
                <T v="title">{q.headline}</T>
              </View5>
              {mine ? <T v="mono" c={q.yesPct >= 50 ? colors.yes : colors.no}>{q.yesPct >= 50 ? `${q.yesPct}% YES` : `${100 - q.yesPct}% NO`}</T> : <View5 style={{ alignItems: "flex-end" }}>
                  <T v="labelSm" c={colors.onPrimaryContainer}>Call it</T>
                  <Icon name="chevron-right" size={18} color={colors.onPrimaryContainer} />
                </View5>}
            </Card>;
  })}
      </View5>
    </Screen>;
}

// src/screens/LivePulseScreen.js
import React7, { useCallback as useCallback2 } from "react";
import { View as View6 } from "react-native";
function LivePulseScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const live = state.questions.filter((q) => q.kind === "live");
  useFocusEffect(useCallback2(() => {
    const id = setInterval(() => dispatch({ type: "LIVE_TICK" }), 2500);
    return () => clearInterval(id);
  }, [dispatch]));
  return <Screen
    header={<Header
      onBack={() => navigation.goBack()}
      title="Live Pulse"
      subtitle="Real-time moments · sample crowd data"
      right={<View6 style={[styles.row, { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: colors.primaryContainer, borderWidth: 1, borderColor: colors.primary }]}>
              <PulseDot color={colors.onPrimaryContainer} />
              <T v="label" c={colors.onPrimaryContainer} numberOfLines={1}>{live.filter((q) => q.status === "open").length} live</T>
            </View6>}
    />}
  >
      <T v="bodySm" c={colors.textSecondary}>One call per moment. Your call locks instantly and the live split unlocks for you.</T>
      {live.map((q) => {
    const call = state.calls[q.id];
    return <Card key={q.id} padded={false}>
            <Media category={q.category} height={104}>
              <View6 style={{ position: "absolute", top: 12, left: 12, right: 12, flexDirection: "row", justifyContent: "space-between" }}>
                <View6 style={styles.row}>
                  {q.status === "open" ? <LiveBadge /> : <Badge tone="neutral" label="ENDED" />}
                  <Badge label={q.category} tone="neutral" />
                </View6>
                <MonoPill label={`${fmtK(q.viewers)} calling`} />
              </View6>
            </Media>
            <View6 style={{ padding: space.lg, paddingTop: 0, gap: space.md }}>
              <View6 style={{ gap: 2 }}>
                <T v="h3">{q.event}</T>
                <T v="body" c={colors.textSecondary}>{q.headline}</T>
              </View6>
              {call ? <View6 style={{ gap: space.sm }}>
                  <YourCallBadge call={call} opinion={q.opinion} />
                  <SplitBar yes={q.yesPct} />
                  <T v="labelSm" c={colors.textMuted}>Live split updates every few seconds{q.opinion ? " \xB7 opinion call" : " \xB7 counts toward IQ when it resolves"}</T>
                </View6> : <View6 style={{ gap: space.sm }}>
                  <View6 style={{ flexDirection: "row", gap: space.md }}>
                    <Btn title="Call NO" variant="no" full haptics={false} onPress={() => {
      haptic("heavy");
      dispatch({ type: "CALL", qid: q.id, choice: "NO", conviction: "hunch" });
    }} />
                    <Btn title="Call YES" variant="yes" full haptics={false} onPress={() => {
      haptic("heavy");
      dispatch({ type: "CALL", qid: q.id, choice: "YES", conviction: "hunch" });
    }} />
                  </View6>
                  <T v="labelSm" c={colors.textMuted}>Live split is hidden until you call, so the crowd doesn't decide for you.</T>
                </View6>}
            </View6>
          </Card>;
  })}
    </Screen>;
}

// src/screens/DebatesScreen.js
import React8, { useState as useState5 } from "react";
import { View as View7, Pressable as Pressable5, Share } from "react-native";
function shareQuestion(q) {
  Share.share({ message: `Can you call it? "${q.headline}" \u2014 make your call on CallIt. Call it. Prove it.` }).catch(() => {
  });
}
function FollowBtn({ handle }) {
  const { state, dispatch } = useStore();
  if (handle === state.user.handle) return null;
  const on = state.following.includes(handle);
  return <Btn title={on ? "Following" : "Follow"} size="sm" variant={on ? "tonal" : "secondary"} onPress={() => dispatch({ type: "FOLLOW", handle })} />;
}
function DebateCard({ q, navigation, onReport }) {
  const { state } = useStore();
  const reported = state.reported[q.id];
  return <Card style={{ gap: space.md }}>
      <View7 style={styles.rowBetween}>
        <View7 style={[styles.row, { flexShrink: 1 }]}>
          <Avatar handle={q.author} size={32} />
          <T v="label" numberOfLines={1} style={{ flexShrink: 1 }}>@{q.author}<T v="label" c={colors.textSecondary}> · {q.category} · {q.age}</T></T>
        </View7>
        <FollowBtn handle={q.author} />
      </View7>
      <Pressable5 onPress={() => navigation.navigate("Question", { qid: q.id })}>
        <T v="h3">{q.headline}</T>
      </Pressable5>
      <CallPanel q={q} compact showTakes onOpen={() => navigation.navigate("Question", { qid: q.id })} />
      <View7 style={[styles.rowBetween, { paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border }]}>
        <View7 style={[styles.row, { gap: space.lg }]}>
          <Pressable5 style={styles.row} onPress={() => navigation.navigate("Question", { qid: q.id })} accessibilityLabel="Open takes">
            <Icon name="comment-outline" size={17} color={colors.textSecondary} />
            <T v="monoSm" c={colors.textSecondary}>{q.comments || 0}</T>
          </Pressable5>
          <Pressable5 style={styles.row} onPress={() => shareQuestion(q)} accessibilityLabel="Share">
            <Icon name="share-variant-outline" size={17} color={colors.textSecondary} />
            <T v="label" c={colors.textSecondary}>Share</T>
          </Pressable5>
        </View7>
        <Pressable5 disabled={reported || q.author === state.user.handle} onPress={() => onReport(q)} hitSlop={6}>
          <T v="label" c={colors.textSecondary}>{reported ? "Reported" : q.author === state.user.handle ? "Your question" : "Report"}</T>
        </Pressable5>
      </View7>
    </Card>;
}
var REASONS = ["Not a YES/NO question", "Hate or harassment", "About a private person", "Spam or promotion", "Misleading"];
function ReportSheet({ q, onClose }) {
  const { dispatch } = useStore();
  const [reason, setReason] = useState5(null);
  return <Sheet visible={!!q} onClose={onClose} title="Report this call" subtitle={q ? `"${q.headline}"` : ""}>
      <View7 style={{ gap: space.sm }}>
        {REASONS.map((r) => <Pressable5 key={r} onPress={() => setReason(r)} style={[styles.rowBetween, { padding: space.md, borderRadius: 12, borderWidth: 1, borderColor: reason === r ? colors.primary : colors.border, backgroundColor: colors.surfaceCard }]}>
            <T v="body">{r}</T>
            <Icon name={reason === r ? "radiobox-marked" : "radiobox-blank"} size={20} color={reason === r ? colors.primary : colors.textMuted} />
          </Pressable5>)}
      </View7>
      <Btn title="Send report" disabled={!reason} onPress={() => {
    dispatch({ type: "REPORT", qid: q.id });
    dispatch({ type: "TOAST", msg: "Thanks. Moderators review reports within 24h." });
    onClose();
  }} />
    </Sheet>;
}
function DebatesScreen({ navigation }) {
  const { state } = useStore();
  const [tab2, setTab] = useState5("Trending");
  const [reporting, setReporting] = useState5(null);
  let list = state.questions.filter((q) => q.kind === "debate" && (q.status === "open" || q.status === "review" && q.author === state.user.handle));
  if (tab2 === "Popular") list = [...list].sort((a, b) => b.total - a.total);
  if (tab2 === "Latest") list = [...list.filter((q) => q.age === "now"), ...list.filter((q) => q.age !== "now")];
  if (tab2 === "Following") list = list.filter((q) => state.following.includes(q.author));
  return <Screen header={<Header onBack={() => navigation.goBack()} title="Community debates" subtitle="One-line takes & user calls" right={<Btn title="Ask" icon="plus" size="sm" onPress={() => navigation.navigate("Ask")} />} />}>
      <ChipRow items={["Trending", "Popular", "Latest", "Following"]} value={tab2} onChange={setTab} small />
      {list.length ? list.map((q) => <DebateCard key={q.id} q={q} navigation={navigation} onReport={setReporting} />) : <EmptyState icon="account-search-outline" title="Nothing from people you follow yet" body="Follow sharp callers from Ranks to fill this feed." action="Open Ranks" onAction={() => navigation.navigate("Tabs", { screen: "Ranks" })} />}
      <ReportSheet q={reporting} onClose={() => setReporting(null)} />
    </Screen>;
}

// src/screens/QuestionDetailScreen.js
import React9, { useState as useState6 } from "react";
import { View as View8 } from "react-native";
function QuestionDetailScreen({ navigation, route }) {
  const q = useQuestion(route.params?.qid);
  const { state, dispatch } = useStore();
  const [take, setTake] = useState6("");
  const [reporting, setReporting] = useState6(null);
  if (!q) {
    return <Screen header={<Header onBack={() => navigation.goBack()} title="Call" />}>
        <EmptyState icon="help-circle-outline" title="This call isn't available" body="It may have been removed by moderators." />
      </Screen>;
  }
  const call = state.calls[q.id];
  const takes = [...q.takes || []].sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.up - a.up);
  const tooLong = take.length > 80;
  const post = () => {
    dispatch({ type: "ADD_TAKE", qid: q.id, text: take.trim() });
    dispatch({ type: "TOAST", msg: "Take posted" });
    setTake("");
  };
  return <Screen header={<Header onBack={() => navigation.goBack()} title={q.kind === "debate" ? "Debate" : "Call"} subtitle={`${q.category}${q.author ? ` \xB7 by @${q.author}` : ""}`} right={<IconBtn icon="share-variant-outline" label="Share" onPress={() => shareQuestion(q)} />} />}>
      <Card padded={false}>
        <Media category={q.category} height={110}>
          <View8 style={{ position: "absolute", top: 12, left: 12, flexDirection: "row", gap: 6 }}>
            <Badge label={q.category} />
            {q.opinion ? <Badge tone="neutral" label="Opinion" /> : <Badge tone="neutral" label="Prediction" icon="target" />}
          </View8>
        </Media>
        <View8 style={{ padding: space.lg, paddingTop: 0, gap: space.md }}>
          <T v="h2">{q.headline}</T>
          {q.desc ? <T v="body" c={colors.textSecondary}>{q.desc}</T> : null}
          {q.author ? <View8 style={styles.rowBetween}>
              <T v="label" c={colors.textSecondary}>Asked by @{q.author}</T>
              <FollowBtn handle={q.author} />
            </View8> : null}
          {q.resolution && !q.opinion ? <View8 style={{ padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border, gap: 4 }}>
              <View8 style={styles.row}><Icon name="scale-balance" size={15} color={colors.onPrimaryContainer} /><T v="label" c={colors.onPrimaryContainer}>How this resolves</T></View8>
              <T v="bodySm">{q.resolution.rule}</T>
              <T v="labelSm" c={colors.textSecondary}>Source: {q.resolution.source}{q.closes ? ` \xB7 Closes ${q.closes}` : ""}</T>
            </View8> : null}
          <CallPanel q={q} />
        </View8>
      </Card>

      {call ? <CitySplit cities={q.cities} /> : null}

      <View8 style={{ gap: space.md }}>
        <View8 style={styles.rowBetween}>
          <T v="h3">One-line takes</T>
          <T v="monoSm" c={colors.textSecondary}>{takes.length} takes</T>
        </View8>
        {call ? <Card tone="secondary" style={{ gap: space.sm }}>
            <Field label="Your take" value={take} onChangeText={setTake} placeholder="Say it in one line…" max={80} error={tooLong ? "Keep it to one line (80 characters)." : null} />
            <Btn title="Post take" size="sm" disabled={take.trim().length < 4 || tooLong} onPress={post} style={{ alignSelf: "flex-end" }} />
          </Card> : <T v="bodySm" c={colors.textSecondary}>Make your call to post a take. Takes come from people who called.</T>}
        {takes.length ? takes.map((tk) => <TakeRow key={tk.id} qid={q.id} take={tk} />) : <EmptyState icon="comment-outline" title="No takes yet" body="Be the first to say why." />}
      </View8>

      {q.author && q.author !== state.user.handle && !state.reported[q.id] ? <Btn title="Report this call" variant="ghost" size="sm" icon="flag-outline" onPress={() => setReporting(q)} /> : null}
      <ReportSheet q={reporting} onClose={() => setReporting(null)} />
    </Screen>;
}

// src/screens/AskCrowdScreen.js
import React10, { useState as useState7 } from "react";
import { View as View9 } from "react-native";
var CLOSES = ["6 hours", "24 hours", "3 days", "1 week"];
var RESOLVES = ["Same day", "1 week after", "1 month after"];
var BANNED = ["bet", "wager", "odds", "stake", "payout", "coins", "satta"];
function AskCrowdScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [kind, setKind] = useState7("prediction");
  const [headline, setHeadline] = useState7("");
  const [desc, setDesc] = useState7("");
  const [category, setCategory] = useState7("Cricket");
  const [audience, setAudience] = useState7("public");
  const [closes, setCloses] = useState7("24 hours");
  const [resolves, setResolves] = useState7("Same day");
  const [rule, setRule] = useState7("");
  const [source, setSource] = useState7("");
  const [preview, setPreview] = useState7(false);
  const [tried, setTried] = useState7(false);
  const [done, setDone] = useState7(null);
  const h = headline.trim();
  const errors = {};
  if (h.length < 10) errors.headline = "Write at least 10 characters.";
  else if (h.length > 120) errors.headline = "Keep it under 120 characters.";
  else if (!h.endsWith("?")) errors.headline = 'Phrase it as a YES/NO question ending with "?"';
  else if (BANNED.some((w) => new RegExp(`\\b${w}\\b`, "i").test(h))) errors.headline = "No betting language. CallIt is free and money-free.";
  if (kind === "prediction") {
    if (rule.trim().length < 15) errors.rule = 'Say exactly what makes it YES, e.g. "YES if India win the final".';
    if (!/^(https?:\/\/)?[\w-]+(\.[\w-]+)+/i.test(source.trim()) && source.trim().length < 6) errors.source = "Add a public source (website or official handle).";
  }
  const valid = Object.keys(errors).length === 0;
  const show = (k) => tried ? errors[k] : null;
  const audiences = [{ value: "public", label: "Public (India)" }, ...state.gangs.map((g) => ({ value: g.id, label: g.name }))];
  const submit = () => {
    setTried(true);
    if (!valid) return;
    const isGang = audience !== "public";
    dispatch({
      type: "PUBLISH_QUESTION",
      q: {
        headline: h,
        desc: desc.trim(),
        category,
        opinion: kind === "opinion",
        kind: isGang ? "gang" : "debate",
        gangId: isGang ? audience : void 0,
        status: isGang ? "open" : "review",
        closes: closes === "6 hours" ? "in 6 hours" : `in ${closes}`,
        resolution: kind === "prediction" ? { rule: rule.trim(), source: source.trim() } : void 0
      }
    });
    setDone(isGang ? "gang" : "public");
  };
  if (done) {
    return <Screen header={<Header onBack={() => navigation.goBack()} title="Ask the crowd" />}>
        <EmptyState
      icon={done === "gang" ? "account-group" : "clock-check-outline"}
      title={done === "gang" ? "Posted to your gang" : "Submitted for review"}
      body={done === "gang" ? "Your gang can call it right away." : "Moderators check every public call before it goes live \u2014 usually within 30 minutes. You\u2019ll get a notification."}
      action={done === "gang" ? "Open Gangs" : "See it in Debates"}
      onAction={() => done === "gang" ? navigation.navigate("Tabs", { screen: "Gangs" }) : navigation.replace("Debates")}
    />
        <Btn title="Ask another" variant="secondary" onPress={() => {
      setDone(null);
      setHeadline("");
      setDesc("");
      setRule("");
      setSource("");
      setTried(false);
    }} />
      </Screen>;
  }
  return <Screen
    header={<Header onBack={() => navigation.goBack()} title="Ask the crowd" subtitle="Create a YES/NO call for India or your gang" right={<Btn title={preview ? "Edit" : "Preview"} size="sm" variant="secondary" onPress={() => setPreview(!preview)} />} />}
    footer={<Btn title={audience === "public" ? "Submit for review" : "Post to gang"} size="lg" onPress={submit} />}
  >
      {preview ? <Card padded={false}>
          <Media category={category} height={110}>
            <View9 style={{ position: "absolute", top: 12, left: 12, flexDirection: "row", gap: 6 }}>
              <Badge label={category} />
              <Badge tone="neutral" label={audiences.find((a) => a.value === audience)?.label} />
            </View9>
          </Media>
          <View9 style={{ padding: space.lg, paddingTop: 0, gap: space.sm }}>
            <T v="h2">{h || "Will RCB win their home opener?"}</T>
            <T v="body" c={colors.textSecondary}>{desc.trim() || "Add context so people can make a sharp call."}</T>
            {kind === "prediction" ? <T v="labelSm" c={colors.textSecondary}>Resolves: {rule.trim() || "\u2014"} · Source: {source.trim() || "\u2014"}</T> : <Badge tone="neutral" label="Opinion · no IQ effect" />}
            <View9 style={{ flexDirection: "row", gap: space.md, marginTop: space.sm }}>
              <Btn title="NO" icon="close" variant="no" full disabled />
              <Btn title="YES" icon="check" variant="yes" full disabled />
            </View9>
          </View9>
        </Card> : null}

      <View9 style={{ gap: space.lg }}>
        <View9 style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Type of call</T>
          <Segmented options={[{ value: "prediction", label: "Prediction", icon: "target" }, { value: "opinion", label: "Opinion", icon: "forum-outline" }]} value={kind} onChange={setKind} />
          <T v="bodySm" c={colors.textSecondary}>{kind === "prediction" ? "Has a real-world answer. Resolves and counts toward Prediction IQ." : "A matter of taste. Shows the crowd split, never resolves."}</T>
        </View9>
        <Field label="Question (YES/NO)" value={headline} onChangeText={setHeadline} placeholder="e.g. Will RCB win their home opener?" max={120} error={show("headline")} />
        <Field label="Context (optional)" value={desc} onChangeText={setDesc} placeholder="Add a line of context" multiline />
        <View9 style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Category</T>
          <ChipRow items={CATEGORIES} value={category} onChange={setCategory} small />
        </View9>
        <View9 style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Audience</T>
          <ChipRow items={audiences} value={audience} onChange={setAudience} small />
        </View9>
        <View9 style={{ gap: 6 }}>
          <T v="label" c={colors.onSurfaceSecondary}>Calls close in</T>
          <ChipRow items={CLOSES} value={closes} onChange={setCloses} small />
        </View9>
        {kind === "prediction" ? <>
            <Field label="Resolves YES if…" value={rule} onChangeText={setRule} placeholder="YES if RCB win the match at Chinnaswamy" error={show("rule")} />
            <Field label="Resolution source" value={source} onChangeText={setSource} placeholder="e.g. iplt20.com or @official handle" autoCapitalize="none" error={show("source")} hint="Admins check this source before resolving." />
            <View9 style={{ gap: 6 }}>
              <T v="label" c={colors.onSurfaceSecondary}>Result expected</T>
              <ChipRow items={RESOLVES} value={resolves} onChange={setResolves} small />
              <T v="bodySm" c={colors.textSecondary}>Always after calls close, so nobody calls with the answer known.</T>
            </View9>
          </> : null}
        <View9 style={{ flexDirection: "row", gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceSecondary }}>
          <Icon name="shield-check-outline" size={18} color={colors.textSecondary} style={{ flexShrink: 0, marginTop: 1 }} />
          <T v="bodySm" c={colors.textSecondary} style={{ flex: 1 }}>Community guidelines: questions must be objective, money-free and respectful. No hate speech, no private individuals, no betting language.</T>
        </View9>
        {tried && !valid ? <T v="bodySm" c={colors.onNoContainer}>Fix the highlighted fields to continue.</T> : null}
      </View9>
    </Screen>;
}

// src/screens/CallsScreen.js
import React11, { useEffect as useEffect6, useState as useState8 } from "react";
import { View as View10 } from "react-native";
function TrendChart({ points }) {
  const [w, setW] = useState8(0);
  const h = 120;
  const min = Math.min(...points.map((p) => p.value)) - 2;
  const max = Math.max(...points.map((p) => p.value)) + 2;
  const xy = points.map((p, i) => [i / (points.length - 1) * (w - 16) + 8, h - (p.value - min) / (max - min) * (h - 16) - 8]);
  return <View10 onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ gap: space.sm }}>
      <View10 style={{ height: h }}>
        {w > 0 ? <>
            {[0.33, 0.66].map((f) => <View10 key={f} style={{ position: "absolute", left: 0, right: 0, top: h * f, borderTopWidth: 1, borderColor: colors.border, borderStyle: "dashed" }} />)}
            {xy.map(([x, y], i) => <View10 key={`bar${i}`} style={{ position: "absolute", left: x - 7, width: 14, top: y, bottom: 0, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: "rgba(124,92,255,0.12)" }} />)}
            {xy.slice(1).map(([x2, y2], i) => {
    const [x1, y1] = xy[i];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const angle = Math.atan2(y2 - y1, x2 - x1);
    return <View10 key={`seg${i}`} style={{ position: "absolute", left: (x1 + x2) / 2 - len / 2, top: (y1 + y2) / 2 - 1.25, width: len, height: 2.5, borderRadius: 2, backgroundColor: colors.primary, transform: [{ rotate: `${angle}rad` }] }} />;
  })}
            {xy.map(([x, y], i) => {
    const last = i === xy.length - 1;
    const r = last ? 6 : 4.5;
    return <View10 key={`dot${i}`} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: last ? colors.yes : colors.primary, borderWidth: 2, borderColor: colors.surfaceCard }} />;
  })}
          </> : null}
      </View10>
      <View10 style={styles.rowBetween}>
        {points.map((p, i) => <T key={p.label} v="monoSm" c={i === points.length - 1 ? colors.yes : colors.textSecondary} style={{ fontFamily: fonts.mono }}>{p.label}</T>)}
      </View10>
    </View10>;
}
var TABS = [
  { value: "resolved", label: "Resolved" },
  { value: "open", label: "Open" },
  { value: "correct", label: "Correct" },
  { value: "missed", label: "Missed" }
];
function CallsScreen({ navigation, route }) {
  const { state } = useStore();
  const st = getStats(state);
  const [tab2, setTab] = useState8("resolved");
  const [cat, setCat] = useState8("All");
  useEffect6(() => {
    if (route.params?.tab) setTab(route.params.tab);
  }, [route.params?.tab]);
  const trend = [...accuracyTrend.slice(0, -1), { label: "Now", value: +st.accuracy.toFixed(1) }];
  const delta = (trend[trend.length - 1].value - trend[0].value).toFixed(1);
  const mine = Object.entries(state.calls).map(([id, call]) => ({ q: state.questions.find((x) => x.id === id), call })).filter(({ q }) => q && !q.opinion && q.status !== "review").sort((a, b) => (b.call.at || 0) - (a.call.at || 0));
  const list = mine.filter(({ q, call }) => {
    if (cat !== "All" && q.category !== cat) return false;
    const right = q.status === "resolved" && call.choice === q.outcome;
    if (tab2 === "open") return q.status === "open";
    if (tab2 === "resolved") return q.status === "resolved" || q.status === "void";
    if (tab2 === "correct") return right;
    return q.status === "resolved" && !right;
  });
  const bestShareable = mine.find(({ q, call }) => q.status === "resolved" && q.outcome === call.choice);
  return <Screen
    tabBar
    header={<Header left={<Logo />} title="Prediction IQ" subtitle={`Accuracy \xB7 n = ${st.resolved} resolved calls`} right={<Btn title="Share card" icon="creation" size="sm" variant="tonal" onPress={() => navigation.navigate("ShareCard", { qid: bestShareable?.q.id })} />} />}
  >
      <View10 style={{ flexDirection: "row", flexWrap: "wrap", gap: space.md }}>
        <StatTile label="Prediction IQ" value={fmtNum(st.iq)} sub={`${st.iqThisWeek >= 0 ? "+" : ""}${st.iqThisWeek} this week`} subColor={st.iqThisWeek >= 0 ? colors.yes : colors.no} />
        <StatTile label={`Accuracy (n=${st.resolved})`} value={`${st.accuracy.toFixed(1)}%`} valueColor={colors.yes} sub={`${st.correct} correct \xB7 ${st.missed} missed`} />
        <StatTile label="Resolved calls" value={st.resolved} sub={`${st.open} open, awaiting result`} />
        <StatTile label="Daily streak" value={`${st.streak}d`} valueColor={colors.warning} icon="fire" sub={`${st.freezes} streak freezes`} />
      </View10>

      <Card style={{ gap: space.md }}>
        <View10 style={[styles.rowBetween, { alignItems: "flex-start" }]}>
          <View10 style={{ flexShrink: 1 }}>
            <T v="h3">Accuracy trend</T>
            <T v="bodySm" c={colors.textSecondary}>Last 6 weeks · objectively resolved calls only</T>
          </View10>
          <T v="mono" c={delta >= 0 ? colors.yes : colors.no}>{delta >= 0 ? "+" : ""}{delta}%</T>
        </View10>
        <TrendChart points={trend} />
      </Card>

      <View10 style={{ gap: space.md }}>
        <T v="h3">Category mastery</T>
        <View10 style={{ flexDirection: "row", flexWrap: "wrap", gap: space.md }}>
          {mastery.map((m) => {
    const pct = Math.round(m.correct / m.total * 100);
    return <Card key={m.cat} style={{ flexBasis: "47%", flexGrow: 1, gap: space.sm }}>
                <View10 style={[styles.rowBetween, { alignItems: "flex-start" }]}>
                  <T v="title" style={{ flexShrink: 1 }}>{m.title}</T>
                  <T v="mono" c={colors.onPrimaryContainer}>{pct}%</T>
                </View10>
                <ProgressBar value={pct} />
                <T v="labelSm" c={colors.textSecondary}>{m.correct}/{m.total} resolved</T>
              </Card>;
  })}
        </View10>
      </View10>

      <View10 style={{ gap: space.md }}>
        <T v="h3">Your calls</T>
        <ChipRow items={TABS} value={tab2} onChange={setTab} small />
        <ChipRow items={["All", ...CATEGORIES]} value={cat} onChange={setCat} small />
        {list.length ? list.map(({ q, call }) => {
    const right = q.status === "resolved" && call.choice === q.outcome;
    const agreed = call.choice === "YES" ? q.yesPct : 100 - q.yesPct;
    return <Card key={q.id} onPress={() => navigation.navigate("Question", { qid: q.id })} style={{ gap: space.sm }}>
              <View10 style={styles.rowBetween}>
                <T v="labelSm" c={colors.textSecondary}>{q.category} · {q.date || "Today"}</T>
                {q.status === "open" ? <Badge label="Open" /> : q.status === "void" ? <Badge tone="neutral" label="Voided" /> : <Badge tone={right ? "yes" : "no"} label={right ? "Correct" : "Missed"} />}
              </View10>
              <T v="title">{q.headline}</T>
              <View10 style={[styles.rowBetween, { paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border, flexWrap: "wrap" }]}>
                <View10 style={[styles.row, { gap: space.md, flexWrap: "wrap", flexShrink: 1 }]}>
                  <T v="labelSm">You: <T v="labelSm" c={call.choice === "YES" ? colors.yes : colors.no}>{call.choice}</T> · {convictionLabel(call.conviction)}</T>
                  <T v="labelSm" c={colors.textSecondary}>{q.status === "open" ? "Result pending" : q.status === "void" ? "No IQ change" : `Result: ${q.outcome}`}</T>
                  <T v="labelSm" c={colors.textSecondary}>{agreed}% agreed</T>
                </View10>
                {right ? <Btn title="I called it" icon="share-variant" size="sm" onPress={() => navigation.navigate("ShareCard", { qid: q.id })} /> : null}
              </View10>
            </Card>;
  }) : <EmptyState icon="timer-sand" title={tab2 === "open" ? "No open calls" : "Nothing here yet"} body={tab2 === "open" ? "Make calls on the Pulse tab. They show here until they resolve." : "Try another filter."} action={tab2 === "open" ? "Go to Pulse" : null} onAction={() => navigation.navigate("Pulse")} />}
      </View10>
    </Screen>;
}

// src/screens/ShareCardScreen.js
import React12, { useRef as useRef5, useState as useState9 } from "react";
import { View as View11, Share as Share2, Linking, Platform as Platform5 } from "react-native";
import { LinearGradient as LinearGradient3 } from "expo-linear-gradient";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as Clipboard from "expo-clipboard";
var TEMPLATES = [
  { value: "minimal", label: "Minimal dark" },
  { value: "violet", label: "Electric violet" },
  { value: "midnight", label: "Midnight" },
  { value: "stadium", label: "Category art" }
];
function bgFor(tpl, category) {
  if (tpl === "violet") return ["#3B2A8C", "#231B42", "#120E24"];
  if (tpl === "midnight") return ["#0B1220", "#14213D", "#231B42"];
  if (tpl === "stadium") return (categoryArt[category] || categoryArt.Everyday).grad;
  return [colors.surfaceCard, colors.surfaceCard, colors.surfaceSecondary];
}
function ShareCardScreen({ navigation, route }) {
  const { state, dispatch } = useStore();
  const st = getStats(state);
  const [tpl, setTpl] = useState9("minimal");
  const cardRef = useRef5(null);
  const fallback = Object.entries(state.calls).map(([id, c]) => ({ q: state.questions.find((x) => x.id === id), c })).find(({ q: q2, c }) => q2 && q2.status === "resolved" && q2.outcome === c.choice);
  const q = state.questions.find((x) => x.id === route.params?.qid) || fallback?.q;
  const call = q ? state.calls[q.id] : null;
  const valid = q && call && q.status === "resolved" && q.outcome === call.choice;
  if (!valid) {
    return <Screen header={<Header onBack={() => navigation.goBack()} title="I Called It" />}>
        <EmptyState icon="trophy-outline" title="No verified wins to share yet" body="Cards unlock only for calls that resolved in your favour, so every card is real." action="See open calls" onAction={() => navigation.navigate("Tabs", { screen: "Calls", params: { tab: "open" } })} />
      </Screen>;
  }
  const crowdRight = call.choice === "YES" ? q.yesPct : 100 - q.yesPct;
  const caption = `I called it! "${q.headline}" \u2192 ${q.outcome}. Only ${crowdRight}% of ${fmtK(q.total)} callers got it right. My Prediction IQ: ${st.iq}. Call it. Prove it. #CallIt`;
  const shareImage = async () => {
    try {
      const uri = await captureRef(cardRef, { format: "png", quality: 1, result: "tmpfile" });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "Share your I Called It card" });
      } else {
        await Share2.share({ message: caption });
      }
    } catch (e) {
      dispatch({ type: "TOAST", msg: Platform5.OS === "web" ? "Image sharing works in the Expo Go app" : "Couldn\u2019t create the image. Try again." });
    }
  };
  const whatsapp = async () => {
    const url = `whatsapp://send?text=${encodeURIComponent(caption)}`;
    try {
      await Linking.openURL(url);
    } catch (e) {
      Share2.share({ message: caption }).catch(() => {
      });
    }
  };
  const copy = async () => {
    await Clipboard.setStringAsync(caption);
    dispatch({ type: "TOAST", msg: "Caption copied" });
  };
  return <Screen header={<Header onBack={() => navigation.goBack()} title="I Called It" subtitle="9:16 story card" right={<Badge tone="yes" icon="check-decagram" label="Verified result" />} />}>
      <View11 style={{ alignItems: "center" }}>
        <View11 ref={cardRef} collapsable={false} style={{ width: 300, aspectRatio: 9 / 16, borderRadius: radius.xxl, overflow: "hidden", borderWidth: 1, borderColor: tpl === "minimal" ? colors.border : colors.primary }}>
          <LinearGradient3 colors={bgFor(tpl, q.category)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, padding: space.xl, justifyContent: "space-between" }}>
            <View11 style={styles.rowBetween}>
              <View11 style={styles.row}><Logo size={28} /><T v="title">CallIt</T></View11>
              <Badge label={q.category} />
            </View11>
            <View11 style={{ gap: space.md }}>
              <View11 style={styles.row}>
                <Icon name="check-decagram" size={18} color={colors.yes} />
                <T v="mono" c={colors.yes} style={{ letterSpacing: 1.5 }}>I CALLED IT!</T>
              </View11>
              <T v="h2" style={{ fontSize: 24, lineHeight: 30 }}>{q.headline}</T>
              <View11 style={{ flexDirection: "row", gap: space.sm }}>
                <View11 style={cardBox}>
                  <T v="labelSm" c={colors.textSecondary}>My call</T>
                  <T v="h3" c={call.choice === "YES" ? colors.yes : colors.no}>{call.choice}</T>
                  <T v="labelSm" c={colors.textSecondary}>{convictionLabel(call.conviction)}</T>
                </View11>
                <View11 style={cardBox}>
                  <T v="labelSm" c={colors.textSecondary}>Final result</T>
                  <T v="h3">{q.outcome}{q.finalNote ? ` (${q.finalNote})` : ""}</T>
                  <T v="labelSm" c={colors.textSecondary}>Source verified</T>
                </View11>
              </View11>
              <View11 style={[cardBoxBase, { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
                <View11 style={{ flexShrink: 1 }}>
                  <T v="labelSm" c={colors.textSecondary}>Crowd who got it right</T>
                  <T v="mono">{crowdRight}% of {fmtK(q.total)} (sample)</T>
                </View11>
                <View11 style={{ alignItems: "flex-end" }}>
                  <T v="labelSm" c={colors.textSecondary}>My IQ</T>
                  <T v="mono" c={colors.onPrimaryContainer}>{st.iq}</T>
                </View11>
              </View11>
            </View11>
            <View11 style={[styles.rowBetween, { paddingTop: space.md, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.12)" }]}>
              <T v="mono" c={colors.textSecondary} style={{ fontSize: 12 }}>@{state.user.handle}</T>
              <T v="labelSm" c={colors.textSecondary}>Call it. Prove it.</T>
            </View11>
          </LinearGradient3>
        </View11>
      </View11>

      <View11 style={{ gap: space.sm }}>
        <T v="label" c={colors.textSecondary}>Card style</T>
        <ChipRow items={TEMPLATES} value={tpl} onChange={setTpl} small />
      </View11>

      <View11 style={{ gap: space.md }}>
        <Btn title="Share image" icon="image-outline" size="lg" onPress={shareImage} />
        <View11 style={{ flexDirection: "row", gap: space.md }}>
          <Btn title="WhatsApp" icon="whatsapp" variant="secondary" full onPress={whatsapp} />
          <Btn title="Copy caption" icon="content-copy" variant="secondary" full onPress={copy} />
        </View11>
        <T v="bodySm" c={colors.textSecondary} style={{ textAlign: "center" }}>Share image opens your phone's share sheet, so you can post it to Instagram Stories or save it.</T>
      </View11>
    </Screen>;
}
var cardBoxBase = { padding: space.md, borderRadius: radius.md, backgroundColor: "rgba(8,12,21,0.55)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", gap: 2 };
var cardBox = { ...cardBoxBase, flex: 1 };

// src/screens/GangsScreen.js
import React13, { useState as useState10 } from "react";
import { View as View12, Pressable as Pressable6 } from "react-native";
import * as Clipboard2 from "expo-clipboard";
async function copyInvite(gang, dispatch) {
  await Clipboard2.setStringAsync(`Join my gang "${gang.name}" on CallIt with code ${gang.code}`);
  dispatch({ type: "TOAST", msg: `Invite code ${gang.code} copied` });
}
function GangSheet({ mode, onClose }) {
  const { state, dispatch } = useStore();
  const [value, setValue] = useState10("");
  const create = mode === "create";
  const v = value.trim();
  let error = null;
  if (v && create && (v.length < 3 || v.length > 32)) error = "Gang names are 3\u201332 characters.";
  if (v && create && state.gangs.some((g) => g.name.toLowerCase() === v.toLowerCase())) error = "You already have a gang with this name.";
  if (v && !create && !/^CALLIT-[A-Z]{3}-\d{2}$/i.test(v)) error = "Codes look like CALLIT-BLR-94.";
  if (v && !create && state.gangs.some((g) => g.code.toUpperCase() === v.toUpperCase())) error = "You\u2019re already in this gang.";
  const submit = () => {
    if (create) {
      dispatch({ type: "CREATE_GANG", name: v });
      dispatch({ type: "TOAST", msg: `"${v}" created \xB7 share the invite code` });
    } else {
      dispatch({ type: "JOIN_GANG", code: v.toUpperCase(), name: "Indiranagar IPL Crew", members: 9 });
      dispatch({ type: "TOAST", msg: "Joined Indiranagar IPL Crew" });
    }
    setValue("");
    onClose();
  };
  return <Sheet visible={!!mode} onClose={onClose} title={create ? "Create a gang" : "Join with invite code"} subtitle={create ? "Up to 50 friends. Weekly accuracy battles." : "Ask a friend for their gang code. Try CALLIT-BLR-21."}>
      <Field
    label={create ? "Gang name" : "Invite code"}
    value={value}
    onChangeText={setValue}
    placeholder={create ? "e.g. Indiranagar IPL Crew" : "CALLIT-BLR-94"}
    autoCapitalize={create ? "words" : "characters"}
    error={error}
    autoFocus
  />
      <Btn title={create ? "Create gang" : "Join gang"} disabled={!v || !!error} onPress={submit} />
    </Sheet>;
}
function GangsScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [sheet, setSheet] = useState10(null);
  const b = gangBattle;
  const homeLead = b.home.acc >= b.away.acc;
  return <Screen
    tabBar
    header={<Header left={<Logo />} title="Gangs" subtitle="Squad battles & group debates" right={<>
          <Btn title="Join" size="sm" variant="secondary" onPress={() => setSheet("join")} />
          <Btn title="Create" icon="plus" size="sm" onPress={() => setSheet("create")} />
        </>} />}
  >
      <Card style={{ gap: space.md }}>
        <View12 style={styles.rowBetween}>
          <Badge label="Weekly gang battle" />
          <T v="monoSm" c={colors.textSecondary}>Ends {b.ends}</T>
        </View12>
        <View12 style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <View12 style={{ flex: 1, gap: 2 }}>
            <T v="title">{b.home.name}</T>
            <T v="mono" c={homeLead ? colors.onPrimaryContainer : colors.textSecondary}>{b.home.acc}% avg</T>
          </View12>
          <View12 style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceSecondary, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border }}>
            <T v="labelSm" c={colors.textSecondary}>VS</T>
          </View12>
          <View12 style={{ flex: 1, gap: 2, alignItems: "flex-end" }}>
            <T v="title" style={{ textAlign: "right" }}>{b.away.name}</T>
            <T v="mono" c={!homeLead ? colors.onPrimaryContainer : colors.textSecondary}>{b.away.acc}% avg</T>
          </View12>
        </View12>
        <View12 style={{ height: 8, borderRadius: 8, overflow: "hidden", flexDirection: "row", backgroundColor: colors.surfaceSecondary }}>
          <View12 style={{ flex: b.home.acc, backgroundColor: colors.primary }} />
          <View12 style={{ width: 2 }} />
          <View12 style={{ flex: b.away.acc, backgroundColor: colors.borderStrong }} />
        </View12>
        <T v="bodySm" c={colors.textSecondary}>Your gang leads by {(b.home.acc - b.away.acc).toFixed(1)} pts. Resolved calls only count.</T>
      </Card>

      <View12 style={{ gap: space.md }}>
        <SectionTitle title="My gangs" subtitle={`${state.gangs.length} gangs`} />
        {state.gangs.length ? state.gangs.map((g) => <Card key={g.id} onPress={() => navigation.navigate("GangDetail", { id: g.id })} style={{ gap: space.md }}>
            <View12 style={{ flexDirection: "row", gap: space.md, alignItems: "center" }}>
              <View12 style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.primaryContainer, alignItems: "center", justifyContent: "center" }}>
                <Icon name="account-group" size={24} color={colors.onPrimaryContainer} />
              </View12>
              <View12 style={{ flex: 1, gap: 2 }}>
                <T v="title">{g.name}</T>
                <T v="bodySm" c={colors.textSecondary}>{g.members} member{g.members === 1 ? "" : "s"} · weekly leader @{g.winner}</T>
              </View12>
              <Icon name="chevron-right" size={22} color={colors.textSecondary} />
            </View12>
            <View12 style={[styles.rowBetween, { paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border }]}>
              <T v="labelSm" c={colors.textSecondary}>Your rank: <T v="labelSm">#{g.yourRank} in gang</T></T>
              <Pressable6 onPress={() => copyInvite(g, dispatch)} hitSlop={8} style={styles.row}>
                <Icon name="link-variant" size={15} color={colors.onPrimaryContainer} />
                <T v="label" c={colors.onPrimaryContainer}>Copy invite</T>
              </Pressable6>
            </View12>
          </Card>) : <EmptyState icon="account-group-outline" title="No gangs yet" body="Create one for your hostel, office or watch-party crew." action="Create a gang" onAction={() => setSheet("create")} />}
      </View12>

      <View12 style={{ gap: space.md }}>
        <SectionTitle title="Friend activity" />
        {friendActivity.map((a) => <Card key={a.id} style={{ flexDirection: "row", gap: space.md, alignItems: "flex-start" }}>
            <Avatar handle={a.user} size={36} />
            <View12 style={{ flex: 1, gap: 2 }}>
              <T v="bodySm"><T v="label">@{a.user}</T> {a.text}</T>
              <T v="labelSm" c={colors.textSecondary}>{a.meta}</T>
            </View12>
          </Card>)}
      </View12>
      <GangSheet mode={sheet} onClose={() => setSheet(null)} />
    </Screen>;
}
function GangDetailScreen({ navigation, route }) {
  const { state, dispatch } = useStore();
  const g = state.gangs.find((x) => x.id === route.params?.id);
  const [confirm, setConfirm] = useState10(false);
  if (!g) {
    return <Screen header={<Header onBack={() => navigation.goBack()} title="Gang" />}>
        <EmptyState icon="account-group-outline" title="You left this gang" action="Back to Gangs" onAction={() => navigation.goBack()} />
      </Screen>;
  }
  const qs = state.questions.filter((q) => q.kind === "gang" && q.gangId === g.id);
  return <Screen header={<Header onBack={() => navigation.goBack()} title={g.name} subtitle={`${g.members} members \xB7 code ${g.code}`} right={<Btn title="Invite" icon="link-variant" size="sm" variant="tonal" onPress={() => copyInvite(g, dispatch)} />} />}>
      <Card style={{ gap: space.md }}>
        <View12 style={styles.rowBetween}>
          <T v="h3">Gang leaderboard</T>
          <Badge tone="warning" icon="fire" label="Weekly battle" />
        </View12>
        {g.board.map((m, i) => {
    const you = m.handle === state.user.handle;
    return <View12 key={m.handle} style={[styles.rowBetween, { paddingVertical: space.sm, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }]}>
              <View12 style={styles.row}>
                <T v="mono" c={i === 0 ? colors.warning : colors.textSecondary} style={{ width: 24 }}>{String(i + 1).padStart(2, "0")}</T>
                <Avatar handle={m.handle} size={32} ring={you ? colors.primary : null} />
                <T v="label">@{m.handle}{you ? " (you)" : ""}</T>
              </View12>
              <View12 style={styles.row}>
                <T v="mono" c={colors.yes}>{m.acc.toFixed(1)}%</T>
                <T v="mono" c={colors.warning}>{m.streak}d</T>
              </View12>
            </View12>;
  })}
      </Card>

      <View12 style={{ gap: space.md }}>
        <SectionTitle title="Gang-only calls" action="Ask the gang" onAction={() => navigation.navigate("Ask")} />
        {qs.length ? qs.map((q) => <Card key={q.id} style={{ gap: space.md }}>
            <Badge label="Gang-only" />
            <T v="h3">{q.headline}</T>
            <CallPanel q={q} compact />
          </Card>) : <EmptyState icon="forum-outline" title="No gang calls yet" body="Ask something only your gang can call." action="Ask the gang" onAction={() => navigation.navigate("Ask")} />}
      </View12>

      {confirm ? <Card tone="secondary" style={{ gap: space.md }}>
          <T v="title">Leave {g.name}?</T>
          <T v="bodySm" c={colors.textSecondary}>Your calls stay on your profile. You can rejoin with the invite code.</T>
          <View12 style={{ flexDirection: "row", gap: space.md }}>
            <Btn title="Cancel" variant="secondary" full onPress={() => setConfirm(false)} />
            <Btn title="Leave gang" variant="tonal" full onPress={() => {
    dispatch({ type: "LEAVE_GANG", id: g.id });
    dispatch({ type: "TOAST", msg: `Left ${g.name}` });
    navigation.goBack();
  }} />
          </View12>
        </Card> : <Btn title="Leave gang" variant="ghost" icon="logout" size="sm" onPress={() => setConfirm(true)} />}
    </Screen>;
}

// src/screens/RanksScreen.js
import React14, { useState as useState11 } from "react";
import { View as View13 } from "react-native";
var SCOPES = ["National", "City", "Friends", "Weekly", "Monthly"];
function metric(scope, r) {
  if (scope === "Weekly") return { main: `+${r.weekly} IQ`, sub: "this week" };
  if (scope === "Monthly") return { main: `+${r.monthly} IQ`, sub: "this month" };
  return { main: `${fmtNum(r.iq)} IQ`, sub: `${r.acc.toFixed(1)}% \xB7 ${r.resolved} resolved` };
}
function Podium({ top, scope, you }) {
  const order = [top[1], top[0], top[2]].filter(Boolean);
  return <View13 style={{ flexDirection: "row", gap: space.sm, alignItems: "flex-end" }}>
      {order.map((r) => {
    const first = r === top[0];
    const m = metric(scope, r);
    const isYou = r.handle === you;
    return <View13 key={r.handle} style={{ flex: 1, alignItems: "center", gap: 6, paddingVertical: first ? space.lg : space.md, paddingHorizontal: 6, borderRadius: radius.lg, borderWidth: 1, borderColor: first ? colors.primary : isYou ? colors.borderStrong : colors.border, backgroundColor: first ? colors.primaryContainer : colors.surfaceCard }}>
            <T v="mono" c={first ? colors.warning : colors.textSecondary}>#{top.indexOf(r) + 1}</T>
            <Avatar handle={r.handle} size={first ? 56 : 46} ring={first ? colors.warning : isYou ? colors.primary : null} />
            <T v="label" numberOfLines={1}>@{r.handle}</T>
            <T v="mono" c={colors.onPrimaryContainer} style={{ fontSize: 12 }}>{m.main}</T>
            <T v="labelSm" c={colors.textSecondary} numberOfLines={1}>{scope === "Weekly" || scope === "Monthly" ? m.sub : `${r.acc.toFixed(1)}% acc`}</T>
            {isYou ? <T v="labelSm" c={colors.onPrimaryContainer}>You</T> : null}
          </View13>;
  })}
    </View13>;
}
function Row({ r, rank, scope, you, pinned }) {
  const m = metric(scope, r);
  const isYou = r.handle === you;
  return <Card style={[{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md }, isYou && { borderColor: colors.primary, backgroundColor: pinned ? colors.primaryContainer : colors.surfaceCard }]}>
      <T v="mono" c={colors.textSecondary} style={{ width: 30 }}>#{rank}</T>
      <Avatar handle={r.handle} size={38} ring={isYou ? colors.primary : null} />
      <View13 style={{ flex: 1, gap: 2 }}>
        <T v="labelLg" numberOfLines={1}>@{r.handle}{isYou ? " \xB7 you" : ""}</T>
        <T v="labelSm" c={colors.textSecondary} numberOfLines={1}>{r.city}</T>
      </View13>
      <View13 style={{ alignItems: "flex-end", gap: 2 }}>
        <T v="mono">{m.main}</T>
        <T v="labelSm" c={colors.textSecondary}>{m.sub}</T>
      </View13>
    </Card>;
}
function RanksScreen() {
  const { state } = useStore();
  const st = getStats(state);
  const [scope, setScope] = useState11("National");
  const [city, setCity] = useState11(state.user.city);
  const you = state.user.handle;
  const pool = rankPool.map((r) => r.you ? { ...r, handle: you, city: state.user.city, iq: st.iq, acc: st.accuracy, resolved: st.resolved, weekly: st.iqThisWeek } : r);
  let list = pool;
  if (scope === "City") list = pool.filter((r) => r.city === city);
  if (scope === "Friends") list = pool.filter((r) => r.handle === you || state.following.includes(r.handle));
  const key = scope === "Weekly" ? "weekly" : scope === "Monthly" ? "monthly" : "iq";
  list = [...list].sort((a, b) => b[key] - a[key]);
  const youIdx = list.findIndex((r) => r.handle === you);
  const youVisible = youIdx > -1 && youIdx < 10;
  return <Screen tabBar header={<Header left={<Logo />} title="Ranks" subtitle="By Prediction IQ · min. 20 resolved calls" />}>
      <ChipRow items={SCOPES} value={scope} onChange={setScope} small />
      {scope === "City" ? <ChipRow items={RANK_CITIES} value={city} onChange={setCity} small /> : null}

      {list.length === 0 ? <EmptyState icon="map-marker-question-outline" title={`No ranked callers in ${city} yet`} body="Callers need 20 resolved calls to rank. Invite friends from your city to start a board." /> : <>
          {list.length >= 3 ? <Podium top={list.slice(0, 3)} scope={scope} you={you} /> : null}
          <View13 style={{ gap: space.sm }}>
            {list.slice(list.length >= 3 ? 3 : 0, 10).map((r, i) => <Row key={r.handle} r={r} rank={(list.length >= 3 ? 4 : 1) + i} scope={scope} you={you} />)}
          </View13>
          {scope === "Friends" ? <View13 style={{ gap: space.sm }}>
              <T v="label" c={colors.textSecondary}>Suggested callers to follow</T>
              {pool.filter((r) => r.handle !== you && !state.following.includes(r.handle)).slice(0, 3).map((r) => <Card key={r.handle} style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md }}>
                  <Avatar handle={r.handle} size={34} />
                  <View13 style={{ flex: 1 }}>
                    <T v="label">@{r.handle}</T>
                    <T v="labelSm" c={colors.textSecondary}>{r.city} · {fmtNum(r.iq)} IQ</T>
                  </View13>
                  <FollowBtn handle={r.handle} />
                </Card>)}
            </View13> : null}
        </>}

      {
    /* "You" is always visible, even when outside the top 10 or not in this board */
  }
      {!youVisible ? <View13 style={{ gap: space.sm }}>
          <T v="label" c={colors.textSecondary}>Your position</T>
          {youIdx > -1 ? <Row r={list[youIdx]} rank={youIdx + 1} scope={scope} you={you} pinned /> : <Card style={{ borderColor: colors.primary }}>
              <T v="bodySm" c={colors.textSecondary}>{`You're ranked in ${state.user.city}. Switch city to see your spot.`}</T>
            </Card>}
        </View13> : <Card tone="secondary" style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <Avatar handle={you} size={34} ring={colors.primary} />
          <T v="bodySm" style={{ flex: 1 }}>You're <T v="label" c={colors.onPrimaryContainer}>#{youIdx + 1}</T> on the {scope.toLowerCase()} board{scope === "City" ? ` for ${city}` : ""}.</T>
        </Card>}
    </Screen>;
}

// src/screens/ProfileScreen.js
import React15 from "react";
import { View as View14, Share as Share3 } from "react-native";
var LEVEL_FLOORS = [0, 1100, 1300, 1700];
function ProfileScreen({ navigation }) {
  const { state } = useStore();
  const st = getStats(state);
  const u = state.user;
  const lvl = LEVEL_FLOORS.filter((f) => st.iq >= f).length - 1;
  const next = LEVEL_FLOORS[lvl + 1];
  const pct = next ? (st.iq - LEVEL_FLOORS[lvl]) / (next - LEVEL_FLOORS[lvl]) * 100 : 100;
  return <Screen tabBar header={<Header title="Profile" right={<IconBtn icon="cog-outline" label="Settings" onPress={() => navigation.navigate("Settings")} />} />}>
      <Card style={{ gap: space.lg }}>
        <View14 style={{ flexDirection: "row", gap: space.lg, alignItems: "center" }}>
          <Avatar handle={u.handle} size={76} ring={colors.primary} />
          <View14 style={{ flex: 1, gap: 4 }}>
            <T v="h2" numberOfLines={1}>{u.name}</T>
            <Badge label={levels[lvl]} icon="star-four-points" />
            <T v="mono" c={colors.textSecondary} style={{ fontSize: 12 }}>@{u.handle} · {u.id}</T>
            <T v="bodySm" c={colors.textSecondary} numberOfLines={1}>{u.city} · {u.interests.slice(0, 2).join(" & ")} calls</T>
          </View14>
        </View14>
        <View14 style={{ flexDirection: "row", paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.border }}>
          {[
    [fmtNum(st.iq), "IQ", colors.onSurface],
    [`${st.accuracy.toFixed(1)}%`, "Accuracy", colors.yes],
    [st.resolved, "Resolved", colors.onSurface],
    [`${st.streak}d`, "Streak", colors.warning]
  ].map(([v, l, c]) => <View14 key={l} style={{ flex: 1, alignItems: "center", gap: 2 }}>
              <T v="h3" c={c} style={{ fontVariant: ["tabular-nums"] }}>{v}</T>
              <T v="labelSm" c={colors.textSecondary}>{l}</T>
            </View14>)}
        </View14>
        <View14 style={{ flexDirection: "row", gap: space.md }}>
          <Btn title="Share profile" icon="share-variant-outline" variant="secondary" full onPress={() => Share3.share({ message: `I'm @${u.handle} on CallIt \u2014 Prediction IQ ${st.iq}, ${st.accuracy.toFixed(1)}% accurate over ${st.resolved} calls. Think you can beat me?` }).catch(() => {
  })} />
          <Btn title="View calls" icon="chart-box-outline" full onPress={() => navigation.navigate("Calls")} />
        </View14>
      </Card>

      <Card style={{ gap: space.md }}>
        <View14 style={styles.rowBetween}>
          <T v="h3">Progression</T>
          <T v="mono" c={colors.textSecondary} style={{ fontSize: 12 }}>Level {lvl + 1} · {levels[lvl]}</T>
        </View14>
        <ProgressBar value={pct} height={10} />
        <View14 style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {levels.map((l, i) => <View14 key={l} style={{ paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: i === lvl ? colors.primaryContainer : "transparent", borderWidth: 1, borderColor: i === lvl ? colors.primary : colors.border }}>
              <T v="labelSm" c={i <= lvl ? colors.onSurface : colors.textMuted}>{l}</T>
            </View14>)}
        </View14>
        {next ? <T v="bodySm" c={colors.textSecondary}>{fmtNum(next - st.iq)} IQ to {levels[lvl + 1]}</T> : <T v="bodySm" c={colors.textSecondary}>Top level reached.</T>}
      </Card>

      <View14 style={{ flexDirection: "row", gap: space.md }}>
        <Card style={{ flex: 1, gap: 4 }}>
          <View14 style={styles.row}><Icon name="shield-outline" size={16} color={colors.warning} /><T v="label" c={colors.warning}>Streak freeze</T></View14>
          <T v="h3">{st.freezes} shields</T>
          <T v="bodySm" c={colors.textSecondary}>Protects your {st.streak}-day streak</T>
        </Card>
        <Card style={{ flex: 1, gap: 4 }}>
          <View14 style={styles.row}><Icon name="palette-outline" size={16} color={colors.onPrimaryContainer} /><T v="label" c={colors.onPrimaryContainer}>Card styles</T></View14>
          <T v="h3">4 unlocked</T>
          <T v="bodySm" c={colors.textSecondary}>For I Called It cards</T>
        </Card>
      </View14>

      <View14 style={{ gap: space.md }}>
        <SectionTitle title="Achievement badges" subtitle={`${badges.filter((b) => b.unlocked).length} of ${badges.length} unlocked`} />
        <View14 style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
          {badges.map((b) => <View14 key={b.id} style={{ flexBasis: "48%", flexGrow: 1, flexDirection: "row", alignItems: "center", gap: space.sm, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceCard, opacity: b.unlocked ? 1 : 0.55 }}>
              <View14 style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: b.unlocked ? colors.primaryContainer : colors.surfaceSecondary }}>
                <Icon name={b.unlocked ? b.icon : "lock-outline"} size={17} color={b.unlocked ? colors.onPrimaryContainer : colors.textMuted} />
              </View14>
              <View14 style={{ flex: 1 }}>
                <T v="label" numberOfLines={1}>{b.name}</T>
                {!b.unlocked ? <T v="labelSm" c={colors.textMuted} numberOfLines={1}>{b.hint}</T> : null}
              </View14>
            </View14>)}
        </View14>
      </View14>
    </Screen>;
}

// src/screens/NotificationsScreen.js
import React16 from "react";
import { View as View15, Pressable as Pressable7 } from "react-native";
var META = {
  resolved: { icon: "check-decagram", color: colors.yes, bg: colors.yesContainer, label: "Prediction resolved" },
  missed: { icon: "close-circle-outline", color: colors.no, bg: colors.noContainer, label: "Prediction resolved" },
  void: { icon: "cancel", color: colors.textSecondary, bg: colors.surfaceElevated, label: "Update" },
  invite: { icon: "account-plus-outline", color: colors.onPrimaryContainer, bg: colors.primaryContainer, label: "Gang invitation" },
  rank: { icon: "trending-up", color: colors.onPrimaryContainer, bg: colors.primaryContainer, label: "Ranking change" },
  streak: { icon: "fire", color: colors.warning, bg: colors.warningContainer, label: "Streak reminder" },
  debate: { icon: "forum-outline", color: colors.onPrimaryContainer, bg: colors.primaryContainer, label: "Trending debate" },
  achievement: { icon: "trophy-outline", color: colors.warning, bg: colors.warningContainer, label: "Achievement unlocked" }
};
function NotificationsScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const unread = state.notifications.filter((n) => !n.read).length;
  const open = (n) => {
    haptic("select");
    dispatch({ type: "MARK_READ", id: n.id });
    if (n.target) navigation.navigate(n.target.screen, n.target.params);
  };
  return <Screen header={<Header onBack={() => navigation.goBack()} title="Notifications" subtitle={unread ? `${unread} unread` : "All caught up"} right={unread ? <Btn title="Mark all read" size="sm" variant="ghost" onPress={() => dispatch({ type: "MARK_ALL_READ" })} /> : null} />}>
      {state.notifications.length === 0 ? <EmptyState icon="bell-outline" title="No notifications" /> : null}
      <View15 style={{ gap: space.md }}>
        {state.notifications.map((n) => {
    const m = META[n.type] || META.debate;
    return <Pressable7
      key={n.id}
      onPress={() => n.invite ? dispatch({ type: "MARK_READ", id: n.id }) : open(n)}
      style={({ pressed }) => [{ flexDirection: "row", gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: n.read ? colors.border : colors.primary, backgroundColor: pressed ? colors.surfaceElevated : colors.surfaceCard }]}
    >
              <View15 style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: m.bg, alignItems: "center", justifyContent: "center" }}>
                <Icon name={m.icon} size={20} color={m.color} />
              </View15>
              <View15 style={{ flex: 1, gap: 3 }}>
                <View15 style={styles.rowBetween}>
                  <T v="labelSm" c={m.color === colors.textSecondary ? colors.textSecondary : m.color}>{m.label}</T>
                  <View15 style={styles.row}>
                    <T v="monoSm" c={colors.textSecondary}>{n.time}</T>
                    {!n.read ? <View15 style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} /> : null}
                  </View15>
                </View15>
                <T v="title">{n.title}</T>
                <T v="bodySm" c={colors.textSecondary}>{n.body}</T>
                {n.invite ? <View15 style={{ flexDirection: "row", gap: space.sm, marginTop: space.sm }}>
                    <Btn title="Decline" size="sm" variant="secondary" full onPress={() => dispatch({ type: "INVITE_RESPONSE", nid: n.id, accept: false })} />
                    <Btn title="Join gang" size="sm" full onPress={() => {
      dispatch({ type: "INVITE_RESPONSE", nid: n.id, accept: true });
      dispatch({ type: "TOAST", msg: `Joined ${n.invite.name}` });
    }} />
                  </View15> : null}
              </View15>
            </Pressable7>;
  })}
      </View15>
    </Screen>;
}

// src/screens/SettingsScreen.js
import React17, { useState as useState12 } from "react";
import { View as View16, Switch, Pressable as Pressable8 } from "react-native";
function Row2({ icon, label, value, onPress, right, last }) {
  return <Pressable8 disabled={!onPress} onPress={onPress} style={({ pressed }) => [styles.rowBetween, { paddingVertical: 14, paddingHorizontal: space.lg, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border, backgroundColor: pressed ? colors.surfaceElevated : "transparent" }]}>
      <View16 style={[styles.row, { gap: space.md, flexShrink: 1 }]}>
        <Icon name={icon} size={19} color={colors.textSecondary} />
        <T v="body" numberOfLines={1}>{label}</T>
      </View16>
      {right || (value ? <T v="bodySm" c={colors.textSecondary} numberOfLines={1} style={{ maxWidth: 170 }}>{value}</T> : onPress ? <Icon name="chevron-right" size={20} color={colors.textMuted} /> : null)}
    </Pressable8>;
}
function Toggle({ value, onChange }) {
  return <Switch value={value} onValueChange={onChange} trackColor={{ false: colors.borderStrong, true: colors.primary }} thumbColor="#FFFFFF" activeThumbColor="#FFFFFF" ios_backgroundColor={colors.borderStrong} />;
}
function Group({ title, children }) {
  return <View16 style={{ gap: space.sm }}>
      <T v="label" c={colors.textSecondary} style={{ paddingHorizontal: 4 }}>{title}</T>
      <View16 style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceCard, overflow: "hidden" }}>{children}</View16>
    </View16>;
}
function SettingsScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [confirmReset, setConfirmReset] = useState12(false);
  const u = state.user;
  const set = (key) => (value) => dispatch({ type: "SETTING", key, value });
  const phone = u.phone ? `+91 \u2022\u2022\u2022\u2022\u2022 \u2022${u.phone.slice(-4)}` : "Not added";
  return <Screen header={<Header onBack={() => navigation.goBack()} title="Settings" />}>
      <Group title="Account">
        <Row2 icon="account-outline" label="Name" value={u.name} />
        <Row2 icon="at" label="CallIt ID" value={`@${u.handle} \xB7 ${u.id}`} />
        <Row2 icon="phone-outline" label="Phone" value={phone} />
        <Row2 icon="map-marker-outline" label="City" value={u.city} last />
      </Group>

      <Group title="Notifications">
        <Row2 icon="check-decagram-outline" label="Resolved calls" right={<Toggle value={state.settings.pushResolved} onChange={set("pushResolved")} />} />
        <Row2 icon="account-group-outline" label="Gang activity" right={<Toggle value={state.settings.pushGang} onChange={set("pushGang")} />} />
        <Row2 icon="fire" label="Streak reminders" right={<Toggle value={state.settings.pushStreak} onChange={set("pushStreak")} />} last />
      </Group>

      <Group title="Experience">
        <Row2 icon="vibrate" label="Haptic feedback" right={<Toggle value={state.settings.haptics} onChange={set("haptics")} />} />
        <Row2 icon="file-document-outline" label="Community guidelines" onPress={() => dispatch({ type: "TOAST", msg: "Objective, money-free, respectful. No private individuals." })} last />
      </Group>

      <Card tone="secondary" style={{ gap: 6 }}>
        <View16 style={styles.row}><Icon name="information-outline" size={17} color={colors.onPrimaryContainer} /><T v="label" c={colors.onPrimaryContainer}>About this prototype</T></View16>
        <T v="bodySm" c={colors.textSecondary}>Crowd numbers, cities and leaderboards are sample data. CallIt is free and money-free: there are no stakes, coins or payouts. Prediction IQ only counts objectively resolved calls.</T>
      </Card>

      <Group title="Team tools (demo only)">
        <Row2 icon="view-dashboard-outline" label="Admin console" onPress={() => navigation.navigate("Admin")} />
        <Row2 icon="restore" label="Reset demo data" onPress={() => setConfirmReset(true)} last />
      </Group>

      {confirmReset ? <Card style={{ gap: space.md, borderColor: colors.warning }}>
          <T v="title">Reset the demo?</T>
          <T v="bodySm" c={colors.textSecondary}>Clears your calls, takes and gangs from this session and starts onboarding again.</T>
          <View16 style={{ flexDirection: "row", gap: space.md }}>
            <Btn title="Cancel" variant="secondary" full onPress={() => setConfirmReset(false)} />
            <Btn title="Reset" variant="tonal" full onPress={() => dispatch({ type: "RESET" })} />
          </View16>
        </Card> : null}

      <T v="monoSm" c={colors.textMuted} style={{ textAlign: "center" }}>CallIt prototype · v0.1.0 · Expo SDK 58</T>
    </Screen>;
}

// src/screens/AdminScreen.js
import React18, { useState as useState13 } from "react";
import { View as View17, Switch as Switch2 } from "react-native";
var TABS2 = ["Overview", "Resolve", "Moderation", "Brand Pulse"];
function ResolveSheet({ q, onClose }) {
  const { state, dispatch } = useStore();
  const [outcome, setOutcome] = useState13("YES");
  const [evidence, setEvidence] = useState13("");
  if (!q) return <Sheet visible={false} onClose={onClose} title="" />;
  const ok = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(evidence.trim());
  const mine = state.calls[q.id];
  const submit = () => {
    dispatch({ type: "RESOLVE", qid: q.id, outcome, evidence: evidence.trim().replace(/^https?:\/\//, "") });
    dispatch({ type: "TOAST", msg: outcome === "VOID" ? "Call voided \xB7 callers notified" : `Resolved ${outcome} \xB7 ${fmtNum(q.total)} IQ scores updated` });
    setEvidence("");
    setOutcome("YES");
    onClose();
  };
  return <Sheet visible={!!q} onClose={onClose} title="Resolve call" subtitle={`"${q.headline}"`}>
      {q.resolution ? <View17 style={{ padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border, gap: 2 }}>
          <T v="label" c={colors.onPrimaryContainer}>Resolution rule</T>
          <T v="bodySm">{q.resolution.rule}</T>
          <T v="labelSm" c={colors.textSecondary}>Expected source: {q.resolution.source}</T>
        </View17> : null}
      <View17 style={{ gap: 6 }}>
        <T v="label" c={colors.onSurfaceSecondary}>Final outcome</T>
        <Segmented options={[{ value: "YES", label: "YES", icon: "check" }, { value: "NO", label: "NO", icon: "close" }, { value: "VOID", label: "Void", icon: "cancel" }]} value={outcome} onChange={setOutcome} />
        <T v="bodySm" c={colors.textSecondary}>{outcome === "VOID" ? "Use Void when the event was cancelled or the rule can\u2019t be applied. Nobody gains or loses IQ." : `Updates ${fmtNum(q.total)} Prediction IQ scores and notifies every caller.`}</T>
      </View17>
      <Field label="Evidence URL" value={evidence} onChangeText={setEvidence} placeholder="e.g. bcci.tv/match-centre/semi-final" autoCapitalize="none" keyboardType="url" error={evidence && !ok ? "Enter a public URL, e.g. bcci.tv/\u2026" : null} hint="Required. Shown on every resolved card." />
      {mine ? <Badge tone="neutral" icon="account" label={`Demo tip: you called ${mine.choice} on this one`} /> : null}
      <Btn title={outcome === "VOID" ? "Void this call" : `Confirm ${outcome}`} disabled={!ok} onPress={submit} />
    </Sheet>;
}
function ScheduleSheet({ visible, onClose }) {
  const { dispatch } = useStore();
  const [headline, setHeadline] = useState13("");
  const [category, setCategory] = useState13("Cricket");
  const valid = headline.trim().length >= 10 && headline.trim().endsWith("?");
  return <Sheet visible={visible} onClose={onClose} title="Schedule a national call" subtitle="Adds to today's India Pulse deck">
      <Field label="Question" value={headline} onChangeText={setHeadline} placeholder="Will India win the toss tonight?" max={120} error={headline && !valid ? 'At least 10 characters, ending with "?"' : null} />
      <View17 style={{ gap: 6 }}>
        <T v="label" c={colors.onSurfaceSecondary}>Category</T>
        <ChipRow items={CATEGORIES} value={category} onChange={setCategory} small />
      </View17>
      <Btn title="Schedule for 7:00 PM IST" disabled={!valid} onPress={() => {
    dispatch({ type: "SCHEDULE_CALL", q: { headline: headline.trim(), category, desc: "Scheduled by the CallIt team.", resolution: { rule: "Resolved by the CallIt team with a public source.", source: "Official source" } } });
    dispatch({ type: "TOAST", msg: "Scheduled \xB7 it\u2019s now in the Pulse deck" });
    setHeadline("");
    onClose();
  }} />
    </Sheet>;
}
function AdminScreen({ navigation }) {
  const { state, dispatch } = useStore();
  const [tab2, setTab] = useState13("Overview");
  const [resolving, setResolving] = useState13(null);
  const [scheduling, setScheduling] = useState13(false);
  const resolvable = state.questions.filter((q) => q.status === "open" && !q.opinion && ["daily", "live", "debate", "gang"].includes(q.kind));
  const resolvedToday = state.questions.filter((q) => q.date === "Today" && (q.status === "resolved" || q.status === "void"));
  return <Screen header={<Header onBack={() => navigation.goBack()} title="CallIt Admin" subtitle="Operations console · demo data" right={<Btn title="Schedule" icon="plus" size="sm" onPress={() => setScheduling(true)} />} />}>
      <ChipRow items={TABS2} value={tab2} onChange={setTab} small />

      {tab2 === "Overview" ? <>
          <View17 style={{ flexDirection: "row", flexWrap: "wrap", gap: space.md }}>
            {adminMetrics.map((m) => <Card key={m.label} style={{ flexBasis: "47%", flexGrow: 1, gap: 4 }}>
                <T v="labelSm" c={colors.textSecondary}>{m.label}</T>
                <T v="h2" style={{ fontVariant: ["tabular-nums"] }}>{m.value}</T>
                <T v="labelSm" c={m.tone === "yes" ? colors.yes : colors.textSecondary}>{m.sub}</T>
              </Card>)}
            <Card style={{ flexBasis: "47%", flexGrow: 1, gap: 4 }} onPress={() => setTab("Moderation")}>
              <T v="labelSm" c={colors.textSecondary}>Pending reports</T>
              <T v="h2" c={colors.warning}>{state.moderation.length}</T>
              <T v="labelSm" c={colors.textSecondary}>Median SLA 18m</T>
            </Card>
          </View17>
          <Card style={{ gap: space.sm }} onPress={() => setTab("Resolve")}>
            <View17 style={styles.rowBetween}><T v="title">Awaiting resolution</T><T v="mono" c={colors.onPrimaryContainer}>{resolvable.length}</T></View17>
            <T v="bodySm" c={colors.textSecondary}>Every resolution needs a public evidence URL before Prediction IQ updates.</T>
          </Card>
          <T v="labelSm" c={colors.textMuted}>Sample operational metrics · zero real-money or wagering flows.</T>
        </> : null}

      {tab2 === "Resolve" ? <View17 style={{ gap: space.md }}>
          {resolvable.length ? resolvable.map((q) => <Card key={q.id} style={{ gap: space.sm }}>
              <View17 style={styles.rowBetween}>
                <T v="labelSm" c={colors.textSecondary}>{q.category} · {q.kind}</T>
                <T v="monoSm" c={colors.textSecondary}>{fmtNum(q.total)} calls</T>
              </View17>
              <T v="title">{q.headline}</T>
              {q.resolution ? <T v="labelSm" c={colors.textSecondary}>Source: {q.resolution.source}</T> : null}
              <View17 style={styles.rowBetween}>
                {state.calls[q.id] ? <Badge tone="neutral" label={`You called ${state.calls[q.id].choice}`} /> : <View17 />}
                <Btn title="Resolve" icon="gavel" size="sm" variant="tonal" onPress={() => setResolving(q)} />
              </View17>
            </Card>) : <EmptyState icon="check-all" title="Nothing to resolve" body="All open predictions are resolved." />}
          {resolvedToday.length ? <View17 style={{ gap: space.sm }}>
              <T v="label" c={colors.textSecondary}>Resolved this session</T>
              {resolvedToday.map((q) => <Card key={q.id} tone="secondary" style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
                  <Badge tone={q.status === "void" ? "neutral" : q.outcome === "YES" ? "yes" : "no"} label={q.status === "void" ? "VOID" : q.outcome} />
                  <T v="bodySm" style={{ flex: 1 }} numberOfLines={2}>{q.headline}</T>
                </Card>)}
            </View17> : null}
        </View17> : null}

      {tab2 === "Moderation" ? <View17 style={{ gap: space.md }}>
          {state.moderation.length ? state.moderation.map((m) => <Card key={m.id} style={{ gap: space.sm }}>
              <View17 style={styles.rowBetween}>
                <Badge tone={m.qid ? "primary" : "warning"} label={m.kind} />
                <T v="labelSm" c={colors.textSecondary}>@{m.who}</T>
              </View17>
              <T v="body">{m.text}</T>
              <View17 style={styles.row}><Icon name="flag-outline" size={14} color={colors.textSecondary} /><T v="labelSm" c={colors.textSecondary}>{m.reason}</T></View17>
              <View17 style={{ flexDirection: "row", gap: space.sm, marginTop: 4 }}>
                {m.qid ? <>
                    <Btn title="Reject" size="sm" variant="secondary" full onPress={() => {
    dispatch({ type: "MODERATE", id: m.id, decision: "reject" });
    dispatch({ type: "TOAST", msg: "Rejected \xB7 author notified" });
  }} />
                    <Btn title="Approve" size="sm" full onPress={() => {
    dispatch({ type: "MODERATE", id: m.id, decision: "approve" });
    dispatch({ type: "TOAST", msg: "Approved \xB7 now live in Debates" });
  }} />
                  </> : <>
                    <Btn title="Dismiss" size="sm" variant="secondary" full onPress={() => {
    dispatch({ type: "MODERATE", id: m.id, decision: "dismiss" });
    dispatch({ type: "TOAST", msg: "Report dismissed" });
  }} />
                    <Btn title="Remove" size="sm" variant="tonal" icon="delete-outline" full onPress={() => {
    dispatch({ type: "MODERATE", id: m.id, decision: "remove" });
    dispatch({ type: "TOAST", msg: "Removed \xB7 user warned" });
  }} />
                  </>}
              </View17>
            </Card>) : <EmptyState icon="shield-check-outline" title="Queue is clear" body="New reports and user questions appear here." />}
        </View17> : null}

      {tab2 === "Brand Pulse" ? <View17 style={{ gap: space.md }}>
          {state.campaigns.map((c) => <Card key={c.id} style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
              <View17 style={{ flex: 1, gap: 2 }}>
                <T v="title">{c.brand} · {c.title}</T>
                <T v="labelSm" c={colors.textSecondary}>{c.calls} sample calls · {c.ctr} CTR · {c.active ? "Active" : "Paused"}</T>
              </View17>
              <Switch2 value={c.active} onValueChange={() => dispatch({ type: "TOGGLE_CAMPAIGN", id: c.id })} trackColor={{ false: colors.borderStrong, true: colors.primary }} thumbColor="#FFFFFF" activeThumbColor="#FFFFFF" />
            </Card>)}
          <T v="labelSm" c={colors.textMuted}>Pause Nimbus Phones and the sponsored card disappears from the Pulse tab.</T>
        </View17> : null}

      <ResolveSheet q={resolving} onClose={() => setResolving(null)} />
      <ScheduleSheet visible={scheduling} onClose={() => setScheduling(false)} />
    </Screen>;
}

// App.js
var Stack = createNativeStackNavigator();
var Tab = createBottomTabNavigator();
var TABS3 = {
  Pulse: ["lightning-bolt-outline", "lightning-bolt"],
  Calls: ["chart-box-outline", "chart-box"],
  Gangs: ["account-group-outline", "account-group"],
  Ranks: ["podium", "podium"],
  Profile: ["account-circle-outline", "account-circle"]
};
function CallItTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets4();
  return <View18 style={{ flexDirection: "row", height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom, backgroundColor: colors.surfaceSecondary, borderTopWidth: 1, borderTopColor: colors.border }}>
      {state.routes.map((route, index) => {
    const focused = state.index === index;
    const [off, on] = TABS3[route.name];
    const onPress = () => {
      const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) {
        haptic("select");
        navigation.navigate(route.name);
      }
    };
    return <Pressable9 key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={route.name} style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 4 }}>
            <View18 style={{ paddingHorizontal: 14, paddingVertical: 3, borderRadius: radius.full, backgroundColor: focused ? colors.primaryContainer : "transparent" }}>
              <Icon name={focused ? on : off} size={21} color={focused ? colors.onPrimaryContainer : colors.textSecondary} />
            </View18>
            <T v="labelSm" c={focused ? colors.onSurface : colors.textSecondary}>{route.name}</T>
          </Pressable9>;
  })}
    </View18>;
}
function Tabs() {
  return <Tab.Navigator tabBar={(props) => <CallItTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tab.Screen name="Pulse" component={PulseHomeScreen} />
      <Tab.Screen name="Calls" component={CallsScreen} />
      <Tab.Screen name="Gangs" component={GangsScreen} />
      <Tab.Screen name="Ranks" component={RanksScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>;
}
var navTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.background, card: colors.surfaceSecondary, border: colors.border, primary: colors.primary, text: colors.onSurface, notification: colors.primary }
};
function Root() {
  const { state } = useStore();
  useEffect7(() => {
    setHapticsEnabled(state.settings.haptics);
  }, [state.settings.haptics]);
  return <View18 style={{ flex: 1, backgroundColor: colors.background }}>
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right", contentStyle: { backgroundColor: colors.background } }}>
          {!state.onboarded ? <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: "fade" }} /> : <>
              <Stack.Screen name="Tabs" component={Tabs} options={{ animation: "fade" }} />
              <Stack.Screen name="LivePulse" component={LivePulseScreen} />
              <Stack.Screen name="Debates" component={DebatesScreen} />
              <Stack.Screen name="Question" component={QuestionDetailScreen} />
              <Stack.Screen name="Ask" component={AskCrowdScreen} options={{ animation: "slide_from_bottom" }} />
              <Stack.Screen name="ShareCard" component={ShareCardScreen} />
              <Stack.Screen name="GangDetail" component={GangDetailScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
              <Stack.Screen name="Admin" component={AdminScreen} />
            </>}
        </Stack.Navigator>
      </NavigationContainer>
      <Toast toast={state.toast} />
    </View18>;
}
function App() {
  const [loaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, JetBrainsMono_600SemiBold });
  return <SafeAreaProvider>
      <StatusBar style="light" />
      {loaded ? <StoreProvider>
          <Root />
        </StoreProvider> : <View18 style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", gap: space.md }}>
          <ActivityIndicator color={colors.primary} />
        </View18>}
    </SafeAreaProvider>;
}
export {
  App as default
};
