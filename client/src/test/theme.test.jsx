import { describe, expect, it } from 'vitest';
import theme from '../theme';

// Regression: MUI defaults to Roboto, which made MUI-rendered storefront
// sections ("Popular Right Now", chips) use a different typeface than the
// Montserrat set on the body, and made `color="primary"` chips MUI blue
// instead of NepMart red.
describe('storefront MUI theme', () => {
  it('uses the storefront Montserrat typeface', () => {
    expect(theme.typography.fontFamily).toContain('Montserrat');
  });

  it('uses the NepMart red as primary color', () => {
    expect(theme.palette.primary.main).toBe('#ff5252');
  });
});
