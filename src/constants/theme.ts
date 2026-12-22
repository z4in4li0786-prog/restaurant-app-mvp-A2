// src/constants/theme.ts
// Premium design tokens for RestaurantGo
// Backward compatible with the old palette — every previous key is still present.

/* ============================================================
 * COLORS
 * ========================================================== */
export const Colors = {
  // Brand — orange identity
  primary: '#E85D04',
  primaryDark: '#C2410C',
  primaryLight: '#FFF1E6',
  primaryTint: '#FFF8F2',

  // Gradient stops (for expo-linear-gradient)
  gradientStart: '#F48C06',
  gradientEnd: '#E85D04',

  // Surfaces
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',

  // Text — deep ink for a premium feel
  text: '#0F172A',          // primary headings / body
  textSecondary: '#64748B', // muted secondary
  textLight: '#94A3B8',     // tertiary / placeholders

  // Legacy aliases (kept for older imports)
  ink: '#0F172A',
  inkSoft: '#1E293B',
  muted: '#64748B',
  faint: '#94A3B8',

  // Lines
  border: '#E2E8F0',
  divider: '#F1F5F9',

  // Semantic
  success: '#059669',
  successLight: '#ECFDF5',
  error: '#DC2626',
  errorLight: '#FEF2F2',
  warning: '#D97706',
  warningLight: '#FFFBEB',

  // Pure
  white: '#FFFFFF',
  black: '#000000',

  // Overlays (glass / scrims)
  overlayLight: 'rgba(255,255,255,0.9)',
  overlayDark: 'rgba(15,23,42,0.4)',
  shadow: '#0F172A',
  primaryShadow: '#E85D04',
} as const;

/* ============================================================
 * SPACING
 * ========================================================== */
export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  huge: 40,
} as const;

/* ============================================================
 * RADIUS
 * ========================================================== */
export const Radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 14,
  xl: 18,
  xxl: 22,
  round: 999,
} as const;

/* ============================================================
 * FONT SIZE (legacy scale)
 * ========================================================== */
export const FontSize = {
  micro: 11,
  small: 12,
  meta: 13,
  body: 14,
  medium: 16,
  large: 18,
  xlarge: 22,
  xxlarge: 28,
  huge: 32,
} as const;

/* ============================================================
 * FONT WEIGHTS
 * ========================================================== */
export const FontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
} as const;

/* ============================================================
 * ELEVATION / SHADOWS
 * Use inside StyleSheet.create as `...Shadow.L2`
 * ========================================================== */
export const Shadow = {
  none: {},

  // Resting cards
  L1: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  // Interactive cards
  L2: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },

  // Hero / primary CTA (orange glow)
  L3: {
    shadowColor: Colors.primaryShadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },

  // Subtle top bar
  topBar: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
} as const;

/* ============================================================
 * TYPOGRAPHY PRESETS
 * Spread into a Text style: `style={[Typography.h1, { color: ... }]}`
 * ========================================================== */
export const Typography = {
  display: {
    fontSize: 28,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
    color: Colors.text,
  },
  h1: {
    fontSize: 24,
    fontWeight: '800' as const,
    letterSpacing: -0.3,
    color: Colors.text,
  },
  h2: {
    fontSize: 19,
    fontWeight: '800' as const,
    letterSpacing: -0.2,
    color: Colors.text,
  },
  h3: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  body: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text,
  },
  meta: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.4,
    color: Colors.textSecondary,
    textTransform: 'uppercase' as const,
  },
  price: {
    fontSize: 15,
    fontWeight: '800' as const,
    color: Colors.primary,
  },
} as const;

/* ============================================================
 * LAYOUT CONSTANTS
 * ========================================================== */
export const Layout = {
  screenPadding: 20,
  screenPaddingTop: 16,
  screenPaddingBottom: 40,
  cardPadding: 16,
  cardGap: 12,
  sectionGap: 24,
  headerHeight: 60,
  bottomNavHeight: 72,
  inputHeight: 52,
  buttonHeight: 54,
  buttonHeightSmall: 44,
  iconTile: 64,
  iconTileSmall: 40,
} as const;

/* ============================================================
 * GRADIENTS (for expo-linear-gradient `colors` prop)
 * ========================================================== */
export const Gradients = {
  primary: [Colors.gradientStart, Colors.gradientEnd] as const,
  primarySoft: ['#FFE4CC', '#FFF1E6'] as const,
  surface: ['#FFFFFF', '#F8FAFC'] as const,
} as const;