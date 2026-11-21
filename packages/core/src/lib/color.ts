import { colord, extend } from 'colord';
import a11yPlugin from 'colord/plugins/a11y';

extend([a11yPlugin]);

const BLACK = '#000000';
const WHITE = '#ffffff';

/**
 * Returns the icon/text color (`#000000` or `#ffffff`) that has the best WCAG
 * contrast ratio against the given background color.
 */
export function getContrastTextColor(hex: string): '#000000' | '#ffffff' {
  const color = colord(hex);
  if (!color.isValid()) return WHITE;
  return color.contrast(BLACK) >= color.contrast(WHITE) ? BLACK : WHITE;
}
