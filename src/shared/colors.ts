const PALETTE = [
  "#FFEB3B", // yellow
  "#76FF03", // light green
  "#40C4FF", // light blue
  "#FF4081", // pink
  "#FF9100", // orange
  "#E040FB", // purple
  "#64FFDA", // teal
  "#FF6E40", // deep orange
  "#B2FF59", // lime
  "#448AFF", // blue
  "#FF5252", // red
  "#69F0AE", // green
  "#FFAB40", // amber
  "#7C4DFF", // deep purple
  "#18FFFF", // cyan
  "#F50057", // pink accent
];

export function getColorForIndex(index: number): string {
  return PALETTE[index % PALETTE.length];
}

/**
 * Estimate whether the background behind text is dark or light
 * by examining the computed text color's luminance.
 * Light text color → dark background, dark text color → light background.
 */
export function isDarkBackground(element: Element): boolean {
  const style = window.getComputedStyle(element);
  const color = style.color;
  const rgb = parseRGB(color);
  if (!rgb) return false;
  const luminance = relativeLuminance(rgb.r, rgb.g, rgb.b);
  // If text is bright (luminance > 0.5), background is likely dark
  return luminance > 0.5;
}

function parseRGB(color: string): { r: number; g: number; b: number } | null {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return null;
  return { r: parseInt(match[1]), g: parseInt(match[2]), b: parseInt(match[3]) };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r / 255, g / 255, b / 255].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Returns a highlight CSS style adapted for the background.
 * On light backgrounds: semi-transparent vivid color.
 * On dark backgrounds: more opaque, slightly desaturated.
 */
export function getHighlightStyle(
  color: string,
  dark: boolean
): { backgroundColor: string; color: string } {
  if (dark) {
    return {
      backgroundColor: hexToRgba(color, 0.35),
      color: "inherit",
    };
  }
  return {
    backgroundColor: hexToRgba(color, 0.4),
    color: "inherit",
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
