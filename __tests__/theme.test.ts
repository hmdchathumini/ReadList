import { lightColors, darkColors } from '../src/theme/colors';
import { spacing } from '../src/theme/spacing';
import { typography } from '../src/theme/typography';

describe('Design Tokens & Accessibility', () => {
  it('guarantees touch targets meet minimum accessible size (>= 48dp)', () => {
    expect(spacing.minTouchTarget).toBeGreaterThanOrEqual(48);
  });

  it('provides required light and dark color keys', () => {
    const requiredKeys: (keyof typeof lightColors)[] = [
      'primary',
      'background',
      'surface',
      'textPrimary',
      'textSecondary',
      'error',
      'border',
    ];

    for (const key of requiredKeys) {
      expect(lightColors[key]).toBeDefined();
      expect(darkColors[key]).toBeDefined();
    }
  });

  it('ensures distinct backgrounds for light and dark modes', () => {
    expect(lightColors.background).not.toBe(darkColors.background);
    expect(darkColors.isDark).toBe(true);
    expect(lightColors.isDark).toBe(false);
  });

  it('verifies typography scale definitions', () => {
    expect(typography.h1.fontSize).toBe(28);
    expect(typography.button.fontSize).toBe(16);
    expect(typography.caption.fontSize).toBe(13);
  });
});
