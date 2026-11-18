// One icon library (Lucide), one style: 24x24 grid, 2px stroke, outline by
// default, filled when active/selected. Returns an SVG string.
import { ICONS } from "./lucide.js";

// Hand-made filled variants where filling every shape would hide inner detail.
// Inner detail is drawn in var(--cut), the colour of the surface behind the icon.
const FILLED = {
  house: '<path fill="currentColor" d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path stroke="var(--cut)" d="M15 21v-6a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v6"/>',
  search: '<circle fill="currentColor" cx="11" cy="11" r="8"/><path d="m21 21-4.34-4.34"/>',
  "clipboard-list": '<path fill="currentColor" d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2z"/><rect fill="currentColor" width="8" height="4" x="8" y="2" rx="1" ry="1"/><g stroke="var(--cut)"><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></g>',
};

const fillAll = (inner) => inner.replace(/<(path|circle|rect|polygon|ellipse)\b/g, '<$1 fill="currentColor"');

export const icon = (name, { size = 24, filled = false, cls = "" } = {}) => {
  const inner = filled ? FILLED[name] || fillAll(ICONS[name] || "") : ICONS[name] || "";
  return `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
};

export const hasIcon = (name) => name in ICONS;
