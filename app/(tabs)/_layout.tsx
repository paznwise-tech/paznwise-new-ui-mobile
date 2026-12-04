import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { Colors, Typography } from '@/constants/theme';

type TabKind = 'home' | 'art' | 'events' | 'hire' | 'profile';

function TabGlyph({ kind, color }: { kind: TabKind; color: string }) {
  switch (kind) {
    case 'home':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'art':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Rect x="3" y="3" width="18" height="18" rx="4" stroke={color} strokeWidth={1.9} />
          <Path d="M7 16l4-4 3 3 3-4 2 2" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'events':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Rect x="3" y="5" width="18" height="16" rx="3" stroke={color} strokeWidth={1.9} />
          <Path d="M16 3v4M8 3v4M3 10h18" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
        </Svg>
      );
    case 'hire':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Circle cx="9" cy="18" r="3" stroke={color} strokeWidth={1.9} />
          <Path d="M12 18V5l9-2v13" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx="18" cy="16" r="3" stroke={color} strokeWidth={1.9} />
        </Svg>
      );
    case 'profile':
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.9} />
          <Path d="M4 20c1.5-3.5 4.8-5 8-5s6.5 1.5 8 5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
        </Svg>
      );
  }
}

function TabIcon({ focused, kind, label }: { focused: boolean; kind: TabKind; label: string }) {
  const color = focused ? Colors.tabActive : Colors.tabInactive;
  return (
    <View style={styles.tabItem}>
      <TabGlyph kind={kind} color={color} />
      <Text
        style={[styles.tabLabel, focused && styles.tabLabelActive]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
      >
        {label}
      </Text>
      {focused && <View style={styles.activeDot} />}
    </View>
  );
}

// Height of the tappable bar itself, excluding the system inset below it.
const TAB_BAR_CONTENT_HEIGHT = 62;

export default function TabLayout() {
  // Android draws edge-to-edge (enforced since SDK 54), so the system
  // navigation bar sits on top of the app. A fixed height hid the icons
  // behind it; grow the bar by the real inset instead.
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          { height: TAB_BAR_CONTENT_HEIGHT + insets.bottom, paddingBottom: insets.bottom },
        ],
        tabBarBackground: () => (
          <View style={[StyleSheet.absoluteFill, styles.tabBarBg]} />
        ),
        tabBarShowLabel: false,
        // The label is drawn inside the icon slot, which React Navigation
        // sizes for a ~31px icon. That wrapped "Events" and "Profile" onto
        // two lines; give the slot the tab's full width.
        tabBarIconStyle: { width: '100%' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} kind="home" label="Home" /> }}
      />
      <Tabs.Screen
        name="browse"
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} kind="art" label="Art" /> }}
      />
      <Tabs.Screen
        name="events"
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} kind="events" label="Events" /> }}
      />
      <Tabs.Screen
        name="hire"
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} kind="hire" label="Hire" /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} kind="profile" label="Profile" /> }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  // Not position:absolute: the bar is opaque, so letting screens scroll
  // under it only hid their last rows. In normal flow the navigator sizes
  // each screen to end at the top of the bar.
  tabBar: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: '#FFFFFF',
    elevation: 8,
  },
  tabBarBg: {
    backgroundColor: '#FFFFFF',
  },
  tabItem: { alignItems: 'center', gap: 3, paddingTop: 6 },
  tabLabel: { ...Typography.bodySemibold, fontSize: 10, color: Colors.tabInactive, letterSpacing: 0.2 },
  tabLabelActive: { color: Colors.tabActive, fontFamily: 'Inter_700Bold' },
  activeDot: {
    width: 16, height: 2.5,
    borderRadius: 2,
    backgroundColor: Colors.tabActive,
    marginTop: 1,
  },
});
