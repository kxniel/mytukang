// WCAG 2.x relative luminance and contrast ratio. Pure functions.

// "#5B21B6" or "5b21b6" -> [91, 33, 182]. Returns null for anything else.
export const hexToRgb = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex ?? "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const channel = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

export const luminance = (hex) => {
  const rgb = hexToRgb(hex);
  if (!rgb) return NaN;
  const [r, g, b] = rgb.map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Ratio between 1 and 21, symmetric in its arguments.
export const contrast = (a, b) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// Rounded down to 2 decimals, so a recorded value never overstates the ratio.
export const contrastText = (a, b) => (Math.floor(contrast(a, b) * 100) / 100).toFixed(2);
