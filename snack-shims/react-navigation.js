// Minimal drop-in for the subset of React Navigation v7 that CallIt uses.
// Used ONLY for the Expo Snack build (Snack's package server can't build
// react-native-screens for SDK 58). The real app uses @react-navigation/*.
import React, {
  createContext, useContext, useEffect, useMemo, useRef, useState, useCallback,
  Children, isValidElement, Fragment,
} from 'react';
import { View, Animated, Dimensions, BackHandler, Platform, StyleSheet, Easing } from 'react-native';

export const DarkTheme = {
  dark: true,
  colors: { primary: '#7C5CFF', background: '#080C15', card: '#111827', text: '#FFFFFF', border: '#262D3D', notification: '#7C5CFF' },
  fonts: {},
};
export const DefaultTheme = DarkTheme;

const NavCtx = createContext(null);

function flattenScreens(children) {
  const out = [];
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    if (c.type === Fragment) { out.push(...flattenScreens(c.props.children)); return; }
    out.push(c.props);
  });
  return out;
}

export function NavigationContainer({ children }) {
  return <View style={{ flex: 1 }}>{children}</View>;
}

export function useFocusEffect(effect) {
  useEffect(() => effect(), [effect]);
}

let seq = 0;
const mk = (name, params) => ({ key: `${name}-${++seq}`, name, params });
const native = Platform.OS !== 'web';

function StackCard({ animation, first, children, top, visible, onSettled }) {
  const width = Dimensions.get('window').width;
  const height = Dimensions.get('window').height;
  const a = useRef(new Animated.Value(first ? 1 : 0)).current;
  useEffect(() => {
    if (!first) Animated.timing(a, { toValue: 1, duration: 260, easing: Easing.bezier(0.2, 0, 0, 1), useNativeDriver: native }).start(() => onSettled && onSettled());
    else if (onSettled) onSettled();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, first]);
  let anim = { transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [width, 0] }) }] };
  if (animation === 'fade') anim = { opacity: a };
  if (animation === 'slide_from_bottom') anim = { transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }] };
  return (
    <Animated.View pointerEvents={top ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, { display: visible ? 'flex' : 'none' }, anim]}>
      {children}
    </Animated.View>
  );
}

export function createNativeStackNavigator() {
  function Screen() { return null; }

  function Navigator({ children, screenOptions = {} }) {
    const screens = flattenScreens(children);
    const names = screens.map((s) => s.name);
    const namesKey = names.join('|');
    const [stack, setStack] = useState(() => [mk(names[0])]);
    const [settled, setSettled] = useState(null);
    const tabsRef = useRef(null);

    // like React Navigation: when the set of screens changes (e.g. after onboarding), reset
    useEffect(() => {
      setStack((prev) => (prev.every((r) => names.includes(r.name)) ? prev : [mk(names[0])]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        goBack() { setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev)); },
        replace(name, params) { setStack((prev) => [...prev.slice(0, -1), mk(name, params)]); },
        canGoBack: () => true,
        emit: () => ({ defaultPrevented: false }),
        registerTabs(t) { tabsRef.current = t; },
      };
      return api;
    }, []);

    const stackRef = useRef(stack);
    stackRef.current = stack;
    useEffect(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (stackRef.current.length > 1) { ctrl.goBack(); return true; }
        return false;
      });
      return () => sub.remove();
    }, [ctrl]);

    return (
      <NavCtx.Provider value={ctrl}>
        <View style={[{ flex: 1 }, screenOptions.contentStyle]}>
          {stack.map((route, i) => {
            const def = screens.find((s) => s.name === route.name);
            if (!def) return null;
            const Comp = def.component;
            const animation = (def.options && def.options.animation) || screenOptions.animation || 'slide_from_right';
            const top = i === stack.length - 1;
            const topKey = stack[stack.length - 1].key;
            // the screen underneath stays visible only while the new one slides in
            const visible = top || (i === stack.length - 2 && settled !== topKey);
            return (
              <StackCard key={route.key} first={i === 0} animation={animation} top={top} visible={visible} onSettled={top ? () => setSettled(route.key) : undefined}>
                <View style={[{ flex: 1 }, screenOptions.contentStyle]}>
                  <Comp navigation={ctrl} route={route} />
                </View>
              </StackCard>
            );
          })}
        </View>
      </NavCtx.Provider>
    );
  }

  return { Navigator, Screen };
}

export function createBottomTabNavigator() {
  function Screen() { return null; }

  function Navigator({ children, tabBar, screenOptions = {} }) {
    const screens = flattenScreens(children);
    const names = screens.map((s) => s.name);
    const namesKey = names.join('|');
    const root = useContext(NavCtx);
    const [index, setIndex] = useState(0);
    const [params, setParams] = useState({});
    const [visited, setVisited] = useState({ 0: true });

    const switchTab = useCallback((name, p) => {
      const i = names.indexOf(name);
      if (i < 0) return;
      setIndex(i);
      setVisited((v) => ({ ...v, [i]: true }));
      if (p !== undefined) setParams((prev) => ({ ...prev, [name]: p }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [namesKey]);

    useEffect(() => {
      root.registerTabs({ names, switchTab });
      return () => root.registerTabs(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [root, switchTab]);

    const routes = names.map((n) => ({ key: `tab-${n}`, name: n, params: params[n] }));
    const tabNav = useMemo(() => ({ ...root, navigate: (name, p) => root.navigate(name, p), emit: () => ({ defaultPrevented: false }) }), [root]);

    return (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {screens.map((s, i) => (visited[i] ? (
            <View key={s.name} style={[StyleSheet.absoluteFill, screenOptions.sceneStyle, { display: i === index ? 'flex' : 'none' }]}>
              <s.component navigation={tabNav} route={routes[i]} />
            </View>
          ) : null))}
        </View>
        {tabBar ? tabBar({ state: { index, routes }, navigation: tabNav, descriptors: {} }) : null}
      </View>
    );
  }

  return { Navigator, Screen };
}
