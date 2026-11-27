/**
 * ReadList Theme - Spacing & Layout Tokens
 * Consistent spacing scale with minimum touch targets of 48dp for accessibility.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,

  // Accessible touch target (minimum 48dp on Android / 44pt on iOS)
  minTouchTarget: 48,

  // Common border radiuses
  radiusSm: 6,
  radiusMd: 10,
  radiusLg: 14,
  radiusPill: 9999,
} as const;

export type Spacing = typeof spacing;
