// ─────────────────────────────────────────────────────────
// Paznwise Mobile — Modern Editorial Gallery Theme
// Aligned with Paznwiseweb_V5 & Figma Final Design
// ─────────────────────────────────────────────────────────

export const Colors = {
  // ── Backgrounds ──────────────────────────────────────────
  bg:           '#FFFFFF',  // pure white page background
  bgCard:       '#FFFFFF',  // crisp card surface
  bgElevated:   '#F8F9FA',  // soft gray tile / sheet surface
  bgInput:      '#F8F9FA',  // soft input surface
  surface:      '#F8F9FA',
  white:        '#FFFFFF',
  creamSurface: '#F5EFE6',  // warm cream trust section
  mint:         '#CFEDE2',  // creator banner mint
  navy:         '#103452',  // deep navy footer / secondary accent
  darkPill:     '#18181B',  // dark pill CTA ("Shop Art", "View All")

  // ── Primary Accent (also aliased as gold for existing screens) ──
  primary:      '#7C3AED',
  primaryHover: '#6D28D9',
  primaryLight: '#F5F3FF',
  gold:         '#7C3AED',  // vibrant purple primary CTA
  goldLight:    '#8B5CF6',
  goldDim:      '#F5F3FF',  // soft lavender tint

  // ── Text (aliased as cream* for existing screen compat) ─
  cream:        '#111827',  // primary dark ink
  creamDim:     '#6B7280',  // secondary muted ink
  creamFaint:   '#9CA3AF',  // placeholder / strikethrough compare price

  // ── Semantic ─────────────────────────────────────────────
  success:      '#16A34A',
  error:        '#DC2626',
  warning:      '#D97706',

  // ── Borders ───────────────────────────────────────────────
  border:       '#E5E7EB',  // subtle card border
  borderGold:   '#DDD6FE',  // soft purple border

  // ── Tabs ─────────────────────────────────────────────────
  tabActive:    '#7C3AED',
  tabInactive:  '#6B7280',

  // ── Overlay ───────────────────────────────────────────────
  overlay:      'rgba(17,24,39,0.55)',
  overlayLight: 'rgba(17,24,39,0.22)',
} as const;

export const Typography = {
  // Clean geometric sans headings (matching Plus Jakarta Sans / Inter on web)
  heading: {
    fontFamily: 'Inter_700Bold',
    color: Colors.cream,
    letterSpacing: -0.3,
  },
  headingItalic: {
    fontFamily: 'Inter_600SemiBold',
    color: Colors.cream,
  },
  display: {
    fontFamily: 'Inter_700Bold',
    color: Colors.cream,
    letterSpacing: -0.5,
  },

  // Inter — clean, modern body
  body: {
    fontFamily: 'Inter_400Regular',
    color: Colors.cream,
  },
  bodySemibold: {
    fontFamily: 'Inter_600SemiBold',
    color: Colors.cream,
  },
  bodyBold: {
    fontFamily: 'Inter_700Bold',
    color: Colors.cream,
  },
  caption: {
    fontFamily: 'Inter_400Regular',
    color: Colors.creamDim,
    fontSize: 12,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    color: Colors.gold,
  },
} as const;

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
} as const;

export const Radius = {
  sm:  8,
  md:  12,
  lg:  18,
  xl:  24,
  full: 999,
} as const;

export const Shadow = {
  gold: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  card: {
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;
