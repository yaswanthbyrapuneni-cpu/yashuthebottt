// CallIt "Dark Editorial" design tokens — ported 1:1 from callit_design_system.md
export const colors = {
  primary: '#7C5CFF',
  onPrimary: '#0C0C0C',
  primaryContainer: '#231B42',
  onPrimaryContainer: '#E0D8FF',

  // YES / NO are reserved for calls only (and verified accuracy for YES)
  yes: '#10B981',
  onYes: '#042F2E',
  yesContainer: '#0B2922',
  onYesContainer: '#6EE7B7',
  no: '#F43F5E',
  onNo: '#1E1E1E',
  noContainer: '#2E121B',
  onNoContainer: '#FDA4AF',

  background: '#080C15',
  surface: '#080C15',
  surfaceSecondary: '#111827',
  surfaceCard: '#171D2B',
  surfaceElevated: '#1E2638',
  onSurface: '#FFFFFF',
  onSurfaceSecondary: '#E5E7EB',

  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  border: '#262D3D',
  borderStrong: '#374151',

  // Streaks / warnings (amber) — used instead of YES-green for streak flames
  warning: '#F59E0B',
  onWarning: '#111827',
  warningContainer: '#2B2110',
};

export const radius = { sm: 6, base: 10, md: 12, lg: 16, xl: 20, xxl: 24, full: 9999 };

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, section: 28, page: 16 };

export const fonts = {
  regular: 'Inter_400Regular',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
  mono: 'JetBrainsMono_600SemiBold',
};

const tab = { fontVariant: ['tabular-nums'] };

export const type = {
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
  monoSm: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, ...tab },
};

// Motion tokens (ms)
export const motion = { stateChange: 120, surfaceEnter: 240, surfaceExit: 160 };

// Category art direction — gradients stand in for photography until real images are wired
export const categoryArt = {
  Cricket: { icon: 'cricket', grad: ['#0E2A3B', '#0B1726', '#080C15'] },
  Cinema: { icon: 'movie-open-outline', grad: ['#2B1745', '#170F2B', '#080C15'] },
  Tech: { icon: 'chip', grad: ['#10284A', '#0D1A33', '#080C15'] },
  'Hot Takes': { icon: 'fire', grad: ['#3A2210', '#21160D', '#080C15'] },
  Everyday: { icon: 'coffee-outline', grad: ['#25303F', '#161D29', '#080C15'] },
  City: { icon: 'city-variant-outline', grad: ['#1D2B3A', '#121B27', '#080C15'] },
};

export const CATEGORIES = ['Cricket', 'Cinema', 'Tech', 'Hot Takes', 'Everyday'];
