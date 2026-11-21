// Direction C "Rumah", refined: the ONE source of the illustration language for every c-full mockup.
// Static design mockup only. It draws:
//   <div class="house" data-house="menu|empty|login"></div>  the cutaway house (one drawing, three uses)
//   <span class="mh" data-part="cat"></span>                  the mini house: which part of the house a job is in
//   <i data-tr="cat"></i>                                      a trade glyph (Bold Hierarchical geometry, recoloured)
//   <i data-ic="back"></i>                                     a UI glyph (24 px, stroke, currentColor)
// Halloween is the class "hw" on <html>. Residents (moon, bats, ghost, cobweb, pumpkin, black cat) each have
// ONE home in the house and are only drawn where the house is drawn. None sits on a pin, button, price or warning.
(() => {
  const HW = document.documentElement.classList.contains("hw");
  const ASSET = "../../assets/halloween/";

  const TRADE = {
    plafon: '<g transform="translate(13.8 10.2) scale(0.93) rotate(45) translate(-12 -12)"><path fill="var(--ic-2)" d="M3,21L21,21L21,15.5L14,11.5L10,11.5L3,15.5Z"/><path fill="var(--ic)" d="M9.5,4.5A2.5,2.5 0 0 1 14.5,4.5V12H9.5Z"/></g>',
    kayu: '<polygon fill="var(--ic-2)" points="7,7 22,7 22,11 20.5,13.4 19,12.2 17.5,14.6 16,13.4 14.5,15.8 13,14.6 11.5,17.0 10,15.8 8.5,18.2 7,17.0"/><path fill="var(--ic)" fill-rule="evenodd" d="M2,11L4,5L9,7V19H2Z M4,11H7V16H4Z"/>',
    serabutan: '<g transform="translate(12 12) rotate(45) scale(.9) translate(-12 -12)"><path fill="var(--ic-2)" d="M10,8H14V22H10Z"/><path fill="var(--ic)" d="M6,5L9,2H10V6H14V2H15L18,5V10.5H6Z"/></g>',
    cat: '<path fill="var(--ic-2)" fill-rule="evenodd" d="M2,3H20V11H2Z M5,5.5H17V7H5Z"/><path fill="var(--ic)" d="M19,3H22V13.5H13.5V16H14.5V22H9.5V16H10.5V10.5H19Z"/>',
    batu: '<path fill="var(--ic-2)" d="M2,7H11V11H2Z M13,7H22V11H13Z M2,13H6V17H2Z M8,13H16V17H8Z M18,13H22V17H18Z M2,19H11V22H2Z M13,19H22V22H13Z"/><polygon fill="var(--ic)" points="12,2 15,3.8 22,4.5 22,6 2,6 2,4.5 9,3.8"/>',
    keramik: '<path fill="var(--ic-2)" fill-rule="evenodd" d="M2,5H20V22H2Z M10,7H12V12H18V14H12V20H10V14H4V12H10Z"/><polygon fill="var(--ic)" points="12.5,2 22,2 22,11.5 12.5,11.5"/>',
  };

  const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    back: `<path ${S} stroke-width="2.4" d="M15 5l-7 7 7 7"/>`,
    next: `<path ${S} d="M9 5l7 7-7 7"/>`,
    search: `<circle cx="10.5" cy="10.5" r="6.5" ${S} stroke-width="2.4"/><path ${S} stroke-width="2.4" d="M15.5 15.5L21 21"/>`,
    home: '<path fill="currentColor" d="M2 11L12 3l10 8v2h-2v9h-6v-6h-4v6H4v-9H2z"/>',
    homeO: `<path ${S} d="M3 11.5L12 4l9 7.5M5.5 10v10h4.5v-5.5h4V20h4.5V10"/>`,
    orders: '<path fill="currentColor" d="M5 4h4V2h6v2h4v18H5zM9.2 12.6l-1.4 1.4 3.2 3.2 5.4-5.4-1.4-1.4-4 4z"/>',
    ordersO: `<path ${S} d="M5,5H19V21H5Z M9,5V3H15V5 M8.5,13.5L11,16L15.5,11"/>`,
    chat: '<path fill="currentColor" d="M3 4h18v14h-9.5L7 21.8V18H3z"/>',
    chatO: `<path ${S} d="M4,5H20V17H11L7,20.5V17H4Z M8,11H16"/>`,
    inbox: `<path ${S} d="M3 13l3-8h12l3 8v6H3z M3 13h5l1.5 2.5h5L16 13h5"/>`,
    plus: `<path ${S} stroke-width="2.6" d="M12 5v14M5 12h14"/>`,
    check: `<path ${S} stroke-width="2.6" d="M5 12.5l4.5 4.5L19 7.5"/>`,
    lock: `<rect x="5" y="11" width="14" height="10" rx="2" ${S}/><path ${S} d="M8 11V8a4 4 0 0 1 8 0v3"/>`,
    shield: `<path ${S} d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z M8.5 12l2.5 2.5 4.5-4.5"/>`,
    camera: `<path ${S} d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5" ${S}/>`,
    send: '<path fill="currentColor" d="M3 20.5V14l9-2-9-2V3.5L22 12z"/>',
    clip: `<path ${S} d="M20 11.5l-8 8a5 5 0 0 1-7-7l8.5-8.5a3.5 3.5 0 0 1 5 5L10 17.5a2 2 0 0 1-3-3l7.5-7.5"/>`,
    star: '<path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>',
    pin: `<path ${S} d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5" ${S}/>`,
    gear: `<circle cx="12" cy="12" r="3" ${S}/><path ${S} d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>`,
    swap: `<path ${S} d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>`,
    user: `<circle cx="12" cy="8" r="4" ${S}/><path ${S} d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/>`,
    trophy: `<path ${S} d="M7 4h10v5a5 5 0 0 1-10 0z M7 6H4v1a3 3 0 0 0 3 3 M17 6h3v1a3 3 0 0 1-3 3 M12 14v4 M8 21h8 M9 18h6"/>`,
    wallet: `<path ${S} d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3z M3 7l12-3v3 M16 13.5h2"/>`,
    cal: `<rect x="3" y="5" width="18" height="16" rx="2" ${S}/><path ${S} d="M3 10h18M8 3v4M16 3v4"/>`,
    help: `<circle cx="12" cy="12" r="9" ${S}/><path ${S} d="M9.5 9.5a2.5 2.5 0 0 1 4.8 1c0 1.8-2.3 2.2-2.3 3.8M12 17.5v.1"/>`,
    doc: `<path ${S} d="M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6M9 16h6"/>`,
    out: `<path ${S} d="M14 4h5v16h-5 M10 8l-4 4 4 4 M6 12h10"/>`,
    bell: `<path ${S} d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 21h4"/>`,
    eye: `<path ${S} d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3" ${S}/>`,
    sun: `<circle cx="12" cy="12" r="4" ${S}/><path ${S} d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>`,
    moon: `<path ${S} d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>`,
    globe: `<circle cx="12" cy="12" r="9" ${S}/><path ${S} d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>`,
    contrast: `<circle cx="12" cy="12" r="9" ${S}/><path fill="currentColor" d="M12 3a9 9 0 0 1 0 18z"/>`,
    bolt: '<path fill="currentColor" d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    flag: `<path ${S} d="M5 21V4h11l-2 4 2 4H5"/>`,
    filter: `<path ${S} d="M4 6h16M7 12h10M10 18h4"/>`,
    phone: `<rect x="7" y="2.5" width="10" height="19" rx="2.5" ${S}/><path ${S} d="M11 18.5h2"/>`,
    x: `<path ${S} stroke-width="2.4" d="M6 6l12 12M18 6L6 18"/>`,
  };

  // ---------- the cutaway house, 358 x 360 ----------
  const cat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="var(--cat)" ${HW ? 'stroke="#C4B5FD" stroke-width="2" stroke-linejoin="round"' : ""} d="M21.6,26.5C21.4,22.6 22.2,19.4 23.8,16.8L22.6,5.8C22.5,5 23.3,4.5 24,4.9L32,11.4C33.3,11.1 34.6,11 36,11S38.7,11.1 40,11.4L48,4.9C48.7,4.5 49.5,5 49.4,5.8L48.2,16.8C49.8,19.4 50.6,22.6 50.4,26.5C50.2,30 48.8,33 46.6,35.2C52.4,40.4 55.4,48.4 55,56.8C59.4,57 62.2,53.6 61.4,48.4C61,45.8 62.6,44.2 64.4,45C66.4,46 67,49 66.6,52C65.6,59.6 59.6,64.2 51.6,63.6C49.4,64.4 45.6,64.8 36,64.8C21.4,64.8 17.4,63.6 17,58.8C16.4,49.8 19.2,40.8 25.4,35.2C23.2,33 21.8,30 21.6,26.5Z"/><g fill="var(--cat-eye)"><ellipse cx="30.2" cy="25.06" rx="2.4" ry="3.4"/><ellipse cx="41.8" cy="25.06" rx="2.4" ry="3.4"/></g></g>`;

  const bricks = () => {
    let out = "";
    for (let r = 0; r < 5; r++) {
      const y = 242 + r * 12, odd = r % 2;
      const xs = odd ? [194, 209, 239, 269, 299] : [194, 224, 254, 284];
      xs.forEach((x, i) => {
        const w = odd && (i === 0 || i === xs.length - 1) ? 13 : 28;
        out += `<rect x="${x}" y="${y}" width="${w}" height="10"/>`;
      });
    }
    return out;
  };

  const scene = ({ open = false, roofCat = true } = {}) => `
    <rect width="358" height="360" fill="var(--sky)"/>
    <rect x="0" y="326" width="358" height="34" fill="var(--ground)"/>
    <rect x="262" y="60" width="24" height="60" fill="var(--roof-2)"/>
    <polygon points="14,150 196,62 344,150" fill="var(--roof)"/>
    <g stroke="var(--roof-2)" stroke-width="2" opacity=".5"><path d="M58 129H309"/><path d="M104 107H272"/><path d="M150 85H235"/></g>
    <rect x="182" y="100" width="28" height="30" rx="14" fill="var(--glass)"/>
    ${roofCat ? cat(66, 66, 0.62) : ""}
    <rect x="28" y="150" width="302" height="20" fill="var(--ceil)"/>
    <g stroke="var(--ceil-line)" stroke-width="1.5"><path d="M88 150v20M148 150v20M208 150v20M268 150v20"/></g>
    <rect x="36" y="170" width="286" height="140" fill="var(--wall)"/>
    <rect x="36" y="170" width="140" height="140" fill="var(--paint)"/>
    <rect x="176" y="170" width="6" height="140" fill="var(--ceil-line)"/>
    <rect x="52" y="184" width="54" height="50" rx="2" fill="var(--wood)"/>
    <rect x="58" y="190" width="19" height="38" fill="var(--glass)"/><rect x="81" y="190" width="19" height="38" fill="var(--glass)"/>
    ${open
      ? '<rect x="126" y="226" width="44" height="84" fill="var(--glass)"/><path d="M126 226l-14 6v84l14-6z" fill="var(--wood)"/>'
      : '<rect x="126" y="226" width="44" height="84" fill="var(--wood)"/><rect x="131" y="231" width="34" height="79" fill="var(--wood-2)" opacity=".6"/><circle cx="160" cy="270" r="3" fill="var(--knob)"/>'}
    <rect x="192" y="240" width="122" height="70" fill="var(--mortar)"/>
    <g fill="var(--brick)">${bricks()}</g>
    <rect x="222" y="198" width="56" height="4" fill="var(--wood)"/>
    <rect x="232" y="182" width="36" height="16" rx="2" fill="var(--tool)"/><path d="M242 182v-5h16v5" fill="none" stroke="var(--tool)" stroke-width="3"/>
    <rect x="28" y="310" width="302" height="16" fill="var(--tile)"/>
    <g stroke="var(--tile-line)" stroke-width="1.5"><path d="M28 310h302"/><path d="M58 310v16M98 310v16M138 310v16M178 310v16M218 310v16M258 310v16M298 310v16"/></g>`;

  const img = (file, style) => `<img class="ch" src="${ASSET}${file}" alt="" style="${style}">`;

  // Each resident has ONE home in the house (feature map §5.3).
  const residentsHome = () => HW ? [
    img("moon-crescent-gold.svg", "left:18px;top:14px;width:40px"),
    img("bat-filled.svg", "left:276px;top:10px;width:60px"),
    img("ghost-peek.svg", "left:180px;top:96px;width:32px"),
    img("cobweb-colored.svg", "left:0;top:150px;width:32px"),
    img("pumpkin-colored.svg", "left:318px;top:318px;width:38px"),
  ].join("") : "";

  // In the empty state the residents gather at the open door.
  const residentsGather = () => HW ? [
    img("moon-crescent-gold.svg", "left:18px;top:60px;width:40px"),
    img("bat-filled.svg", "left:118px;top:178px;width:60px"),
    img("ghost-colored.svg", "left:186px;top:252px;width:52px"),
    img("pumpkin-colored.svg", "left:66px;top:282px;width:48px"),
    img("cobweb-colored.svg", "left:182px;top:170px;width:30px"),
  ].join("") : "";

  const PINS = [
    ["plafon", "Plafon", 137, 136],
    ["cat", "Cat", 48, 244],
    ["kayu", "Kayu", 118, 252],
    ["serabutan", "Serabutan", 196, 206],
    ["batu", "Batu", 222, 262],
    ["keramik", "Keramik", 131, 308],
  ];

  const tradeSvg = (id, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${TRADE[id] || ""}</svg>`;

  const drawHouse = (el) => {
    const mode = el.dataset.house;
    const crop = el.dataset.crop || "0 0 358 360";
    const cy = +crop.split(" ")[1] || 0;
    // Residents are placed in scene coordinates; shift them with the crop so they keep their home.
    const layer = (html) => html ? `<div style="position:absolute;left:0;right:0;top:${-cy}px;height:360px;pointer-events:none">${html}</div>` : "";
    if (mode === "menu") {
      el.innerHTML = `<svg class="scene" viewBox="${crop}" aria-hidden="true">${scene()}</svg>${residentsHome()}` +
        PINS.map(([id, label, x, y]) => `<a class="pin" href="search.html" style="left:${x}px;top:${y}px" aria-label="${label}">${label}</a>`).join("");
    } else if (mode === "empty") {
      el.innerHTML = `<svg class="scene" viewBox="${crop}" aria-hidden="true">${scene({ open: true, roofCat: false })}${cat(128, 268, 0.62)}</svg>${layer(residentsGather())}`;
    } else if (mode === "login") {
      el.innerHTML = `<svg class="scene" viewBox="${crop}" aria-hidden="true">${scene({ open: true })}</svg>` +
        layer(HW ? img("moon-crescent-gold.svg", "left:18px;top:60px;width:40px") + img("pumpkin-colored.svg", "left:318px;top:318px;width:38px") : "");
    }
  };

  // ---------- mini house: the part of the house a job is in ----------
  const PART = {
    plafon: '<rect x="8" y="17" width="24" height="4"/>',
    cat: '<rect x="9" y="21" width="10.5" height="12"/>',
    kayu: '<rect x="13" y="25" width="5" height="8"/><rect x="10" y="22.5" width="3" height="3"/>',
    batu: '<path d="M21 21h10v3h-10zM21 25.5h10v3h-10zM21 30h10v3h-10z"/>',
    keramik: '<rect x="6" y="33" width="28" height="3"/>',
    serabutan: '<rect x="24" y="22.5" width="6" height="4" rx=".6"/>',
  };
  const miniHouse = (part, size) => `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M4 18L20 6l16 12" fill="none" stroke="var(--meta)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M8 18v15h24V18" fill="none" stroke="var(--meta)" stroke-width="2"/><path d="M6 34.5h28" stroke="var(--meta)" stroke-width="2"/>
    <g fill="var(--brand)">${PART[part] || ""}</g></svg>`;

  const run = () => {
    document.querySelectorAll("[data-house]").forEach(drawHouse);
    document.querySelectorAll("[data-tr]").forEach((el) => { el.innerHTML = tradeSvg(el.dataset.tr, +(el.dataset.size || 22)); });
    document.querySelectorAll("[data-part]").forEach((el) => {
      el.innerHTML = miniHouse(el.dataset.part, el.classList.contains("lg") ? 48 : 36);
      if (!el.getAttribute("aria-label")) el.setAttribute("aria-hidden", "true");
    });
    document.querySelectorAll("[data-ic]").forEach((el) => {
      const n = +(el.dataset.size || 24);
      el.innerHTML = `<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true">${IC[el.dataset.ic] || ""}</svg>`;
      el.style.display = "inline-grid"; el.style.placeItems = "center"; el.style.flex = "none";
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
