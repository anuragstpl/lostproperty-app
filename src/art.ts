// Drawings of the lost things (one per kind, in the item's colour) and the people at the desk.
const INK = "#1F2421";

function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

const wrap = (body: string, label: string) =>
  `<svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="${label}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

export function itemSvg(kind: string, hex: string, detail = ""): string {
  const c = hex;
  const d = shade(hex, 0.72);
  const extra = detailMark(detail);
  switch (kind) {
    case "compact umbrella":
      return wrap(`<path d="M22 14 L32 8 L42 14 L38 40 H26 Z" fill="${c}"/><path d="M32 8 V40" stroke="${d}"/><path d="M32 40 V50 Q32 56 37 56" fill="none"/>${extra}`, kind);
    case "golf umbrella":
      return wrap(`<path d="M18 12 L32 4 L46 12 L40 44 H24 Z" fill="${c}"/><path d="M26 12 L28 44 M38 12 L36 44" stroke="${d}"/><path d="M32 44 V58" stroke-width="3"/>${extra}`, kind);
    case "walking umbrella":
      return wrap(`<path d="M24 8 L32 4 L40 8 L36 38 H28 Z" fill="${c}"/><path d="M32 38 V52 Q32 60 25 59 Q20 58 21 53" fill="none" stroke-width="3"/>${extra}`, kind);
    case "folding umbrella":
      return wrap(`<rect x="24" y="12" width="16" height="30" rx="7" fill="${c}"/><path d="M24 26 H40" stroke="${d}"/><rect x="28" y="42" width="8" height="12" rx="3" fill="#8A6A4A"/>${extra}`, kind);
    case "rucksack":
      return wrap(`<rect x="16" y="14" width="32" height="40" rx="10" fill="${c}"/><rect x="21" y="32" width="22" height="14" rx="4" fill="${d}"/><path d="M26 14 Q32 6 38 14" fill="none"/>${extra}`, kind);
    case "tote bag":
      return wrap(`<path d="M14 24 H50 L46 56 H18 Z" fill="${c}"/><path d="M22 24 Q22 8 32 8 Q42 8 42 24" fill="none" stroke-width="2.5"/>${extra}`, kind);
    case "briefcase":
      return wrap(`<rect x="10" y="22" width="44" height="30" rx="4" fill="${c}"/><path d="M26 22 V16 H38 V22" fill="none" stroke-width="2.5"/><path d="M10 34 H54" stroke="${d}"/><rect x="29" y="31" width="6" height="6" fill="#C99A3B"/>${extra}`, kind);
    case "handbag":
      return wrap(`<path d="M12 30 Q12 54 32 54 Q52 54 52 30 Z" fill="${c}"/><path d="M20 30 Q20 14 32 14 Q44 14 44 30" fill="none" stroke-width="2.5"/>${extra}`, kind);
    case "satchel":
      return wrap(`<rect x="12" y="20" width="40" height="34" rx="6" fill="${c}"/><path d="M12 22 H52 V36 Q32 42 12 36 Z" fill="${d}"/><rect x="29" y="34" width="6" height="8" rx="1" fill="#C99A3B"/>${extra}`, kind);
    case "cap":
      return wrap(`<path d="M14 38 Q14 18 32 18 Q50 18 50 38 Z" fill="${c}"/><path d="M40 38 H60 Q58 44 44 44 H14 V38" fill="${d}"/><circle cx="32" cy="18" r="2" fill="${d}"/>${extra}`, kind);
    case "beret":
      return wrap(`<ellipse cx="32" cy="36" rx="24" ry="12" fill="${c}"/><path d="M14 40 Q32 48 50 40" stroke="${d}" fill="none" stroke-width="3"/><path d="M32 24 V20" stroke-width="3"/>${extra}`, kind);
    case "sun hat":
      return wrap(`<ellipse cx="32" cy="42" rx="28" ry="9" fill="${c}"/><path d="M18 40 Q18 20 32 20 Q46 20 46 40 Z" fill="${c}"/><path d="M18 36 H46" stroke="${d}" stroke-width="4"/>${extra}`, kind);
    case "woolly hat":
      return wrap(`<path d="M16 44 Q14 16 32 14 Q50 16 48 44 Z" fill="${c}"/><rect x="14" y="40" width="36" height="10" rx="4" fill="${d}"/><path d="M22 20 V40 M28 16 V40 M36 16 V40 M42 20 V40" stroke="${d}"/>${extra}`, kind);
    case "fedora":
      return wrap(`<ellipse cx="32" cy="44" rx="27" ry="7" fill="${d}"/><path d="M18 42 L20 22 Q32 16 44 22 L46 42 Z" fill="${c}"/><path d="M32 18 V26" stroke="${d}"/><path d="M19 36 H45" stroke="${INK}" stroke-width="4"/>${extra}`, kind);
    case "teddy bear":
      return wrap(`<circle cx="20" cy="14" r="6" fill="${c}"/><circle cx="44" cy="14" r="6" fill="${c}"/><circle cx="32" cy="22" r="12" fill="${c}"/><ellipse cx="32" cy="46" rx="14" ry="13" fill="${c}"/><circle cx="28" cy="20" r="1.5" fill="${INK}"/><circle cx="36" cy="20" r="1.5" fill="${INK}"/><ellipse cx="32" cy="26" rx="4" ry="3" fill="${d}"/>${extra}`, kind);
    case "toy train":
      return wrap(`<rect x="10" y="26" width="34" height="18" rx="3" fill="${c}"/><rect x="34" y="16" width="14" height="28" rx="2" fill="${d}"/><rect x="16" y="18" width="6" height="8" fill="${d}"/><circle cx="18" cy="48" r="5" fill="${INK}"/><circle cx="38" cy="48" r="5" fill="${INK}"/>${extra}`, kind);
    case "rag doll":
      return wrap(`<circle cx="32" cy="16" r="9" fill="#F2D2B6"/><path d="M23 12 Q32 2 41 12" fill="#8A4B2A"/><path d="M20 28 H44 L48 54 H16 Z" fill="${c}"/><path d="M24 54 V60 M40 54 V60" stroke-width="3"/>${extra}`, kind);
    case "toy rabbit":
      return wrap(`<ellipse cx="26" cy="12" rx="4" ry="10" fill="${c}"/><ellipse cx="38" cy="12" rx="4" ry="10" fill="${c}"/><circle cx="32" cy="28" r="10" fill="${c}"/><ellipse cx="32" cy="48" rx="13" ry="12" fill="${c}"/><circle cx="29" cy="26" r="1.5" fill="${INK}"/><circle cx="35" cy="26" r="1.5" fill="${INK}"/>${extra}`, kind);
    case "toy dinosaur":
      return wrap(`<path d="M8 44 Q16 30 30 32 L40 18 Q46 12 52 16 Q54 22 46 24 L44 34 Q52 40 50 50 H18 Q10 50 8 44 Z" fill="${c}"/><path d="M24 32 l3 -5 l3 5 M32 31 l3 -5 l3 5" fill="${d}"/><circle cx="48" cy="18" r="1.5" fill="${INK}"/>${extra}`, kind);
    case "novel":
      return wrap(`<rect x="16" y="10" width="32" height="44" rx="2" fill="${c}"/><path d="M20 10 V54" stroke="${d}"/><path d="M26 22 H42 M26 28 H38" stroke="#fff"/>${extra}`, kind);
    case "diary":
      return wrap(`<rect x="16" y="10" width="32" height="44" rx="4" fill="${c}"/><rect x="42" y="28" width="10" height="8" rx="2" fill="${d}"/><path d="M20 10 V54" stroke="${d}"/>${extra}`, kind);
    case "cookbook":
      return wrap(`<rect x="14" y="10" width="36" height="44" rx="2" fill="${c}"/><circle cx="32" cy="30" r="9" fill="#fff"/><path d="M27 30 H37 M32 25 V35" stroke="${d}"/>${extra}`, kind);
    case "comic":
      return wrap(`<rect x="14" y="10" width="36" height="44" rx="1" fill="${c}"/><rect x="18" y="14" width="13" height="16" fill="#fff"/><rect x="33" y="14" width="13" height="16" fill="#F2C14E"/><rect x="18" y="33" width="28" height="17" fill="#fff"/>${extra}`, kind);
    case "atlas":
      return wrap(`<rect x="12" y="12" width="40" height="40" rx="2" fill="${c}"/><circle cx="32" cy="32" r="12" fill="#BFE0EF"/><path d="M24 28 Q30 24 32 30 Q36 36 40 32" fill="none" stroke="#2E7D4F" stroke-width="3"/>${extra}`, kind);
  }
  return wrap(`<rect x="14" y="14" width="36" height="36" rx="6" fill="${c}"/>${extra}`, kind);
}

/** A small mark for some details, so sharp eyes can spot them without opening the tag. */
function detailMark(detail: string): string {
  switch (detail) {
    case "wooden duck handle":
      return `<path d="M32 50 Q30 58 38 57 Q44 56 42 52 Q40 49 36 51" fill="#C9935A" stroke-width="1.5"/>`;
    case "red ribbon":
      return `<path d="M44 16 l6 -4 l-1 7 z M44 16 l-6 -4 l1 7 z" fill="#C0392B" stroke-width="1"/>`;
    case "pompom":
      return `<circle cx="32" cy="12" r="5" fill="#fff"/>`;
    case "feather":
      return `<path d="M44 26 Q54 12 58 14 Q54 22 46 28" fill="#E3B23C" stroke-width="1.5"/>`;
    case "bow tie":
      return `<path d="M26 34 L32 37 L26 40 Z M38 34 L32 37 L38 40 Z" fill="#C0392B" stroke-width="1"/>`;
    case "knitted scarf":
      return `<rect x="21" y="32" width="22" height="5" rx="2" fill="#E07B39" stroke-width="1"/>`;
    case "ribbon bookmark":
      return `<path d="M38 54 V61 L41 58 L44 61 V54" fill="#C0392B" stroke-width="1"/>`;
    case "sticker on the cover":
      return `<circle cx="40" cy="44" r="5" fill="#F2C14E" stroke-width="1"/>`;
    case "luggage tag":
    case "name tag":
      return `<rect x="44" y="40" width="10" height="7" rx="1.5" fill="#F4F0E6" stroke-width="1.2"/>`;
  }
  return "";
}

const SKIN = ["#8D5524", "#F1C27D", "#C68642", "#E0AC69", "#FFDBAC", "#A0522D", "#F3D2B3", "#6B4226"];
const HAIR = ["#1F1F1F", "#2B2B2B", "#3B2416", "#C9A36B", "#E8E1D5", "#7A7A7A", "#1A1A1A", "#8A4B2A"];
const TOPS = ["#B8392E", "#3B6FB6", "#C99A3B", "#2E7D4F", "#6B4FA0", "#7A5A3B", "#E07B39", "#1F8A84"];

export function personSvg(look: number, mood: "calm" | "worried" | "happy" | "cross" = "calm"): string {
  const s = SKIN[look % 8];
  const hr = HAIR[look % 8];
  const t = TOPS[look % 8];
  const mouth =
    mood === "happy" ? `<path d="M26 36 Q32 42 38 36" fill="none"/>` : mood === "cross" ? `<path d="M26 39 Q32 34 38 39" fill="none"/>` : mood === "worried" ? `<path d="M27 38 Q32 36 37 38" fill="none"/>` : `<path d="M27 37 H37"/>`;
  const glasses = look % 4 === 0 ? `<circle cx="27" cy="28" r="4.5" fill="none" stroke-width="1.6"/><circle cx="37" cy="28" r="4.5" fill="none" stroke-width="1.6"/><path d="M31.5 28 H32.5" stroke-width="1.6"/>` : "";
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" stroke="${INK}" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="32" r="31" fill="#E6EEF0" stroke="none"/><path d="M12 64 Q12 46 32 46 Q52 46 52 64 Z" fill="${t}"/><circle cx="32" cy="29" r="14" fill="${s}"/><path d="M18 26 Q18 12 32 12 Q46 12 46 26 Q40 18 32 19 Q24 18 18 26 Z" fill="${hr}"/><circle cx="27" cy="28" r="1.6" fill="${INK}" stroke="none"/><circle cx="37" cy="28" r="1.6" fill="${INK}" stroke="none"/>${glasses}${mouth}</svg>`;
}

export const SHELVES_SVG = `<svg viewBox="0 0 390 380" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true" stroke="${INK}" stroke-width="2" stroke-linejoin="round">
<rect width="390" height="380" fill="#24493D" stroke="none"/>
<g fill="#7A5A3B"><rect x="20" y="96" width="350" height="10"/><rect x="20" y="196" width="350" height="10"/><rect x="20" y="296" width="350" height="10"/></g>
<g transform="translate(40 30) scale(1)">${inner(itemSvg("walking umbrella", "#3B6FB6"))}</g>
<g transform="translate(110 40)">${inner(itemSvg("handbag", "#C0392B"))}</g>
<g transform="translate(185 40)">${inner(itemSvg("fedora", "#2B2B2B"))}</g>
<g transform="translate(260 30)">${inner(itemSvg("teddy bear", "#C9875A", "bow tie"))}</g>
<g transform="translate(40 134)">${inner(itemSvg("briefcase", "#E3B23C"))}</g>
<g transform="translate(115 134)">${inner(itemSvg("novel", "#1F8A84", "ribbon bookmark"))}</g>
<g transform="translate(185 134)">${inner(itemSvg("sun hat", "#2E7D4F"))}</g>
<g transform="translate(260 134)">${inner(itemSvg("tote bag", "#EDEAE2"))}</g>
<g transform="translate(40 234)">${inner(itemSvg("woolly hat", "#EDEAE2", "pompom"))}</g>
<g transform="translate(115 234)">${inner(itemSvg("diary", "#6B4FA0"))}</g>
<g transform="translate(190 234)">${inner(itemSvg("toy train", "#C0392B"))}</g>
<g transform="translate(265 234)">${inner(itemSvg("rucksack", "#3B6FB6"))}</g>
<rect x="30" y="318" width="132" height="34" rx="4" fill="#F4F0E6"/><text x="96" y="341" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="15" fill="${INK}" stroke="none">LOST PROPERTY</text>
<rect x="0" y="356" width="390" height="24" fill="#7A5A3B"/>
<path d="M300 356 Q306 332 330 330 Q354 332 360 356 Z" fill="#C99A3B"/><circle cx="330" cy="328" r="4" fill="#C99A3B"/>
</svg>`;

function inner(svg: string): string {
  // re-use an item drawing inside a bigger picture, at 64x64
  return svg.replace(/^<svg[^>]*>/, '<g stroke="#1F2421" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">').replace(/<\/svg>$/, "</g>");
}
