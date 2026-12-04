import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { Colors, Typography, Radius } from '@/constants/theme';
import { useUser } from '@/context/AppContext';
import { useUnreadNotificationCount } from '@/hooks/useNotifications';

/**
 * Notifications entry point.
 *
 * There was no bell anywhere in the app, so /notifications was unreachable
 * and a user had no way to know something had happened. Hidden for guests —
 * the endpoint requires a session and there is nothing to show.
 */
export function NotificationBell({ style }: { style?: object }) {
  const { status } = useUser();
  const signedIn = status === 'signedIn';
  const unread = useUnreadNotificationCount(signedIn);

  if (!signedIn) return null;

  return (
    <TouchableOpacity
      style={[styles.btn, style]}
      onPress={() => router.push('/notifications' as any)}
      accessibilityLabel={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
      hitSlop={8}
    >
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Path
          d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"
          stroke={Colors.cream}
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      {unread > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unread > 99 ? '99+' : unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { padding: 4 },
  icon: { fontSize: 20 },
  badge: {
    position: 'absolute', top: -2, right: -4,
    minWidth: 16, height: 16, paddingHorizontal: 4, borderRadius: Radius.full,
    backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { ...Typography.label, fontSize: 9, color: '#FFFFFF' },
});
