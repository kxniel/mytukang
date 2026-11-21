// The mini house (mockup c.js miniHouse): the part of the house a job is in, drawn on
// every job surface (search head, scope, orders, order detail, chat, complete).
// Keyed by the app trade id; decorative (the text next to it names the trade).
const PART = {
  ceiling: '<rect x="8" y="17" width="24" height="4"/>',
  painting: '<rect x="9" y="21" width="10.5" height="12"/>',
  carpentry: '<rect x="13" y="25" width="5" height="8"/><rect x="10" y="22.5" width="3" height="3"/>',
  masonry: '<path d="M21 21h10v3h-10zM21 25.5h10v3h-10zM21 30h10v3h-10z"/>',
  tiling: '<rect x="6" y="33" width="28" height="3"/>',
  handyman: '<rect x="24" y="22.5" width="6" height="4" rx=".6"/>',
  electrical: '<path d="M21 20l-5 7h4l-2 6 6-8h-4l2-5z"/>',
};
export const miniHouse = (trade, lg = false) => `<span class="mh${lg ? " lg" : ""}" data-part="${trade || ""}" aria-hidden="true"><svg width="${lg ? 48 : 36}" height="${lg ? 48 : 36}" viewBox="0 0 40 40" focusable="false"><path d="M4 18L20 6l16 12" fill="none" stroke="var(--meta)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 18v15h24V18" fill="none" stroke="var(--meta)" stroke-width="2"/><path d="M6 34.5h28" stroke="var(--meta)" stroke-width="2"/><g fill="var(--brand)">${PART[trade] || ""}</g></svg></span>`;
