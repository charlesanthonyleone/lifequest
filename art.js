/* LifeQuest badge art: eight original emblems, each in its own rarity frame. viewBox 0 0 100 112, art centre (50,46). */
(() => {
"use strict";
const G = n => `url(#${n})`;
// ---- rarity frames ----
const ribbon = (a, b) => `<path d="M33 72 L22 109 L35 102 L42 111 L53 76Z" fill="${a}"/><path d="M67 72 L78 109 L65 102 L58 111 L47 76Z" fill="${b}"/><path d="M33 72 L22 109 L26 107 L38 76Z" fill="#000" opacity=".18"/>`;
const FRAMES = {
  common: id => `${ribbon("#7d2a2a", "#a23838")}
    <circle cx="50" cy="46" r="41" fill="${G("gBronze")}"/>
    <circle cx="50" cy="46" r="37.5" fill="none" stroke="#2a1608" stroke-width="1.2" stroke-dasharray="1.6 3.2" opacity=".6"/>
    <circle cx="50" cy="46" r="33" fill="${G("gDiscWarm")}" stroke="#3a2210" stroke-width="1.4"/>
    <path d="M18 34 A34 34 0 0 1 50 12" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`,
  rare: id => `${ribbon("#1f4f78", "#2a68a0")}
    <path d="M50 3 L87 24 V68 L50 89 L13 68 V24Z" fill="${G("gSilver")}" stroke="#46657d" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M50 10 L81 28 V64 L50 82 L19 64 V28Z" fill="${G("gDiscCool")}" stroke="#2c4a60" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M50 3 L87 24" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="50" cy="6.5" r="2.2" fill="#e9f6ff"/><circle cx="84" cy="26" r="2" fill="#bcd9ee"/><circle cx="16" cy="26" r="2" fill="#bcd9ee"/>`,
  epic: id => `<path d="M50 100 L56 94 L50 88 L44 94Z" fill="${G("gAmethyst")}" stroke="#e5d4ff" stroke-width=".8"/>
    <path d="M50 2 L90 13 V46 C90 69 73 83 50 91 C27 83 10 69 10 46 V13Z" fill="${G("gAmethystMetal")}" stroke="#3a2470" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M50 9 L83 18 V46 C83 65 69 77 50 84 C31 77 17 65 17 46 V18Z" fill="${G("gDiscEpic")}" stroke="#2a1a55" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="21" cy="19" r="4" fill="${G("gAmethyst")}" stroke="#f0e4ff" stroke-width=".9"/><circle cx="79" cy="19" r="4" fill="${G("gAmethyst")}" stroke="#f0e4ff" stroke-width=".9"/>
    <path d="M50 2 L90 13" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>`,
  legendary: id => {
    let pts = ""; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 - Math.PI / 2, r = i % 2 ? 38 : 47; pts += `${(50 + Math.cos(a) * r).toFixed(1)},${(46 + Math.sin(a) * r).toFixed(1)} `; }
    return `${ribbon("#8a2428", "#b02f34")}
    <path d="M10 62 C6 44 10 28 22 16 M12 54 l-7 -3 M10 44 l-8 -2 M12 34 l-7 -5 M18 24 l-4 -7" fill="none" stroke="#e4b868" stroke-width="2" stroke-linecap="round"/>
    <path d="M90 62 C94 44 90 28 78 16 M88 54 l7 -3 M90 44 l8 -2 M88 34 l7 -5 M82 24 l4 -7" fill="none" stroke="#e4b868" stroke-width="2" stroke-linecap="round"/>
    <polygon points="${pts}" fill="${G("gGoldM")}" stroke="#7a4a14" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="50" cy="46" r="32" fill="${G("gDiscGold")}" stroke="#8a5a1c" stroke-width="1.6"/>
    <circle cx="50" cy="46" r="28.5" fill="none" stroke="#f6d88a" stroke-width=".8" stroke-dasharray="1.4 2.6"/>
    <path d="M50 -1 L54 5 L50 9 L46 5Z" fill="#d83a52" stroke="#ffd5dc" stroke-width=".8"/>`;
  },
  mythic: id => `<g fill="${G("gPrismSoft")}" stroke="${G("gPrism")}" stroke-width="1.1" stroke-linejoin="round">
      <path d="M26 52 C14 52 4 44 1 26 C8 32 14 33 20 32 C14 37 13 43 17 46 C20 43 24 42 28 43 C23 47 22 50 25 54Z"/>
      <path d="M22 62 C12 64 3 58 0 46 C6 50 11 51 16 49 C12 54 14 58 18 59Z"/>
      <path d="M74 52 C86 52 96 44 99 26 C92 32 86 33 80 32 C86 37 87 43 83 46 C80 43 76 42 72 43 C77 47 78 50 75 54Z"/>
      <path d="M78 62 C88 64 97 58 100 46 C94 50 89 51 84 49 C88 54 86 58 82 59Z"/>
    </g>
    <circle cx="50" cy="50" r="35" fill="none" stroke="${G("gPrism")}" stroke-width="4"/>
    <circle cx="50" cy="50" r="32.5" fill="${G("gDiscMyth")}" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>
    <path d="M36 14 L39 3 L45 9 L50 -1 L55 9 L61 3 L64 14Z" fill="${G("gGoldM")}" stroke="#7a4a14" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="50" cy="8" r="1.6" fill="#ff6f8e"/><circle cx="41" cy="9" r="1.1" fill="#62c7e6"/><circle cx="59" cy="9" r="1.1" fill="#7fe0a6"/>`
};
// ---- central emblems (centre 50,46) ----
const ART = {
  "first-loaf": () => `<g>
    <path d="M40 27 c-3-4 3-6 0-11 M50 25 c-3-4 3-6 0-11 M60 27 c-3-4 3-6 0-11" stroke="#f6e4c2" stroke-opacity=".6" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M26 54 C23 41 34 32 50 32 C66 32 77 41 74 54 C74 60 70 62 64 62 H36 C30 62 26 60 26 54Z" fill="${G("gCrust")}" stroke="#4a2410" stroke-width="1.3"/>
    <path d="M30 56 C31 49 36 44 44 42" fill="none" stroke="#ffe3a8" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
    <path d="M37 37 l7 15 M48 34 l7 18 M59 37 l7 15" stroke="#f9deaa" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M37 37 l7 15 M48 34 l7 18 M59 37 l7 15" stroke="#a8641e" stroke-width=".9" stroke-linecap="round" fill="none" transform="translate(1.4 1)"/>
    <circle cx="33" cy="52" r=".9" fill="#f9deaa"/><circle cx="68" cy="56" r=".9" fill="#f9deaa"/><circle cx="52" cy="58" r=".8" fill="#f9deaa"/></g>`,
  "hundred": () => `<g>
    <path d="M18 70 L82 70" stroke="#2c4a60" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
    <path d="M40 70 L30 76 M60 70 L70 76 M50 70 V76" stroke="#e9f6ff" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>
    <rect x="47.5" y="22" width="5" height="48" rx="1.4" fill="${G("gStone")}" stroke="#2a3a48" stroke-width="1"/>
    <path d="M24 28 H66 L76 38.5 L66 49 H24 Q21 49 21 46 V31 Q21 28 24 28Z" fill="${G("gBronze")}" stroke="#4a2a12" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M25 31 H64" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>
    <text x="43" y="43" text-anchor="middle" font-family="Geist Mono,monospace" font-weight="700" font-size="15" fill="#2a1608" letter-spacing="-.6">100</text>
    <path d="M26 54 H58 L52 59 H26Z" fill="#e9f6ff" opacity=".85"/>
    <text x="40" y="58" text-anchor="middle" font-family="Geist Mono,monospace" font-weight="700" font-size="5.6" fill="#1f3a52" letter-spacing=".8">MILES</text></g>`,
  "long-shelf": () => `<g>
    <rect x="29" y="38" width="9" height="26" rx="1" fill="#7d3a50"/><rect x="29" y="38" width="9" height="26" rx="1" fill="url(#gSpine)"/>
    <rect x="39" y="30" width="9" height="34" rx="1" fill="#2c5878"/><rect x="39" y="30" width="9" height="34" rx="1" fill="url(#gSpine)"/>
    <rect x="49" y="35" width="9" height="29" rx="1" fill="#6e5a24"/><rect x="49" y="35" width="9" height="29" rx="1" fill="url(#gSpine)"/>
    <rect x="59" y="32" width="9" height="32" rx="1" fill="#2c6a52"/><rect x="59" y="32" width="9" height="32" rx="1" fill="url(#gSpine)"/>
    <g transform="rotate(14 74 64)"><rect x="70" y="34" width="8" height="30" rx="1" fill="#4a3a7e"/><rect x="70" y="34" width="8" height="30" rx="1" fill="url(#gSpine)"/></g>
    <path d="M29 43 h9 M29 59 h9 M39 36 h9 M39 59 h9 M49 40 h9 M49 59 h9 M59 37 h9 M59 59 h9" stroke="#f1d58e" stroke-width="1.2" opacity=".85"/>
    <path d="M24 64.5 H80" stroke="${G("gSilver")}" stroke-width="3" stroke-linecap="round"/></g>`,
  "polyglot": () => `<g>
    <path d="M36 33 L24 45 L36 57" fill="none" stroke="#f3e8ff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M64 33 L76 45 L64 57" fill="none" stroke="#f3e8ff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M55 29 L45 61" stroke="${G("gGoldM")}" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="32" cy="68" r="3.4" fill="#ff7a6b"/><circle cx="41" cy="68" r="3.4" fill="#f6c35e"/><circle cx="50" cy="68" r="3.4" fill="#7fe0a6"/><circle cx="59" cy="68" r="3.4" fill="#62c7e6"/><circle cx="68" cy="68" r="3.4" fill="#b48cff"/>
    <g fill="#fff" opacity=".55"><circle cx="31" cy="67" r=".9"/><circle cx="40" cy="67" r=".9"/><circle cx="49" cy="67" r=".9"/><circle cx="58" cy="67" r=".9"/><circle cx="67" cy="67" r=".9"/></g></g>`,
  "ascent": () => `<g>
    <path d="M22 66 L43 30 L51 42 L58 34 L78 66Z" fill="${G("gRock")}" stroke="#1e1840" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M43 30 L35 44 L41 41 L45 46 L49 40 L51 42Z" fill="#f4f1ff"/>
    <path d="M58 34 L53 43 L58 41 L62 45 L65 41Z" fill="#e6e0ff" opacity=".9"/>
    <path d="M43 30 V18" stroke="#e9dcc0" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M43 18 L55 22 L43 27Z" fill="#ff6f8e" stroke="#ffd0da" stroke-width=".6"/>
    <path d="M27 66 C31 58 36 54 40 46" fill="none" stroke="#f0cf86" stroke-width="1.3" stroke-dasharray="2.2 2.4" stroke-linecap="round"/>
    <path d="M22 66 H78" stroke="#c9b6f0" stroke-width="1.4" stroke-linecap="round" opacity=".7"/></g>`,
  "deep-roots": () => `<g transform="translate(50 46) scale(.86) translate(-50 -44)">
    <circle cx="40" cy="27" r="9.5" fill="${G("gLeaf")}"/><circle cx="60" cy="27" r="9.5" fill="${G("gLeaf")}"/><circle cx="50" cy="20" r="11" fill="${G("gLeaf")}"/><circle cx="50" cy="31" r="9" fill="${G("gLeaf")}"/>
    <circle cx="46" cy="17" r="2.2" fill="#d6f7c0" opacity=".7"/>
    <path d="M47 36 H53 V50 H47Z" fill="#6a4524"/><path d="M47 36 H49.6 V50 H47Z" fill="#9a6a38"/>
    <path d="M50 50 C46 56 40 58 33 66 M50 50 C50 58 50 64 50 74 M50 50 C54 56 60 58 67 66 M42 57 C38 61 37 66 32 70 M58 57 C62 61 63 66 68 70 M33 66 C30 68 28 72 24 73 M67 66 C70 68 72 72 76 73" fill="none" stroke="${G("gGoldM")}" stroke-width="2.3" stroke-linecap="round"/>
    <g fill="#ffe7a8"><circle cx="50" cy="74" r="1.6"/><circle cx="33" cy="66" r="1.4"/><circle cx="67" cy="66" r="1.4"/><circle cx="24" cy="73" r="1.3"/><circle cx="76" cy="73" r="1.3"/></g></g>`,
  "full-score": () => `<g>
    <path d="M32 34 L58 29 V22 M32 34 V50" stroke="#ffe7a8" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M32 34 L58 29" stroke="#ffe7a8" stroke-width="3" stroke-linecap="round"/><path d="M58 29 V44" stroke="#ffe7a8" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="28.8" cy="50.5" rx="4.4" ry="3.2" transform="rotate(-18 28.8 50.5)" fill="${G("gGoldM")}"/><ellipse cx="54.8" cy="44.5" rx="4.4" ry="3.2" transform="rotate(-18 54.8 44.5)" fill="${G("gGoldM")}"/>
    <rect x="27" y="54" width="46" height="19" rx="2" fill="#fbf3e2" stroke="#6a4a14" stroke-width="1.2"/>
    <path d="M36.2 54 V73 M45.4 54 V73 M54.6 54 V73 M63.8 54 V73" stroke="#b79a62" stroke-width=".9"/>
    <rect x="33.4" y="54" width="5.4" height="11.5" rx=".8" fill="#1d1710"/><rect x="42.6" y="54" width="5.4" height="11.5" rx=".8" fill="#1d1710"/><rect x="60.9" y="54" width="5.4" height="11.5" rx=".8" fill="#1d1710"/>
    <path d="M27 54 H73" stroke="#d4a050" stroke-width="2.2" stroke-linecap="round"/></g>`,
  "ten-thousand": () => `<g>
    <path d="M35 31 H65 C65 43 55 46 52.5 50 C55 54 65 57 65 69 H35 C35 57 45 54 47.5 50 C45 46 35 43 35 31Z" fill="#ffffff" fill-opacity=".1" stroke="#fff3d6" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M38.5 33.5 H61.5 C60.5 41 54 44 50 48 C46 44 39.5 41 38.5 33.5Z" fill="${G("gSand")}" opacity=".35"/>
    <path d="M50 50 V61" stroke="#ffd990" stroke-width="1.3"/>
    <path d="M39 67 C41 60 46 58 50 58 C54 58 59 60 61 67Z" fill="${G("gSand")}"/>
    <rect x="31" y="27.5" width="38" height="4.5" rx="2" fill="${G("gGoldM")}" stroke="#7a4a14" stroke-width=".8"/><rect x="31" y="68" width="38" height="4.5" rx="2" fill="${G("gGoldM")}" stroke="#7a4a14" stroke-width=".8"/>
    <path d="M36 32 V68 M64 32 V68" stroke="#e8c47a" stroke-width="1.2" opacity=".7"/>
    <g fill="#fff" opacity=".9"><circle cx="50" cy="55" r=".9"/><circle cx="49.2" cy="58" r=".7"/></g></g>`
};
const RARITY = { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary", mythic: "Mythic" };
window.LQArt = {
  RARITY,
  badge(id, rarity) {
    const art = rarity === "mythic" ? `<g transform="translate(50 52) scale(1.14) translate(-50 -46)">${ART[id]()}</g>` : ART[id]();
    return `<svg class="emblem emblem--${rarity}" viewBox="-4 -4 108 120" aria-hidden="true">${FRAMES[rarity](id)}${art}</svg>`;
  }
};
})();
