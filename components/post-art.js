// Example pictures for guided posting: simple line drawings (no text, so they
// need no translation), coloured only with tokens. Decorative: the caption
// next to each one carries the meaning. See `.art` in css/app.css.
const ART = {
  // A wall with a damaged spot, framed like a camera viewfinder.
  photo: `<rect class="t l" x="52" y="44" width="96" height="56"/>
<path class="l" d="M44 48 100 16l56 32"/>
<rect class="l" x="64" y="68" width="16" height="32"/>
<circle class="dot" cx="122" cy="72" r="8"/><circle class="p d" cx="122" cy="72" r="15"/>
<path class="p" d="M22 34V18h16M178 34V18h-16M22 88v16h16M178 88v16h-16"/>`,
  // A floor plan: three rooms with door gaps.
  rooms: `<rect class="t l" x="30" y="14" width="140" height="92"/>
<path class="l" d="M92 14v26M92 58v48M92 62h26M136 62h34"/>
<circle class="dot" cx="61" cy="60" r="7"/><circle class="dot" cx="131" cy="38" r="7"/><circle class="dot" cx="131" cy="84" r="7"/>`,
  // A floor with its two sides marked.
  size: `<rect class="t l" x="34" y="32" width="120" height="68"/>
<path class="l d" d="M34 66h120M94 32v68"/>
<path class="p" d="M34 18h120M34 12v12M154 12v12M170 32v68M164 32h12M164 100h12"/>`,
  // A wall seen from the front with its length and height marked.
  wall: `<rect class="t l" x="40" y="22" width="120" height="78"/>
<path class="l d" d="M40 61h120"/>
<path class="p" d="M40 110h120M40 104v12M160 104v12M24 22v78M18 22h12M18 100h12"/>`,
  // Three material tiers: one, two or three filled marks.
  tier1: `<rect class="t l" x="60" y="20" width="80" height="80" rx="10"/><circle class="dot" cx="100" cy="60" r="10"/>`,
  tier2: `<rect class="t l" x="60" y="20" width="80" height="80" rx="10"/><circle class="dot" cx="84" cy="60" r="10"/><circle class="dot" cx="116" cy="60" r="10"/>`,
  tier3: `<rect class="t l" x="60" y="20" width="80" height="80" rx="10"/><circle class="dot" cx="76" cy="60" r="9"/><circle class="dot" cx="100" cy="60" r="9"/><circle class="dot" cx="124" cy="60" r="9"/>`,
  // A house in section: two floors.
  floors: `<path class="l" d="M28 46 100 12l72 34"/>
<rect class="t l" x="40" y="46" width="120" height="30"/>
<rect class="t l" x="40" y="76" width="120" height="32"/>
<rect class="l" x="78" y="54" width="14" height="14"/><rect class="l" x="108" y="54" width="14" height="14"/>
<rect class="l" x="78" y="85" width="14" height="14"/><rect class="l" x="108" y="85" width="14" height="14"/>
<circle class="dot" cx="54" cy="61" r="6"/><circle class="dot" cx="54" cy="92" r="6"/>`,
  // A wall with three spots to fix (sockets, doors or drains).
  points: `<rect class="t l" x="24" y="18" width="152" height="84"/>
<rect class="p" x="44" y="48" width="24" height="24" rx="5"/><rect class="p" x="88" y="48" width="24" height="24" rx="5"/><rect class="p" x="132" y="48" width="24" height="24" rx="5"/>
<circle class="dot" cx="52" cy="60" r="3"/><circle class="dot" cx="60" cy="60" r="3"/>
<circle class="dot" cx="96" cy="60" r="3"/><circle class="dot" cx="104" cy="60" r="3"/>
<circle class="dot" cx="140" cy="60" r="3"/><circle class="dot" cx="148" cy="60" r="3"/>`,
};

export const KINDS = Object.keys(ART);

export const art = (kind) =>
  `<svg class="art" viewBox="0 0 200 120" width="200" height="120" aria-hidden="true" focusable="false">${ART[kind] || ""}</svg>`;
