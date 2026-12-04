// Home — Discovery feed with hero slider, categories, artworks, performers, events
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, Dimensions, TouchableOpacity, ActivityIndicator, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius } from '@/constants/theme';
import ProductCard from '@/components/product/ProductCard';
import { PerformerCard } from '@/components/artist/PerformerCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { useCategories, useHeroSlides } from '@/hooks/useTaxonomy';
import type { HeroSlide, Category } from '@/services/taxonomyService';
import { useCart, useUser, useFeed } from '@/context/AppContext';
import { Performer } from '@/types';
import { FeedPost } from '@/services/feedService';
import { useMarketplaceProducts } from '@/hooks/useProducts';
import { ArtistServiceApi } from '@/services/artistService';
const { width } = Dimensions.get('window');

/** The "no filter" sentinel for the Buzz rail's category chips. */
const ALL = 'All';

/**
 * Hero slide CTAs are authored in the admin panel against the *web* app's
 * routes, so they cannot be pushed as given — "/book" is a real page on the
 * web and a "page could not be found" here. Known web paths are mapped to
 * their mobile equivalents, and anything unrecognised falls back to browse
 * rather than a dead end.
 */
const HERO_ROUTES: Record<string, string> = {
  '/book': '/(tabs)/hire',
  '/hire': '/(tabs)/hire',
  '/artists': '/(tabs)/hire',
  '/events': '/(tabs)/events',
  '/shop': '/(tabs)/browse',
  // "/search" is a product listing on the web. Mobile's /search is
  // query-driven and opens on an empty state, which reads as a blank page —
  // "Shop art" belongs on the catalogue.
  '/shop-art': '/(tabs)/browse',
  '/marketplace': '/(tabs)/browse',
  '/products': '/(tabs)/browse',
  '/feed': '/feed',
  '/search': '/(tabs)/browse',
  '/discover': '/discover',
};

function heroTarget(ctaLink?: string): string {
  if (!ctaLink) return '/(tabs)/browse';
  const path = ctaLink.split('?')[0].replace(/\/$/, '').toLowerCase();
  if (HERO_ROUTES[path]) return HERO_ROUTES[path];
  // A category deep link is the one dynamic shape worth honouring.
  const cat = /^\/(?:category|categories)\/([\w-]+)$/.exec(path);
  if (cat) return `/product/category/${cat[1]}`;
  return '/(tabs)/browse';
}

function HeroSlider() {
  const [active, setActive] = useState(0);
  const { data: slides = [], isLoading } = useHeroSlides();

  const renderHeroItem = useCallback(({ item }: { item: HeroSlide }) => (
    <View style={{ width: width - Spacing.md * 2, marginHorizontal: Spacing.md, borderRadius: Radius.xl, overflow: 'hidden', backgroundColor: Colors.bgElevated }}>
      <RemoteImage
        uri={item.img}
        kind="hero"
        seed={item.id || item.title}
        style={styles.heroImg}
        contentFit="cover"
        transition={400}
      />
      <LinearGradient colors={['rgba(17,24,39,0.08)', 'rgba(17,24,39,0.55)', 'rgba(17,24,39,0.82)']} locations={[0, 0.55, 1]} style={styles.heroOverlay} />
      <View style={styles.heroContent}>
        <Text style={styles.heroEyebrow}>{item.eyebrow ?? 'Featured Collection'}</Text>
        <Text style={styles.heroTitle}>{item.title}</Text>
        <Text style={styles.heroCaption} numberOfLines={2}>{item.caption}</Text>
        <TouchableOpacity
          style={styles.heroBtn}
          onPress={() => router.push(heroTarget(item.ctaLink) as any)}
          activeOpacity={0.85}
        >
          <Text style={styles.heroBtnText}>{item.ctaLabel ?? 'Shop Art'} →</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), []);

  const onScroll = useCallback((e: any) => {
    setActive(Math.round(e.nativeEvent.contentOffset.x / width));
  }, []);

  if (isLoading) {
    return (
      <View style={[styles.hero, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }
  if (slides.length === 0) return null;

  return (
    <View style={styles.hero}>
      <FlatList
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={i => i.id}
        renderItem={renderHeroItem}
        initialNumToRender={1}
        maxToRenderPerBatch={1}
        windowSize={2}
      />
      <View style={styles.heroDots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, active === i && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

type QuickCategory = {
  id: string;
  label: string;
  slug?: string;
  iconKey: string;
  route?: string;
};

function CategoryBar() {
  const { categories } = useCategories();

  const items: QuickCategory[] = useMemo(() => {
    const base: QuickCategory[] = categories
      .filter((c) => c.label.toLowerCase() !== 'all')
      .map((c) => ({
        id: c.id,
        label: c.label,
        slug: c.slug,
        iconKey: c.slug || c.label,
      }));
    if (!base.some((c) => c.label.toLowerCase().includes('service'))) {
      base.push({ id: 'quick-services', label: 'Services', iconKey: 'Services', route: '/(tabs)/hire' });
    }
    if (!base.some((c) => c.label.toLowerCase().includes('event'))) {
      base.push({ id: 'quick-events', label: 'Events', iconKey: 'PhotographyAlt', route: '/(tabs)/events' });
    }
    return base;
  }, [categories]);

  const renderCatItem = useCallback(({ item }: { item: QuickCategory }) => (
    <TouchableOpacity
      onPress={() => {
        if (item.route) {
          router.push(item.route as any);
        } else if (item.slug) {
          router.push(`/product/category/${item.slug}` as any);
        } else {
          router.push('/(tabs)/browse');
        }
      }}
      style={styles.catTile}
      activeOpacity={0.85}
    >
      <View style={styles.catImageBox}>
        <CategoryIcon name={item.iconKey} size={44} />
      </View>
      <Text style={styles.catTileText} numberOfLines={1}>{item.label}</Text>
    </TouchableOpacity>
  ), []);

  if (items.length === 0) return null;

  return (
    <FlatList
      data={items}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.catList}
      keyExtractor={i => i.id}
      renderItem={renderCatItem}
      initialNumToRender={7}
    />
  );
}

export default function Home() {
  const { categories: allCategories } = useCategories();
  const [buzzCategory, setBuzzCategory] = useState(ALL);
  const buzzCategories = useMemo(
    () => [ALL, ...allCategories.map(c => c.label).filter(l => l !== ALL)],
    [allCategories],
  );
  const [performers, setPerformers] = useState<Array<Performer & { serviceId: string }>>([]);
  const [performersLoading, setPerformersLoading] = useState(true);
  const { cartCount } = useCart();
  const { user } = useUser();
  const { feedPosts, trendingPosts, feedLoading, feedError, fetchPersonalisedFeed, fetchTrendingFeed, togglePostLike, likePost } = useFeed();

  const lastTapRef = useRef<{ postId: number; time: number } | null>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleImagePress = useCallback((id: number) => {
    const now = Date.now();
    if (lastTapRef.current?.postId === id && now - lastTapRef.current.time < 300) {
      clearTimeout(tapTimerRef.current!);
      lastTapRef.current = null;
      likePost(id);
    } else {
      lastTapRef.current = { postId: id, time: now };
      tapTimerRef.current = setTimeout(() => {
        lastTapRef.current = null;
        router.push(`/feed/${id}` as any);
      }, 280);
    }
  }, [likePost]);
  const { products: freshProducts } = useMarketplaceProducts(6);

  // Fetch feed data — personalized only once a real user is loaded
  useEffect(() => {
    fetchTrendingFeed(buzzCategory === ALL ? undefined : buzzCategory);
  }, [fetchTrendingFeed, buzzCategory]);

  // Fetch bookable performers (artist-services) for the "Live Performers" section
  useEffect(() => {
    ArtistServiceApi.getServices({ limit: 10 })
      .then(setPerformers)
      .catch(() => setPerformers([]))
      .finally(() => setPerformersLoading(false));
  }, []);

  useEffect(() => {
    if (user.isLoggedIn && user.id) {
      fetchPersonalisedFeed(user.id);
    }
  }, [user.isLoggedIn, user.id, fetchPersonalisedFeed]);

  const handleSharePost = useCallback(async (item: FeedPost) => {
    try {
      await Share.share({
        title: item.title || 'Check out this post on Paznwise!',
        message: [item.title, item.description].filter(Boolean).join('\n\n') || 'Check out this post on Paznwise!',
      });
    } catch {}
  }, []);

  const handlePerformerPress = useCallback((serviceId: string) => {
    router.push(`/booking/${serviceId}` as any);
  }, []);

  const renderPerformerItem = useCallback(({ item }: { item: Performer & { serviceId: string } }) => (
    <PerformerCard item={item} onPress={() => handlePerformerPress(item.serviceId)} />
  ), [handlePerformerPress]);

  // Render a feed post card
  const renderFeedPost = useCallback(({ item }: { item: FeedPost }) => {
    const imageUri = item.imageUrls?.[0];
    const avatarUri =
      item.artist?.profile?.avatar ??
      item.artist?.avatar ??
      item.artist?.picture ??
      item.picture;
    const displayName =
      item.artist?.name ??
      item.artist?.username ??
      item.profileName ??
      null;
    const label = item.title || item.description || item.style || item.category || '';

    return (
      <View style={styles.feedCard}>
        {/* Image — double-tap to like, single-tap to navigate */}
        <TouchableOpacity activeOpacity={0.9} onPress={() => handleImagePress(item.id)}>
          <View style={styles.feedImageWrap}>
            <RemoteImage
              uri={imageUri}
              kind="post"
              seed={String(item.id)}
              style={styles.feedImage}
              contentFit="cover"
              transition={300}
            />
            {/* Like badge — always toggles */}
            <View style={styles.feedLikeBadge}>
              <TouchableOpacity onPress={() => togglePostLike(item.id)}>
                <Text style={[styles.feedLikeBadgeText, item.isLiked && { color: '#ff6b6b' }]}>
                  {item.isLiked ? '♥' : '♡'} {item.likesCount ?? 0}
                </Text>
              </TouchableOpacity>
            </View>
            {/* Share badge */}
            <View style={styles.feedShareBadge}>
              <TouchableOpacity onPress={() => handleSharePost(item)}>
                <Text style={styles.feedShareBadgeText}>↗</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>

        {/* Card body — tap to navigate */}
        <TouchableOpacity activeOpacity={0.85} onPress={() => router.push(`/feed/${item.id}` as any)}>
          <View style={styles.feedContent}>
            {(avatarUri || displayName) && (
              <View style={styles.feedUserRow}>
                <RemoteImage
                  uri={avatarUri}
                  kind="avatar"
                  seed={displayName || 'Artist'}
                  style={styles.feedAvatar}
                  contentFit="cover"
                />
                <View style={{ flex: 1 }}>
                  {displayName ? (
                    <Text style={styles.feedUsername} numberOfLines={1}>{displayName}</Text>
                  ) : null}
                  {item.artist?.isVerified && (
                    <Text style={styles.feedVerified}>✓ Verified</Text>
                  )}
                </View>
                {item.commentsCount > 0 && (
                  <Text style={styles.feedCommentCount}>💬 {item.commentsCount}</Text>
                )}
              </View>
            )}
            {label ? (
              <Text style={styles.feedLabel} numberOfLines={2}>{label}</Text>
            ) : null}
            {(item.style || item.category) ? (
              <View style={styles.feedTagRow}>
                {item.style ? <View style={styles.feedTag}><Text style={styles.feedTagText}>{item.style}</Text></View> : null}
                {item.category ? <View style={styles.feedTag}><Text style={styles.feedTagText}>{item.category}</Text></View> : null}
              </View>
            ) : null}
          </View>
        </TouchableOpacity>
      </View>
    );
  }, [togglePostLike, handleImagePress, handleSharePost]);
  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <SafeAreaView edges={['top']} style={styles.safeTop}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <BrandLogo size={28} />
          </View>
          <View style={styles.headerRight}>
            <NotificationBell />
            <TouchableOpacity style={styles.searchBtn} onPress={() => router.push('/(tabs)/browse')}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Circle cx="11" cy="11" r="7" stroke={Colors.cream} strokeWidth={1.9} />
                <Path d="M20 20l-3.5-3.5" stroke={Colors.cream} strokeWidth={1.9} strokeLinecap="round" />
              </Svg>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cartBtn} onPress={() => router.push('/product/cart' as any)}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path d="M6 7h12l-1 13H7L6 7z" stroke={Colors.cream} strokeWidth={1.9} strokeLinejoin="round" />
                <Path d="M9 7V6a3 3 0 0 1 6 0v1" stroke={Colors.cream} strokeWidth={1.9} strokeLinecap="round" />
              </Svg>
              {cartCount > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
        {/* Pill search bar matching Paznwiseweb_V5 */}
        <TouchableOpacity
          style={styles.pillSearchBar}
          activeOpacity={0.85}
          onPress={() => router.push('/(tabs)/browse')}
        >
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Circle cx="11" cy="11" r="7" stroke={Colors.creamDim} strokeWidth={1.9} />
            <Path d="M20 20l-3.5-3.5" stroke={Colors.creamDim} strokeWidth={1.9} strokeLinecap="round" />
          </Svg>
          <Text style={styles.pillSearchText}>Search paintings, sculptures, artists, events…</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.lg }}>
        <HeroSlider />
        <CategoryBar />

        {/* Feed Loading State */}
        {feedLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.gold} />
            <Text style={styles.loadingText}>Loading feed…</Text>
          </View>
        )}

        {/* Feed Error State */}
        {feedError && !feedLoading && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠ {feedError}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => { fetchTrendingFeed(); if (user.id) fetchPersonalisedFeed(user.id); }}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Trending Now (Products) */}
        {freshProducts.length > 0 && (
          <>
            <SectionHeader title="Most-Loved Products" subtitle="Handpicked artworks from independent artists" onSeeAll={() => router.push('/(tabs)/browse')} />
            <FlatList
              data={freshProducts}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              keyExtractor={i => i.id}
              renderItem={({ item }) => (
                <View style={{ width: 160 }}>
                  <ProductCard product={item} />
                </View>
              )}
              initialNumToRender={3}
              maxToRenderPerBatch={3}
              windowSize={3}
            />
          </>
        )}

        {/* Buzz Posts */}
        {(trendingPosts.length > 0 || buzzCategory !== ALL) && (
          <>
            <SectionHeader title="Community Buzz" subtitle="What&apos;s happening in the creative feed" onSeeAll={() => router.push('/feed')} />

            {/* `/feed/trend` accepts `?category=`; without these chips the
                rail could only ever show everything. */}
            <FlatList
              data={buzzCategories}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catList}
              keyExtractor={c => c}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.buzzChip, buzzCategory === item && styles.buzzChipActive]}
                  onPress={() => setBuzzCategory(item)}
                >
                  <Text style={[styles.buzzChipText, buzzCategory === item && styles.buzzChipTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />

            {trendingPosts.length === 0 && (
              <Text style={styles.buzzEmpty}>No posts in {buzzCategory} yet.</Text>
            )}

            <FlatList
              data={trendingPosts.slice(0, 10)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              keyExtractor={i => String(i.id)}
              renderItem={renderFeedPost}
              initialNumToRender={3}
              maxToRenderPerBatch={3}
              windowSize={3}
            />
          </>
        )}

        {/* Personalised Feed Posts */}
        {feedPosts.length > 0 && (
          <>
            <SectionHeader title="For You" subtitle="Personalised picks" />
            <FlatList
              data={feedPosts.slice(0, 10)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              keyExtractor={i => String(i.id)}
              renderItem={renderFeedPost}
              initialNumToRender={3}
              maxToRenderPerBatch={3}
              windowSize={3}
            />
          </>
        )}

        {/* Performers */}
        <SectionHeader title="Book Artists & Performers" subtitle="For weddings, private events & exhibitions" onSeeAll={() => router.push('/(tabs)/hire')} />
        {performersLoading ? (
          <ActivityIndicator color={Colors.gold} style={{ marginVertical: Spacing.lg }} />
        ) : (
          <FlatList
            data={performers}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hList}
            keyExtractor={i => i.serviceId}
            renderItem={renderPerformerItem}
            initialNumToRender={3}
            maxToRenderPerBatch={3}
            windowSize={3}
            removeClippedSubviews={true}
            ListEmptyComponent={
              <Text style={{ ...Typography.body, fontSize: 13, color: Colors.creamDim, paddingHorizontal: Spacing.md }}>
                No performers available yet
              </Text>
            }
          />
        )}

        {/* Why Buyers Love Paznwise (Warm Cream Trust Strip matching Paznwiseweb_V5) */}
        <View style={styles.trustSection}>
          <Text style={styles.trustTitle}>Why Buyers Love Paznwise</Text>
          <Text style={styles.trustSub}>Built to connect art collectors directly with authentic Indian creators.</Text>
          <View style={styles.trustGrid}>
            {[
              { title: '100% Authentic Art', desc: 'Verified independent artists & original works' },
              { title: 'Buyer Protection', desc: 'Safe checkout, escrow payouts & easy returns' },
              { title: 'Book Verified Talent', desc: 'Instant scheduling for live painters & musicians' },
            ].map((item) => (
              <View key={item.title} style={styles.trustRow}>
                <View style={styles.trustDot}>
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                    <Path d="M20 6L9 17l-5-5" stroke="#103452" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.trustRowTitle}>{item.title}</Text>
                  <Text style={styles.trustRowDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Mint Creator Banner ("Create. Showcase. Thrive." matching Paznwiseweb_V5) */}
        <View style={styles.ctaSection}>
          <View style={styles.ctaCard}>
            <Text style={styles.ctaEyebrow}>FOR ARTISTS, PERFORMERS & ORGANIZERS</Text>
            <Text style={styles.ctaTitle}>Create. Showcase. Thrive.</Text>
            <Text style={styles.ctaSub}>Sell original artworks, host events, or accept live performance bookings.</Text>
            <View style={styles.ctaBtns}>
              <TouchableOpacity style={styles.ctaBtn} onPress={() => router.push('/product/create' as any)} activeOpacity={0.85}>
                <Text style={styles.ctaBtnText}>Start Selling Art</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.ctaBtn, styles.ctaBtnOutline]} onPress={() => router.push('/artist/register-artist')} activeOpacity={0.85}>
                <Text style={[styles.ctaBtnText, { color: Colors.navy }]}>Register as Performer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeTop: { backgroundColor: Colors.bg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: Spacing.xs, paddingBottom: Spacing.sm },
  headerRight: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  searchBtn: { width: 38, height: 38, backgroundColor: Colors.bgElevated, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  cartBtn: { width: 38, height: 38, backgroundColor: Colors.bgElevated, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border, position: 'relative' },
  cartBadge: { position: 'absolute', top: -4, right: -4, width: 17, height: 17, borderRadius: 9, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  cartBadgeText: { color: '#fff', fontSize: 9, fontFamily: 'Inter_700Bold' },
  pillSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.md,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pillSearchText: { ...Typography.body, fontSize: 13, color: Colors.creamDim },
  hero: { position: 'relative', height: 220, marginTop: Spacing.md },
  heroImg: { width: '100%', height: 220 },
  heroOverlay: { ...StyleSheet.absoluteFill },
  heroContent: { position: 'absolute', bottom: Spacing.lg, left: Spacing.lg, right: Spacing.lg },
  heroEyebrow: { ...Typography.label, fontSize: 10, color: '#CFEDE2', marginBottom: 4 },
  heroTitle: { ...Typography.display, fontSize: 22, lineHeight: 26, color: '#FFFFFF', marginBottom: 4 },
  heroCaption: { ...Typography.caption, fontSize: 12, marginBottom: 12, color: 'rgba(255,255,255,0.88)' },
  heroBtn: { alignSelf: 'flex-start', backgroundColor: Colors.primary, paddingHorizontal: 18, paddingVertical: 9, borderRadius: Radius.full },
  heroBtnText: { ...Typography.bodyBold, fontSize: 12, color: '#FFFFFF' },
  heroDots: { position: 'absolute', bottom: 10, right: Spacing.xl, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
  dotActive: { width: 18, backgroundColor: '#FFFFFF' },
  buzzChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard,
    marginRight: Spacing.sm,
  },
  buzzChipActive: { borderColor: Colors.darkPill, backgroundColor: Colors.darkPill },
  buzzChipText: { ...Typography.bodySemibold, fontSize: 12, color: Colors.creamDim },
  buzzChipTextActive: { color: '#FFFFFF' },
  buzzEmpty: {
    ...Typography.caption, fontSize: 13, color: Colors.creamDim,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.lg,
  },
  catTile: {
    width: 82, alignItems: 'center', marginRight: Spacing.sm,
  },
  catImageBox: {
    width: 72, height: 72, borderRadius: Radius.lg, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.border, backgroundColor: '#F8F9FA',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  catTileText: {
    ...Typography.bodySemibold, fontSize: 11, color: Colors.cream,
    textAlign: 'center',
  },
  catList: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: Spacing.xs },
  hList: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm, gap: Spacing.sm },
  trustSection: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    backgroundColor: Colors.creamSurface,
  },
  trustTitle: { ...Typography.display, fontSize: 19, color: Colors.cream, marginBottom: 4 },
  trustSub: { ...Typography.caption, fontSize: 12, color: Colors.creamDim, marginBottom: Spacing.md },
  trustGrid: { gap: 12 },
  trustRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  trustDot: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  trustRowTitle: { ...Typography.bodySemibold, fontSize: 13, color: Colors.cream },
  trustRowDesc: { ...Typography.caption, fontSize: 11, color: Colors.creamDim },
  ctaSection: { padding: Spacing.md },
  ctaCard: {
    borderRadius: Radius.xl, padding: Spacing.lg,
    backgroundColor: Colors.mint,
  },
  ctaEyebrow: { ...Typography.label, fontSize: 10, color: Colors.navy, marginBottom: 4 },
  ctaTitle: { ...Typography.display, fontSize: 22, lineHeight: 26, color: Colors.navy, marginBottom: 6 },
  ctaSub: { ...Typography.body, fontSize: 13, color: Colors.navy, opacity: 0.85, marginBottom: Spacing.md, lineHeight: 18 },
  ctaBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  ctaBtn: { backgroundColor: Colors.navy, paddingVertical: 11, paddingHorizontal: 18, borderRadius: Radius.full, alignItems: 'center' },
  ctaBtnOutline: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.navy },
  ctaBtnText: { ...Typography.bodyBold, fontSize: 13, color: '#FFFFFF' },
  // Feed styles
  loadingContainer: { padding: Spacing.xxl, alignItems: 'center', gap: Spacing.md },
  loadingText: { ...Typography.caption, fontSize: 13, color: Colors.creamDim },
  errorContainer: { padding: Spacing.lg, margin: Spacing.md, backgroundColor: Colors.bgCard, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', gap: Spacing.sm },
  errorText: { ...Typography.caption, fontSize: 13, color: Colors.creamDim },
  retryBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.full },
  retryBtnText: { ...Typography.bodyBold, fontSize: 13, color: '#FFFFFF' },
  feedCard: { width: 220, backgroundColor: Colors.bgCard, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  feedImageWrap: { position: 'relative' },
  feedImage: { width: 220, height: 168 },
  feedImagePlaceholder: { width: 220, height: 168, backgroundColor: Colors.bgElevated, alignItems: 'center', justifyContent: 'center' },
  feedImagePlaceholderIcon: { fontSize: 32 },
  feedLikeBadge: { position: 'absolute', bottom: Spacing.xs, right: Spacing.xs, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  feedLikeBadgeText: { ...Typography.bodySemibold, fontSize: 11, color: Colors.cream },
  feedShareBadge: { position: 'absolute', bottom: Spacing.xs, left: Spacing.xs, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  feedShareBadgeText: { ...Typography.bodySemibold, fontSize: 11, color: Colors.cream },
  feedContent: { padding: Spacing.sm, gap: Spacing.xs },
  feedUserRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  feedAvatar: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: Colors.border },
  feedAvatarPlaceholder: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primaryLight, borderWidth: 1, borderColor: Colors.borderGold, alignItems: 'center', justifyContent: 'center' },
  feedAvatarInitial: { ...Typography.bodyBold, fontSize: 11, color: Colors.primary },
  feedUsername: { ...Typography.bodySemibold, fontSize: 12, color: Colors.cream },
  feedVerified: { ...Typography.caption, fontSize: 9, color: Colors.primary },
  feedCommentCount: { ...Typography.caption, fontSize: 11, color: Colors.creamDim },
  feedLabel: { ...Typography.caption, fontSize: 12, color: Colors.creamDim, lineHeight: 17 },
  feedTagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 2 },
  feedTag: { backgroundColor: Colors.primaryLight, borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  feedTagText: { ...Typography.bodySemibold, fontSize: 10, color: Colors.primary },
});
