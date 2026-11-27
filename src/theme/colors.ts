/**
 * ReadList Theme - Light and Dark Color Palettes
 * Warm bookish aesthetics with accessible contrast.
 */
export const lightColors = {
  // Brand & Accents
  primary: '#B45309', // Warm amber / terracotta
  primaryLight: '#FEF3C7',
  primaryDark: '#78350F',
  secondary: '#0F766E', // Deep teal / sage
  secondaryLight: '#CCFBF1',

  // Backgrounds
  background: '#FAF8F5', // Soft warm parchment
  surface: '#FFFFFF', // Clean card surface
  surfaceElevated: '#F5F1EB', // Elevated surface

  // Typography / Ink
  textPrimary: '#1F2937', // Deep charcoal
  textSecondary: '#4B5563', // Muted slate
  textMuted: '#9CA3AF', // Subtle gray
  textInverse: '#FFFFFF',

  // UI Status
  error: '#DC2626',
  errorBackground: '#FEE2E2',
  success: '#16A34A',
  successBackground: '#DCFCE7',
  warning: '#D97706',
  warningBackground: '#FEF3C7',

  // Borders & Dividers
  border: '#E5E0D8',
  borderLight: '#F3EFEA',
  borderFocus: '#B45309',

  // Utility
  backdrop: 'rgba(0, 0, 0, 0.45)',
  transparent: 'transparent',
  cardShadow: 'rgba(0, 0, 0, 0.05)',
  isDark: false,
};

export const darkColors: typeof lightColors = {
  // Brand & Accents
  primary: '#F59E0B', // Bright amber
  primaryLight: '#78350F',
  primaryDark: '#D97706',
  secondary: '#2DD4BF', // Bright teal
  secondaryLight: '#134E4A',

  // Backgrounds
  background: '#121214', // Deep obsidian
  surface: '#1E1E24', // Dark card surface
  surfaceElevated: '#282832', // Slightly raised card

  // Typography / Ink
  textPrimary: '#F9FAFB', // Off white
  textSecondary: '#D1D5DB', // Light slate
  textMuted: '#9CA3AF',
  textInverse: '#111827',

  // UI Status
  error: '#EF4444',
  errorBackground: '#450A0A',
  success: '#22C55E',
  successBackground: '#052E16',
  warning: '#F59E0B',
  warningBackground: '#451A03',

  // Borders & Dividers
  border: '#2E2E38',
  borderLight: '#23232C',
  borderFocus: '#F59E0B',

  // Utility
  backdrop: 'rgba(0, 0, 0, 0.75)',
  transparent: 'transparent',
  cardShadow: 'rgba(0, 0, 0, 0.3)',
  isDark: true,
};

export const colors = lightColors;
export type ColorTheme = typeof lightColors;
