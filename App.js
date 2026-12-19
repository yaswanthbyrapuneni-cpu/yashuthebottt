import React, { useEffect } from 'react';
import { View, Pressable, ActivityIndicator } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { JetBrainsMono_600SemiBold } from '@expo-google-fonts/jetbrains-mono';

import { colors, space, radius } from './src/theme';
import { StoreProvider, useStore } from './src/store';
import { T, Icon, Toast, TAB_BAR_HEIGHT, haptic, setHapticsEnabled } from './src/ui';

import OnboardingScreen from './src/screens/OnboardingScreen';
import PulseHomeScreen from './src/screens/PulseHomeScreen';
import LivePulseScreen from './src/screens/LivePulseScreen';
import DebatesScreen from './src/screens/DebatesScreen';
import QuestionDetailScreen from './src/screens/QuestionDetailScreen';
import AskCrowdScreen from './src/screens/AskCrowdScreen';
import CallsScreen from './src/screens/CallsScreen';
import ShareCardScreen from './src/screens/ShareCardScreen';
import GangsScreen, { GangDetailScreen } from './src/screens/GangsScreen';
import RanksScreen from './src/screens/RanksScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import AdminScreen from './src/screens/AdminScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TABS = {
  Pulse: ['lightning-bolt-outline', 'lightning-bolt'],
  Calls: ['chart-box-outline', 'chart-box'],
  Gangs: ['account-group-outline', 'account-group'],
  Ranks: ['podium', 'podium'],
  Profile: ['account-circle-outline', 'account-circle'],
};

function CallItTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom, backgroundColor: colors.surfaceSecondary, borderTopWidth: 1, borderTopColor: colors.border }}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const [off, on] = TABS[route.name];
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) { haptic('select'); navigation.navigate(route.name); }
        };
        return (
          <Pressable key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={route.name} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <View style={{ paddingHorizontal: 14, paddingVertical: 3, borderRadius: radius.full, backgroundColor: focused ? colors.primaryContainer : 'transparent' }}>
              <Icon name={focused ? on : off} size={21} color={focused ? colors.onPrimaryContainer : colors.textSecondary} />
            </View>
            <T v="labelSm" c={focused ? colors.onSurface : colors.textSecondary}>{route.name}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

function Tabs() {
  return (
    <Tab.Navigator tabBar={(props) => <CallItTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tab.Screen name="Pulse" component={PulseHomeScreen} />
      <Tab.Screen name="Calls" component={CallsScreen} />
      <Tab.Screen name="Gangs" component={GangsScreen} />
      <Tab.Screen name="Ranks" component={RanksScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const navTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.background, card: colors.surfaceSecondary, border: colors.border, primary: colors.primary, text: colors.onSurface, notification: colors.primary },
};

function Root() {
  const { state } = useStore();
  useEffect(() => { setHapticsEnabled(state.settings.haptics); }, [state.settings.haptics]);
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.background } }}>
          {!state.onboarded ? (
            <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: 'fade' }} />
          ) : (
            <>
              <Stack.Screen name="Tabs" component={Tabs} options={{ animation: 'fade' }} />
              <Stack.Screen name="LivePulse" component={LivePulseScreen} />
              <Stack.Screen name="Debates" component={DebatesScreen} />
              <Stack.Screen name="Question" component={QuestionDetailScreen} />
              <Stack.Screen name="Ask" component={AskCrowdScreen} options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="ShareCard" component={ShareCardScreen} />
              <Stack.Screen name="GangDetail" component={GangDetailScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
              <Stack.Screen name="Admin" component={AdminScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
      <Toast toast={state.toast} />
    </View>
  );
}

export default function App() {
  const [loaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, JetBrainsMono_600SemiBold });
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {loaded ? (
        <StoreProvider>
          <Root />
        </StoreProvider>
      ) : (
        <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: space.md }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}
    </SafeAreaProvider>
  );
}
