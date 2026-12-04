import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import { useUser } from '@/context/AppContext';
import { useCallback, useMemo, useEffect, useState } from 'react';
import { MessageService } from '@/services/messageService';
import { FullPhotoModal } from '@/components/ui/FullPhotoModal';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useMySubscription } from '@/hooks/useSubscription';

interface MenuItem {
  icon: string;
  label: string;
  sub: string;
  /** A route to push, or 'switch:ROLE' to change the session's active role. */
  route: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

/**
 * The profile menu is the app's only route into most of its own screens —
 * a screen missing from here is effectively unreachable, since there is no
 * other navigation surface outside the five tabs.
 */
function buildMenu(opts: {
  isArtist: boolean;
  isPerformer: boolean;
  isOrganizer: boolean;
  /** The account holds these roles even if the session is not using them. */
  canBeArtist: boolean;
  canBeOrganizer: boolean;
}): MenuSection[] {
  const shopping: MenuItem[] = [
    { icon: '📦', label: 'My Orders',      sub: 'Track your artwork purchases',   route: '/orders' },
    { icon: '🎟', label: 'Event Tickets',  sub: 'Your booked events',             route: '/event-bookings' },
    { icon: '🎵', label: 'My Bookings',    sub: 'Performers you have hired',      route: '/booking/my-bookings' },
    { icon: '🖼', label: 'My Rentals',     sub: 'Artwork you are renting',        route: '/rentals' },
    { icon: '❤️', label: 'Saved Artworks', sub: 'Your saved pieces',              route: '/favorites' },
    { icon: '🏷', label: 'Coupons',        sub: 'Offers you can use',             route: '/coupons' },
    { icon: '⭐', label: 'My Reviews',     sub: 'Reviews you have written',       route: '/reviews' },
    { icon: '📍', label: 'Addresses',      sub: 'Manage delivery addresses',      route: '/addresses' },
    { icon: '↩️', label: 'Returns',        sub: 'Returns, replacements & refunds', route: '/returns' },
  ];

  const activity: MenuItem[] = [
    { icon: '💬', label: 'Messages',      sub: 'Chat with artists & sellers',    route: '/messages' },
    { icon: '🔔', label: 'Notifications', sub: 'Updates and activity',           route: '/notifications' },
    { icon: '📸', label: 'My Posts',      sub: 'Manage, edit & share your work',  route: '/feed/my-posts' },
    { icon: '🧭', label: 'Discover',      sub: 'Explore art, artists & events',  route: '/discover' },
  ];

  const selling: MenuItem[] = [
    { icon: '🎨', label: 'Sell Artwork',      sub: 'List, manage & sell your art', route: '/sell' },
    { icon: '📋', label: 'My Listings',       sub: 'Your products and stock',      route: '/product/my-listings' },
    { icon: '📊', label: 'Seller Dashboard',  sub: 'Earnings and orders',          route: '/seller/dashboard' },
  ];

  // Supply-side sections appear only for the roles that can act on them —
  // every route behind them is `authorize()`-gated server-side, so showing
  // them to a buyer would only produce 403s.
  const artist: MenuItem[] = [
    { icon: '🎭', label: 'Artist Dashboard',  sub: 'Bookings and services',        route: '/artist/dashboard' },
    { icon: '📥', label: 'Booking Requests',  sub: 'Accept or decline requests',   route: '/artist/bookings' },
    { icon: '🗓', label: 'My Availability',   sub: 'Slots people can book',        route: '/artist/availability' },
    { icon: '📮', label: 'Rental Requests',   sub: 'Requests for your artwork',    route: '/artist/rentals' },
    { icon: '🎪', label: 'My Events',         sub: 'Events you are hosting',       route: '/artist/events' },
  ];

  const organizer: MenuItem[] = [
    { icon: '🎟', label: 'Ticketed Events',  sub: 'Sales, tiers and attendees',   route: '/organizer/events' },
  ];

  const account: MenuItem[] = [
    { icon: '✦', label: 'Plan & Billing', sub: 'Your plan, limits and usage',    route: '/subscription' },
    { icon: '⚙️', label: 'Settings',       sub: 'Account, privacy & more',        route: '/settings' },
    { icon: '❓', label: 'Help & Support', sub: 'FAQs and contact',               route: '/help' },
  ];

  const sections: MenuSection[] = [
    { title: 'Shopping', items: shopping },
    { title: 'Activity', items: activity },
  ];

  // Supply-side sections are shown only to the role that can use them. Every
  // route behind them is `authorize()`-gated server-side, so offering one to
  // a buyer only leads to a 403 at the end of a long form.
  const sells = opts.isArtist || opts.isPerformer;

  if (sells) {
    sections.push({ title: 'Selling', items: selling });
    sections.push({ title: 'Artist', items: artist });
  } else if (opts.canBeArtist) {
    // The account is already an artist; the session is just acting as a
    // buyer. Offering "Become an artist" here sent people to register a
    // profile they already had, with no way to reach their own tools.
    sections.push({
      title: 'Artist',
      items: [
        { icon: '🎭', label: 'Switch to artist', sub: 'Create events, services and listings', route: 'switch:ARTIST' },
      ],
    });
  } else {
    sections.push({
      title: 'Sell on Paznwise',
      items: [
        { icon: '🎨', label: 'Become an artist', sub: 'List artwork and take bookings', route: '/artist/register-artist' },
      ],
    });
  }

  if (opts.isOrganizer) {
    sections.push({ title: 'Organizer', items: organizer });
  } else if (opts.canBeOrganizer) {
    sections.push({
      title: 'Organizer',
      items: [
        { icon: '🎟', label: 'Switch to organizer', sub: 'Manage ticketed events', route: 'switch:ORGANIZER' },
      ],
    });
  }

  sections.push({ title: 'Account', items: account });
  return sections;
}

export default function Profile() {
  const { user, logout, loadProfile, activeRole, switchRole } = useUser();
  // The plan drives what the account can do, so it belongs on the profile
  // rather than only behind Plan & Billing.
  const { data: mySubscription } = useMySubscription(user.isLoggedIn);
  const planName = mySubscription?.subscription?.planName;
  const [photoVisible, setPhotoVisible] = useState(false);
  const [totalUnread, setTotalUnread] = useState(0);

  const isLoggedIn = user.isLoggedIn;

  useEffect(() => {
    if (isLoggedIn) loadProfile();
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    MessageService.getConversations()
      .then(convos => setTotalUnread(convos.reduce((s, c) => s + (c.unreadCount ?? 0), 0)))
      .catch(() => {});
  }, [isLoggedIn]);

  const menuSections = useMemo(
    () =>
      buildMenu({
        // `activeRole` is what the server enforces; `user.role` is the account
        // role and can be ARTIST while the session is still acting as BUYER.
        isArtist: activeRole === 'ARTIST',
        isPerformer: activeRole === 'ARTIST' && !!user.isPerformer,
        isOrganizer: activeRole === 'ORGANIZER',
        // `user.role` is the account role, which the session may not be using.
        canBeArtist: user.role === 'ARTIST' && activeRole !== 'ARTIST',
        canBeOrganizer: user.role === 'ORGANIZER' && activeRole !== 'ORGANIZER',
      }),
    [activeRole, user.isPerformer, user.role],
  );

  const [switching, setSwitching] = useState(false);

  /** Menu rows either navigate or change the session's active role. */
  const handleMenuPress = useCallback(async (route: string) => {
    if (!route.startsWith('switch:')) {
      router.push(route as any);
      return;
    }
    if (switching) return;
    const target = route.slice('switch:'.length) as 'ARTIST' | 'ORGANIZER';
    setSwitching(true);
    try {
      await switchRole(target);
    } catch (e: any) {
      Alert.alert('Could not switch', e?.message ?? 'Please try again.');
    } finally {
      setSwitching(false);
    }
  }, [switchRole, switching]);

  const roleText = useMemo(() => {
    const map: Record<string, string> = { ARTIST: 'Artist', BUYER: 'Buyer', ORGANIZER: 'Organizer', ADMIN: 'Admin' };
    return activeRole ? (map[activeRole] ?? activeRole) : 'Member';
  }, [activeRole]);

  const handleSignOut = useCallback(async () => {
    // No explicit navigation: logout flips the session to signedOut and the
    // root layout's guard unmounts the authenticated stack. Replacing here
    // would race that, targeting a route not yet mounted.
    await logout();
  }, [logout]);

  if (!isLoggedIn) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.bg }}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.bg }} />
        <View style={styles.guestContainer}>
          <View style={styles.guestDecor}>
            <View style={styles.guestDecorInner} />
          </View>
          <Text style={styles.guestTitle}>Your Profile</Text>
          <Text style={styles.guestSub}>Sign in to access your collection,{"\n"}bookings and messages</Text>
          <TouchableOpacity style={styles.signInBtn} onPress={() => router.push('/(auth)/login')}>
            <LinearGradient colors={['#7C3AED', '#6D28D9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.signInGradient}>
              <Text style={styles.signInText}>Sign In</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(auth)/request-otp')}>
            <Text style={styles.createText}>Create an account →</Text>
          </TouchableOpacity>

          {/* Guest quick links */}
          <View style={styles.guestMenu}>
            {[
              { icon: '🖼', label: 'Browse Art',      route: '/(tabs)/browse' },
              { icon: '🎭', label: 'Events',           route: '/(tabs)/events' },
              { icon: '🎵', label: 'Hire a Performer', route: '/(tabs)/hire'   },
            ].map(item => (
              <TouchableOpacity key={item.label} style={styles.guestMenuItem} onPress={() => router.push(item.route as any)}>
                <Text style={styles.guestMenuIcon}>{item.icon}</Text>
                <Text style={styles.guestMenuLabel}>{item.label}</Text>
                <Text style={styles.guestMenuArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.bg }} />
      <View style={styles.topBar}>
        <NotificationBell />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Profile header */}
        <LinearGradient colors={[Colors.creamSurface, Colors.bg]} style={styles.profileHeader}>
          <View style={styles.avatarWrapper}>
            <TouchableOpacity activeOpacity={0.9} onLongPress={() => setPhotoVisible(true)} delayLongPress={300}>
              {user.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} contentFit="cover" />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <Text style={styles.avatarInitial}>
                    {user.name?.charAt(0)?.toUpperCase() || '?'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.editAvatarBtn}
              onPress={() => router.push('/profile/edit' as any)}
            >
              <Text style={styles.editAvatarIcon}>✎</Text>
            </TouchableOpacity>
          </View>
          <FullPhotoModal uri={user.avatar} visible={photoVisible} onClose={() => setPhotoVisible(false)} />
          <Text style={styles.name}>{user.name} {user.isVerified && <Text style={{ color: Colors.gold }}>✓</Text>}</Text>
          <Text style={styles.email}>{user.username} · {roleText}</Text>
          {!!planName && (
            <TouchableOpacity style={styles.planPill} onPress={() => router.push('/subscription' as any)}>
              <Text style={styles.planPillText}>✦ {planName}</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.bio}>{user.bio}</Text>
          {/* Returned by the profile endpoint but never rendered before. */}
          {!!user.location && <Text style={styles.location}>📍 {user.location}</Text>}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/profile/edit' as any)}>
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.findBtn} onPress={() => router.push('/network/suggestions' as any)}>
              <Text style={styles.findBtnText}>Find People</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.stats}>
            <TouchableOpacity style={styles.stat} onPress={() => router.push({ pathname: '/network/follows', params: { type: 'followers', userId: user.id } } as any)}>
              <Text style={styles.statVal}>{user.followersCount}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stat} onPress={() => router.push({ pathname: '/network/follows', params: { type: 'following', userId: user.id } } as any)}>
              <Text style={styles.statVal}>{user.followingCount}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </TouchableOpacity>
            <View style={styles.stat}>
              <Text style={styles.statVal}>{user.postsCount}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            {user.totalLikes != null && (
              <View style={styles.stat}>
                <Text style={styles.statVal}>{user.totalLikes}</Text>
                <Text style={styles.statLabel}>Likes</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Menu */}
        {menuSections.map(section => (
          <View key={section.title}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <View style={styles.menu}>
              {section.items.map(item => {
                const unreadBadge = item.label === 'Messages' && totalUnread > 0;
                return (
                  <TouchableOpacity
                    key={item.label}
                    style={styles.menuItem}
                    onPress={() => handleMenuPress(item.route)}
                  >
                    <Text style={styles.menuIcon}>{item.icon}</Text>
                    <View style={styles.menuText}>
                      <View style={styles.menuLabelRow}>
                        <Text style={styles.menuLabel}>{item.label}</Text>
                        {unreadBadge && (
                          <View style={styles.menuBadge}>
                            <Text style={styles.menuBadgeText}>{totalUnread > 99 ? '99+' : totalUnread}</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.menuSub}>{item.sub}</Text>
                    </View>
                    <Text style={styles.menuArrow}>›</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.logout} onPress={handleSignOut}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  guestContainer: { flex: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl, alignItems: 'center' },
  guestDecor: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: Colors.gold + '40', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl },
  guestDecorInner: { width: 50, height: 50, borderRadius: 25, backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.gold + '60' },
  guestTitle: { ...Typography.display, fontSize: 28, marginBottom: Spacing.sm },
  guestSub: { ...Typography.caption, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: Spacing.xl },
  signInBtn: { borderRadius: Radius.full, overflow: 'hidden', marginBottom: Spacing.md, width: '100%' },
  signInGradient: { paddingVertical: 14, alignItems: 'center', borderRadius: Radius.full },
  signInText: { ...Typography.bodyBold, fontSize: 16, color: '#FFFFFF' },
  createText: { ...Typography.bodySemibold, fontSize: 14, color: Colors.gold, marginBottom: Spacing.xxl },
  guestMenu: { width: '100%', gap: Spacing.sm },
  guestMenuItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.bgCard, borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  guestMenuIcon: { fontSize: 20 },
  guestMenuLabel: { ...Typography.bodySemibold, fontSize: 14, flex: 1 },
  guestMenuArrow: { color: Colors.gold, fontSize: 20 },
  profileHeader: { alignItems: 'center', paddingVertical: Spacing.xl, paddingTop: Spacing.lg },
  avatarWrapper: { position: 'relative', marginBottom: Spacing.md },
  avatar: { width: 88, height: 88, borderRadius: 44, borderWidth: 2, borderColor: Colors.gold },
  avatarPlaceholder: { backgroundColor: Colors.bgCard, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { ...Typography.heading, fontSize: 32, color: Colors.gold },
  editAvatarBtn: {
    position: 'absolute', bottom: 0, right: 0,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: Colors.gold, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: Colors.bg,
  },
  editAvatarIcon: { fontSize: 13, color: '#FFFFFF' },
  name: { ...Typography.heading, fontSize: 22, marginBottom: 4 },
  email: { ...Typography.caption, fontSize: 13, marginBottom: Spacing.sm },
  location: { ...Typography.caption, fontSize: 13, color: Colors.creamDim, marginTop: 2 },
  planPill: {
    marginTop: Spacing.xs, alignSelf: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: 4,
    borderRadius: Radius.full, borderWidth: 1,
    borderColor: Colors.borderGold, backgroundColor: Colors.gold + '18',
  },
  planPillText: { ...Typography.label, fontSize: 10, color: Colors.gold, letterSpacing: 0.8 },
  bio: { ...Typography.caption, fontSize: 13, textAlign: 'center', marginHorizontal: Spacing.xl, marginBottom: Spacing.md, color: Colors.creamDim, lineHeight: 20 },
  actionRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl },
  editBtn: { backgroundColor: Colors.bgCard, paddingHorizontal: Spacing.lg, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border },
  editBtnText: { ...Typography.bodySemibold, fontSize: 13, color: Colors.cream },
  findBtn: { backgroundColor: Colors.bgCard, paddingHorizontal: Spacing.lg, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.gold },
  findBtnText: { ...Typography.bodySemibold, fontSize: 13, color: Colors.gold },
  stats: { flexDirection: 'row', gap: Spacing.xl },
  stat: { alignItems: 'center' },
  statVal: { ...Typography.bodyBold, fontSize: 18, color: Colors.gold },
  statLabel: { ...Typography.caption, fontSize: 11 },
  topBar: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: Spacing.md, paddingBottom: Spacing.xs },
  menu: { paddingHorizontal: Spacing.md, paddingTop: Spacing.xs, gap: 2 },
  menuSectionTitle: {
    ...Typography.label,
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.bgCard, borderRadius: Radius.md, padding: Spacing.md, marginBottom: 2, borderWidth: 1, borderColor: Colors.border },
  menuIcon: { fontSize: 20, width: 32 },
  menuText: { flex: 1 },
  menuLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  menuLabel: { ...Typography.bodySemibold, fontSize: 14 },
  menuBadge: { minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center' },
  menuBadgeText: { color: '#fff', fontSize: 10, fontFamily: 'Inter_700Bold' },
  menuSub: { ...Typography.caption, fontSize: 11, marginTop: 2 },
  menuArrow: { color: Colors.creamDim, fontSize: 20 },
  logout: { margin: Spacing.lg, padding: Spacing.md, alignItems: 'center' },
  logoutText: { ...Typography.bodySemibold, fontSize: 14, color: Colors.error },
});
