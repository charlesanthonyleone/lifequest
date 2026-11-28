(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => Math.round(n).toLocaleString("en-US");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ico = (id, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MASTER = 10000;
// RuneScape-style front-loaded curve: level 99 = 10,000 h
const lvlf = h => Math.min(99, 1 + 98 * Math.sqrt(Math.max(0, h) / MASTER));
const lvl = h => Math.floor(lvlf(h));
const rank = h => h >= 10000 ? "Master" : h >= 5000 ? "Expert" : h >= 1000 ? "Journeyman" : "Novice";

/* mobile folds */
document.addEventListener("click", e => {
  const pt = e.target.closest(".phase__tog,.phase h3");
  if (pt) { const li = pt.closest(".phase"), o = !li.classList.contains("is-open"); li.classList.toggle("is-open", o); li.querySelector(".phase__tog").setAttribute("aria-expanded", o); }
  const dt = e.target.closest(".device__tog");
  if (dt) { const d = dt.closest(".device"), o = !d.classList.contains("is-open"); d.classList.toggle("is-open", o); dt.setAttribute("aria-expanded", o); }
  const it = e.target.closest(".int__tog");
  if (it) { const box = it.closest(".integrations"), o = !box.classList.contains("is-open"); box.classList.toggle("is-open", o); it.setAttribute("aria-expanded", o); }
});

/* ---------------- demo data ---------------- */
const N = (n, h, o = {}) => ({ n, h, ...o });
const ROOTS = [
  { id: "cooking", n: "Cooking", ic: "i-cooking", c: "#f0a35e", h: 4200, src: ["Smart thermometer", "Recipe timer", "Photo check", "Glasses camera (next)"], next: "Fermentation",
    kids: [
      N("Baking", 900, { ic: "i-baking", next: "Cakes", kids: [
        N("Cookies", 300, { ic: "i-cookie", next: "Sandwich Cookies", kids: [
          N("Cookie Specialist", 260, { ic: "i-cookie", next: "Macarons", col: [["Brown-butter chocolate chip", 1], ["Scottish shortbread", 1], ["Molasses crinkles", 1], ["Alfajores", 0]], kids: [
            N("Brown Butter", 48, { ic: "i-flame", next: "Miso Caramel", col: [["Nutty, not burnt: 6 batches", 1], ["Brown-butter blondies", 0]] })
          ] })
        ] }),
        N("Bread", 420, { ic: "i-baking", next: "Enriched Doughs", kids: [
          N("Sourdough", 380, { ic: "i-baking", next: "Rye Starters", col: [["Country loaf", 1], ["Seeded batard", 1], ["Focaccia", 0]] })
        ] }),
        N("Pastry", 150, { ic: "i-baking", next: "Choux", kids: [N("Laminated Dough", 60, { ic: "i-baking" })] })
      ] }),
      N("Seafood", 220, { ic: "i-fish", next: "Whole Fish", kids: [
        N("Shellfish", 90, { ic: "i-fish" }),
        N("Sushi", 130, { ic: "i-fish", next: "Maki", kids: [N("Nigiri", 55, { ic: "i-fish" })] })
      ] }),
      N("Fire & Smoke", 310, { ic: "i-flame", next: "Open-Fire Cooking", kids: [N("Low & Slow", 240, { ic: "i-flame", col: [["12-hour brisket, probe-verified", 1], ["Pork shoulder", 1]] })] })
    ] },
  { id: "running", n: "Running", ic: "i-running", c: "#62c7e6", h: 900, src: ["Watch GPS", "Heart rate", "Cadence & power", "Strava (private)"], next: "Orienteering",
    kids: [
      N("Trail", 420, { ic: "i-mountain", next: "Fastest Known Times", kids: [
        N("Mountain", 310, { ic: "i-mountain", next: "Ultras", col: [["Ridge Loop", 1], ["Cedar Falls Climb", 1], ["North Spire", 0]], kids: [N("Skyrunning", 40, { ic: "i-mountain" })] }),
        N("Night Trails", 35, { ic: "i-mountain" })
      ] }),
      N("Road", 520, { ic: "i-road", next: "Ultramarathon", kids: [N("Half Marathon", 80, { ic: "i-road" }), N("Marathon", 190, { ic: "i-road", col: [["First 26.2", 1], ["Sub-4:00", 0]] })] }),
      N("Track", 90, { ic: "i-bolt", kids: [N("Sprints", 45, { ic: "i-bolt" })] })
    ] },
  { id: "reading", n: "Reading", ic: "i-reading", c: "#b7a1f0", h: 600, src: ["E-reader sessions", "Page scans (OCR)", "Library log"], next: "Graphic Novels",
    kids: [
      N("Fiction", 300, { ic: "i-reading", next: "Science Fiction", kids: [
        N("Fantasy", 260, { ic: "i-quill", next: "Mythology", kids: [
          N("Epic Fantasy", 340, { ic: "i-quill", next: "Grimdark", kids: [
            N("Long Series", 210, { ic: "i-scroll", col: [["Series A: volumes 1–9", 1], ["Volume 10", 0], ["Volume 11", 0]] })
          ] })
        ] }),
        N("Classics", 180, { ic: "i-scroll", col: [["Moby-Dick", 1], ["Middlemarch", 1], ["War and Peace", 0]] })
      ] }),
      N("Nonfiction", 220, { ic: "i-scroll", next: "Philosophy", kids: [
        N("History", 190, { ic: "i-scroll", next: "Byzantium", kids: [N("Ancient Rome", 85, { ic: "i-scroll" })] }),
        N("Science", 140, { ic: "i-scroll" })
      ] }),
      N("Poetry", 60, { ic: "i-quill" })
    ] },
  { id: "coding", n: "Coding", ic: "i-coding", c: "#7fd8a0", h: 700, src: ["GitHub commits", "Editor time", "Code review", "Tests passing"], next: "Go",
    kids: [
      N("JavaScript", 300, { ic: "i-coding", next: "Node.js", kids: [
        N("TypeScript", 420, { ic: "i-coding", next: "Type-level Programming", kids: [
          N("React", 380, { ic: "i-coding", next: "React Native", kids: [N("Animation", 40, { ic: "i-coding" })] })
        ] })
      ] }),
      N("Python", 260, { ic: "i-terminal", next: "Machine Learning", kids: [N("Data Analysis", 180, { ic: "i-terminal" }), N("Automation", 90, { ic: "i-terminal" })] }),
      N("Rust", 120, { ic: "i-terminal", kids: [N("Embedded", 35, { ic: "i-terminal" })] }),
      N("SQL", 150, { ic: "i-terminal" })
    ] },
  { id: "music", n: "Music", ic: "i-music", c: "#ec8bb5", h: 300, src: ["Listening history", "MIDI keyboard", "Mic pitch detection"], next: "Composition",
    kids: [
      N("Listening", 900, { ic: "i-headphones", next: "Film Scores", kids: [N("Jazz", 210, { ic: "i-headphones", kids: [N("Bebop", 60, { ic: "i-headphones" })] }), N("Classical", 150, { ic: "i-headphones" })] }),
      N("Playlist Curation", 120, { ic: "i-list", next: "DJ Sets", kids: [N("Running Mixes", 40, { ic: "i-list" }), N("Mood Sets", 35, { ic: "i-list" })] }),
      N("Performance", 80, { ic: "i-keys", next: "Voice", kids: [
        N("Piano", 260, { ic: "i-keys", next: "Sight-reading", kids: [N("Nocturnes", 40, { ic: "i-keys", col: [["Nocturne Op. 9 No. 2: 96% note accuracy", 1], ["Op. 27 No. 2", 0]] })] }),
        N("Guitar", 140, { ic: "i-music", kids: [N("Fingerstyle", 45, { ic: "i-music" })] })
      ] })
    ] },
  { id: "languages", n: "Languages", ic: "i-language", c: "#f2d36b", h: 40, src: ["Speech pronunciation scores", "Conversation minutes", "Course screenshots"], next: "Portuguese",
    kids: [
      N("Spanish", 320, { ic: "i-language", kids: [N("Conversation", 140, { ic: "i-language", kids: [N("Rioplatense", 25, { ic: "i-language" })] }), N("Reading", 60, { ic: "i-reading" })] }),
      N("Japanese", 110, { ic: "i-language", next: "Kanji N4", kids: [N("Kana", 30, { ic: "i-language" }), N("Pronunciation", 25, { ic: "i-language" })] })
    ] },
  { id: "climbing", n: "Climbing", ic: "i-climb", c: "#e5876b", h: 60, src: ["Watch climbing workouts", "Heart rate", "Gym check-ins"], next: "Ice",
    kids: [
      N("Bouldering", 240, { ic: "i-climb", kids: [N("V4–V6 Projects", 70, { ic: "i-climb" })] }),
      N("Indoor Lead", 90, { ic: "i-climb" }),
      N("Outdoor Rock", 55, { ic: "i-mountain", kids: [N("Multi-pitch", 15, { ic: "i-mountain" })] })
    ] },
  { id: "swimming", n: "Swimming", ic: "i-swim", c: "#5fb4f0", h: 40, src: ["Auto stroke detection", "SWOLF", "Laps & pace"], next: "Butterfly",
    kids: [N("Freestyle", 190, { ic: "i-swim", kids: [N("Open Water", 60, { ic: "i-swim" })] }), N("Backstroke", 35, { ic: "i-swim" }), N("Breaststroke", 25, { ic: "i-swim" })] },
  { id: "mind", n: "Mindfulness", ic: "i-mind", c: "#66d9c6", h: 60, src: ["HRV", "Mindful minutes", "Sleep stages"], next: "Yoga Nidra",
    kids: [N("Meditation", 210, { ic: "i-mind", kids: [N("Breathwork", 80, { ic: "i-mind", kids: [N("Coherent Breathing", 25, { ic: "i-mind" })] })] }), N("Sleep Craft", 120, { ic: "i-mind", kids: [N("Consistency", 40, { ic: "i-mind" })] })] },
  { id: "garden", n: "Gardening", ic: "i-leaf", c: "#9ad26a", h: 80, src: ["Plant ID photos", "Season log", "Guild confirmations"], next: "Mushrooms",
    kids: [N("Vegetables", 150, { ic: "i-leaf", kids: [N("Tomatoes", 60, { ic: "i-leaf", kids: [N("Heirloom Varieties", 20, { ic: "i-leaf" })] })] }), N("Native Plants", 70, { ic: "i-leaf" }), N("Foraging & ID", 40, { ic: "i-leaf" })] },
  { id: "art", n: "Art", ic: "i-brush", c: "#f08fd0", h: 70, src: ["Process photos", "Time-lapse", "AI practice review"], next: "Oil Painting",
    kids: [N("Drawing", 230, { ic: "i-brush", kids: [N("Figure", 90, { ic: "i-brush", kids: [N("Gesture", 35, { ic: "i-brush" })] })] }), N("Watercolour", 110, { ic: "i-brush" }), N("Photography", 160, { ic: "u-camera", kids: [N("Street", 60, { ic: "u-camera" })] })] },
  { id: "community", n: "Community", ic: "i-guild", c: "#e8b86c", h: 30, src: ["Organizer confirmation", "Guild quests", "Event check-ins"], next: "Coaching",
    kids: [N("Volunteering", 160, { ic: "i-guild", kids: [N("Food Bank", 70, { ic: "i-guild" })] }), N("Mentoring", 90, { ic: "i-guild" }), N("Events Hosted", 40, { ic: "i-guild" })] },
  { id: "driving", n: "Driving", ic: "i-car", c: "#a9b4c8", h: 40, src: ["Phone motion sensors", "Trip detection"], next: "Track Days",
    kids: [N("Smooth & Safe", 180, { ic: "i-car", kids: [N("Night Driving", 25, { ic: "i-car" })] }), N("Manual", 30, { ic: "i-car" }), N("Long Haul", 60, { ic: "i-car" })] }
  ,
  { id: "wow", n: "WoW Forever", ic: "i-bolt", c: "#c9a35a", h: 220, src: ["WoW Forever add-on (planned)", "Session time"], next: "Mythic Keys",
    kids: [
      N("WoW Running", 55, { ic: "i-running" }),
      N("WoW Fishing", 80, { ic: "i-fish", feeds: ["Fishing (life skill)"], kids: [N("Coastal Fish", 25, { ic: "i-fish", feeds: ["Fishing (life skill)"] })] }),
      N("WoW Cooking", 45, { ic: "i-cooking", feeds: ["Cooking", "Video Games"] }),
      N("Raids", 120, { ic: "i-bolt" }),
      N("Quests", 90, { ic: "i-scroll" })
    ] }
];
// compute totals + depth + parents
const NEXT = {"Track": "Hurdles", "Rust": "WebAssembly", "Jazz": "Hard Bop", "Guitar": "Slide Guitar", "Spanish": "Business Spanish", "Conversation": "Debate", "Bouldering": "Competition Problems", "Outdoor Rock": "Trad", "Freestyle": "Flip Turns", "Meditation": "Silent Retreats", "Breathwork": "Box Breathing", "Sleep Craft": "Chronotype Tuning", "Vegetables": "Peppers", "Tomatoes": "Seed Saving", "Drawing": "Ink", "Figure": "Anatomy Studies", "Photography": "Portrait", "Volunteering": "Disaster Relief", "Smooth & Safe": "Winter Driving"};
const total = (node, depth = 0, parent = null) => {
  if (node.kids && node.kids.length && !node.next) node.next = NEXT[node.n];
  node.depth = depth; node.parent = parent;
  node.ic = node.ic || parent?.ic;
  node.tot = node.h + (node.kids || []).reduce((s, k) => s + total(k, depth + 1, node), 0);
  return node.tot;
};
ROOTS.forEach(r => total(r));
const byId = Object.fromEntries(ROOTS.map(r => [r.id, r]));
let uid = 0; const nodes = {};
const register = n => { n.uid = "n" + (uid++); nodes[n.uid] = n; (n.kids || []).forEach(register); };
ROOTS.forEach(register);
const rootOf = n => { while (n.parent) n = n.parent; return n; };
const allHours = ROOTS.reduce((s, r) => s + r.tot, 0);

/* ---------------- animation gate: CSS loops only run while on screen ---------------- */
const liveIO = ("IntersectionObserver" in window) ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("lq-live", e.isIntersecting)), { rootMargin: "80px 0px" }) : null;
const gate = el => { if (!liveIO || el.classList.contains("lq-gate")) return; el.classList.add("lq-gate"); liveIO.observe(el); };
if (liveIO) { document.documentElement.classList.add("lq-g"); $$("main > section").forEach(gate); }
window.LQGate = gate;

/* below-fold sections use content-visibility:auto, so a long jump can land before their real
   heights are known; settle onto the target once they have rendered */
const settleOn = el => {
  let n = 0;
  const fix = () => {
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const off = el.getBoundingClientRect().top - pad;
    if (Math.abs(off) > 4) scrollBy({ top: off, behavior: n > 1 ? "auto" : "smooth" });
    if (++n < 4) setTimeout(fix, n === 1 ? 650 : 350);
  };
  setTimeout(fix, 450);
};
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const el = document.getElementById(a.getAttribute("href").slice(1)); if (el) settleOn(el);
});
if (location.hash.length > 1) { const el = document.getElementById(location.hash.slice(1)); if (el) addEventListener("load", () => { el.scrollIntoView(); settleOn(el); }, { once: true }); }

/* ---------------- nav ---------------- */
const nav = $(".nav"), menuBtn = $("#menuBtn"), links = $("#navlinks");
addEventListener("scroll", () => nav.classList.toggle("is-scrolled", scrollY > 8), { passive: true });
menuBtn.addEventListener("click", () => {
  const open = links.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.innerHTML = ico(open ? "u-x" : "u-menu");
});
$$("#navlinks a").forEach(a => a.addEventListener("click", () => { links.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", false); menuBtn.innerHTML = ico("u-menu"); }));

const initSheet = () => {
/* ---------------- hero sheet ---------------- */
const sheet = $("#sheetSkills");
if (!sheet) return;
const heroIds = ["cooking", "coding", "running", "reading", "music", "languages"];
const hero = heroIds.map(id => ({ r: byId[id], h: byId[id].tot }));
sheet.innerHTML = hero.map((s, i) => `
  <li class="srow" data-i="${i}">
    <span class="crest" style="--c:${s.r.c}">${ico(s.r.ic)}</span>
    <div><div class="srow__name">${s.r.n}<small data-h>${fmt(s.h)} h</small></div>
      <div class="bar" style="--c:${s.r.c}"><span class="bar__fill" data-w></span></div></div>
    <div class="srow__lvl"><span>Lv</span> <b data-l>${lvl(s.h)}</b></div>
  </li>`).join("");
const paintSheet = () => {
  $$(".srow", sheet).forEach((row, i) => {
    const h = hero[i].h;
    $("[data-w]", row).style.width = (h / MASTER * 100).toFixed(2) + "%";
    $("[data-h]", row).textContent = fmt(h) + " h";
    $("[data-l]", row).textContent = lvl(h);
  });
  const tl = hero.reduce((s, x) => s + lvl(x.h), 0);
  $("#totalLevel").textContent = "Total level " + tl;
  $("#totalHours").textContent = fmt(hero.reduce((s, x) => s + x.h, 0)) + " h";
};
paintSheet();
requestAnimationFrame(() => setTimeout(paintSheet, 250));

const FEED = [
  ["running", 64, "Running › Trail › Mountain", "6.1 mi · GPS route, heart rate and cadence agree"],
  ["cooking", 95, "Cooking › Baking › Sourdough", "Country loaf · probe hit 208°F, photo matched"],
  ["coding", 120, "Coding › TypeScript › React", "3 commits, 2 h 10 m editor time, tests green"],
  ["reading", 52, "Reading › Fiction › Epic Fantasy", "48 pages · e-reader session"],
  ["music", 38, "Music › Performance › Piano", "MIDI · 1,204 notes, 94% on tempo"],
  ["languages", 25, "Languages › Spanish › Conversation", "Pronunciation accuracy 87 · fluency 81"]
];
let fi = 0; const feedEl = $("#feedItem");
const showFeed = () => {
  const [id, mins, path, src] = FEED[fi % FEED.length]; fi++;
  feedEl.classList.add("is-out");
  setTimeout(() => {
    feedEl.innerHTML = `<span class="feed__xp">+${mins} min</span> → ${esc(path)}<span class="feed__src">${esc(src)}</span>`;
    feedEl.classList.remove("is-out");
    const idx = heroIds.indexOf(id);
    if (idx > -1) {
      hero[idx].h += mins / 60;
      const row = sheet.children[idx];
      row.classList.add("is-hit"); setTimeout(() => row.classList.remove("is-hit"), 1400);
      paintSheet();
    }
  }, reduce ? 0 : 320);
};
showFeed();
if (!reduce) setInterval(showFeed, 3600);


};
// hand the main thread back between init slices so no single task runs long
const yieldNow = () => (window.scheduler && scheduler.yield) ? scheduler.yield()
  : new Promise(r => ("requestIdleCallback" in window) ? requestIdleCallback(() => r(), { timeout: 120 }) : setTimeout(r, 0));
const afterPaint = fn => {
  const go = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 800 });
    else setTimeout(fn, 1);
  };
  requestAnimationFrame(() => requestAnimationFrame(go));
};

const hydrateSvg = () => {
  const load = el => {
    const url = el.getAttribute("data-defer-svg");
    if (!url || el.dataset.loaded) return;
    el.dataset.loaded = "1";
    fetch(url).then(r => r.text()).then(t => {
      const host = document.createElement("div");
      host.innerHTML = t.trim();
      const node = host.firstElementChild;
      if (node) el.replaceWith(node);
    });
  };
  document.querySelectorAll("[data-defer-svg]").forEach(el => {
    const io = new IntersectionObserver(ents => {
      if (ents.some(e => e.isIntersecting)) { io.disconnect(); load(el); }
    }, { rootMargin: "600px" });
    io.observe(el);
  });
  setTimeout(() => document.querySelectorAll("[data-defer-svg]").forEach(load), 1800);
  if (!document.getElementById("lq-late-icons")) {
    fetch("assets/defer/icons.svg").then(r => r.text()).then(t => {
      const host = document.createElement("div");
      host.innerHTML = t.trim();
      const svg = host.firstElementChild;
      if (!svg) return;
      svg.id = "lq-late-icons";
      document.body.appendChild(svg);
    });
  }
};

const iconsReady = () => document.getElementById("lq-late-icons")
  ? Promise.resolve()
  : new Promise(res => {
      const t = setInterval(() => { if (document.getElementById("lq-late-icons")) { clearInterval(t); res(); } }, 20);
      setTimeout(() => { clearInterval(t); res(); }, 2000);
    });

const withArt = fn => {
  const go = () => {
    if (window.LQArt) { fn(); return; }
    const s = document.createElement("script");
    s.src = "art.js";
    s.onload = fn;
    document.head.appendChild(s);
  };
  iconsReady().then(go);
};

afterPaint(async () => {
  hydrateSvg();
  await yieldNow();
  initSheet();
  await yieldNow();
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

/* ---------------- embers ---------------- */
const cv = $("#embers");
if (cv && !reduce) {
  const ctx = cv.getContext("2d"); let W, H, P = [], vis = true;
  const size = () => { const d = Math.min(devicePixelRatio || 1, matchMedia("(max-width:640px)").matches ? 1.25 : 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const spawn = () => ({ x: Math.random() * W, y: H + Math.random() * H * .4, r: Math.random() * 1.6 + .4, v: Math.random() * .35 + .12, s: Math.random() * 6.28, a: Math.random() * .5 + .2 });
  size(); P = Array.from({ length: Math.round(Math.min(matchMedia("(max-width:640px)").matches ? 40 : 90, W / 16)) }, () => { const p = spawn(); p.y = Math.random() * H; return p; });
  addEventListener("resize", size);
  // a pre-blurred ember sprite replaces per-particle shadowBlur
  const spr = document.createElement("canvas"); spr.width = spr.height = 32;
  { const x = spr.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,226,170,1)"); g.addColorStop(.18, "rgba(248,206,140,.95)"); g.addColorStop(.45, "rgba(240,160,90,.35)"); g.addColorStop(1, "rgba(240,160,90,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
  let raf = 0;
  const tick = t => {
    raf = 0;
    if (!vis || document.hidden) return; // fully stopped until the hero is back on screen
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= p.v; p.x += Math.sin(t / 1600 + p.s) * .18;
      if (p.y < -10) Object.assign(p, spawn());
      const fade = Math.min(1, p.y / (H * .35)), R = p.r * 7;
      ctx.globalAlpha = Math.max(0, p.a * fade); ctx.drawImage(spr, p.x - R, p.y - R, R * 2, R * 2);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  };
  const run = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(tick); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; run(); }).observe(cv);
  document.addEventListener("visibilitychange", run);
  run();
}

await yieldNow();
/* ---------------- skill tree ---------------- */
const tabs = $("#rootTabs"), treeEl = $("#tree"), card = $("#nodeCard"), crumbs = $("#crumbs");
if (tabs && treeEl && card && crumbs) {
let current = ROOTS[0], selected = null;
tabs.innerHTML = ROOTS.map(r => `<button class="root-tab" role="tab" id="tab-${r.id}" aria-controls="tree" aria-selected="false" data-id="${r.id}" style="--c:${r.c}"><span class="crest" style="--c:${r.c}">${ico(r.ic)}</span><span>${r.n}<br><small>${fmt(r.tot)} h</small></span></button>`).join("");
/* r9: a real branching talent tree, drawn as a node-and-edge graph */
const TSVG = "http://www.w3.org/2000/svg";
const open = new Set();
let fresh = new Set();
const phoneTree = () => { const v = treeEl.clientWidth < 540; treeEl.classList.toggle("is-v", v); return v; };
const hidden = new Set();
const visKids = n => (open.has(n.uid) && n.kids) ? n.kids.filter(k => !hidden.has(k.uid)) : [];
const paintHiddenBar = () => {
  const bar = $("#hiddenBar"); if (!bar) return;
  if (!hidden.size) { bar.hidden = true; bar.innerHTML = ""; return; }
  bar.hidden = false;
  bar.innerHTML = `<span>Hidden subtrees:</span>` + [...hidden].map(uid => {
    const n = nodes[uid]; if (!n) return "";
    return `<button type="button" data-unhide="${uid}">Show ${n.n}</button>`;
  }).join("");
};
const layoutTree = r => {
  const out = [], ph = phoneTree();
  if (ph) {
    let row = 0;
    const walk = n => { out.push({ n, x: 30 + n.depth * 34, y: 34 + row * 70 }); row++; visKids(n).forEach(walk); };
    walk(r);
    if (selected && selected.next && rootOf(selected) === r) { const s = out.find(o => o.n === selected); if (s) { const idx = out.indexOf(s) + 1 + countVis(selected) - 1; out.splice(idx, 0, null); } }
    // ghost slot after the selected subtree
    let y = 34; out.forEach(o => { if (o) { o.y = y; } y += 70; });
    const gi = out.indexOf(null);
    if (gi > -1) out[gi] = { ghost: selected, x: 30 + (selected.depth + 1) * 34, y: 34 + gi * 70 };
    return { list: out, W: 0, H: 34 + out.length * 70 - 16, ph };
  }
  const COL = 116, ROW = 118; let leaf = 0;
  const place = n => {
    const ks = visKids(n), withGhost = selected === n && n.next;
    const o = { n, y: 56 + n.depth * ROW }; out.push(o);
    if (!ks.length && !withGhost) { o.x = 70 + leaf++ * COL; return o; }
    const xs = ks.map(k => place(k).x);
    if (withGhost) { const g = { ghost: n, x: 70 + leaf++ * COL, y: 56 + (n.depth + 1) * ROW }; out.push(g); xs.push(g.x); }
    o.x = (Math.min(...xs) + Math.max(...xs)) / 2; return o;
  };
  place(r);
  const maxD = Math.max(...out.map(o => o.y));
  return { list: out, W: 70 + Math.max(0, leaf - 1) * COL + 70, H: maxD + 118, ph };
};
const countVis = n => 1 + visKids(n).reduce((s, k) => s + countVis(k), 0);
const onPath = n => { for (let p = selected; p; p = p.parent) if (p === n) return true; return false; };
const nodeBtn = (o, root) => {
  const n = o.n, has = n.kids && n.kids.length, L = lvlf(n.tot), isRoot = !n.depth;
  const lab = `, ${isRoot ? "root skill" : "tier " + (n.depth + 1)}, level ${Math.floor(L)}${has ? `, ${n.kids.length} ${n.kids.length === 1 ? "branch" : "branches"}` : ""}`;
  const par = n.parent && fresh.has(n.uid) ? layoutCache.get(n.parent.uid) : null;
  const fly = par ? `--fx:${(par.x - o.x).toFixed(0)}px;--fy:${(par.y - o.y).toFixed(0)}px;--d:${(n.depth * 40) % 200}ms;` : "";
  return `<button type="button" class="tn${isRoot ? " tn--root" : ""}${selected === n ? " is-sel" : ""}${onPath(n) ? " is-path" : ""}${fresh.has(n.uid) ? " is-new" : ""}" data-uid="${n.uid}"
    style="left:${o.x}px;top:${o.y}px;--p:${((L % 1) * 100).toFixed(0)};${fly}" aria-pressed="${selected === n}"${has ? ` aria-expanded="${open.has(n.uid)}"` : ""}>
    <span class="tn__sock" aria-hidden="true"><span class="tn__ring"></span>${ico(n.ic)}<span class="tn__lv">${Math.floor(L)}</span>${has ? `<span class="tn__pip">${open.has(n.uid) ? "−" : "+"}</span>` : ""}</span>
    <span class="tn__txt"><span class="tn__name">${esc(n.n)}</span><span class="tn__h">${fmt(n.tot)} h</span><span class="lq-sr">${esc(lab)}</span></span></button>`;
};
const layoutCache = new Map();
const edgePath = (a, b, ph) => ph
  ? `M${a.x} ${a.y + 18}V${b.y - 14}Q${a.x} ${b.y} ${a.x + 14} ${b.y}H${b.x - 18}`
  : `M${a.x} ${a.y + 26}C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y - 26}`;
const drawTree = () => {
  const r = current, L = layoutTree(r), pos = new Map();
  L.list.forEach(o => { if (o && o.n) pos.set(o.n.uid, o); });
  const edges = [];
  L.list.forEach(o => {
    if (!o) return;
    const child = o.n || null, par = child ? child.parent : o.ghost;
    if (!par || !pos.get(par.uid)) return;
    const a = pos.get(par.uid), d = edgePath(a, o, L.ph);
    if (o.ghost) { edges.push(`<path class="te te--ghost" d="${d}" pathLength="1"/>`); return; }
    const lit = onPath(child), nw = fresh.has(child.uid);
    edges.push(`<path class="te${lit ? " is-lit" : ""}${nw ? " is-new" : ""}" d="${d}" pathLength="1"/>${lit ? `<path class="te-flow" d="${d}"/>` : ""}`);
  });
  const cw = treeEl.clientWidth, avail = Math.max(360, innerHeight - 250), z = L.ph ? 1 : Math.min(1, Math.max(.6, Math.min(cw / L.W, avail / L.H)));
  const W = L.ph ? cw : Math.max(L.W, cw / z), H = L.H;
  treeEl.innerHTML = `<div class="ttree__stage" style="zoom:${z.toFixed(3)};width:${W}px;height:${H}px${L.ph ? "" : `;--ox:${Math.max(0, (W - L.W) / 2)}px`}">
    <svg class="ttree__edges" width="${W}" height="${H}" aria-hidden="true"><g style="transform:translateX(var(--ox,0))">${edges.join("")}</g></svg>
    <div class="ttree__nodes">${L.list.map(o => !o ? "" : o.ghost
      ? `<div class="tn tn--ghost" style="left:${o.x}px;top:${o.y}px"><span class="tn__sock" aria-hidden="true">${ico("u-lock")}</span><span class="tn__txt"><span class="tn__name">${esc(o.ghost.next)}</span><span class="tn__h">Locked · grows when you start</span></span></div>`
      : nodeBtn(o, r)).join("")}</div></div>`;
  layoutCache.clear(); pos.forEach((v, k) => layoutCache.set(k, v));
  fresh = new Set();
  // keep the selected node in view on wide trees
  const sel = $(".tn.is-sel", treeEl);
  if (sel && !L.ph && treeEl.scrollWidth > treeEl.clientWidth) {
    const x = z * parseFloat(sel.style.left) + z * (parseFloat(getComputedStyle($(".ttree__stage", treeEl)).getPropertyValue("--ox")) || 0);
    treeEl.scrollTo({ left: Math.max(0, x - treeEl.clientWidth / 2), behavior: reduce ? "auto" : "smooth" });
  }
};
const renderTree = r => {
  current = r; open.clear();
  $$(".root-tab", tabs).forEach(t => t.setAttribute("aria-selected", t.dataset.id === r.id));
  treeEl.style.setProperty("--c", r.c);
  card.style.setProperty("--c", r.c);
  let deepest = r, walk = n => { if (n.depth > deepest.depth) deepest = n; (n.kids || []).forEach(walk); }; walk(r);
  if (phoneTree()) while (deepest.depth > 3) deepest = deepest.parent;
  for (let p = deepest.parent; p; p = p.parent) open.add(p.uid);
  open.add(r.uid);
  const all = []; const w2 = n => { all.push(n.uid); visKids(n).forEach(w2); }; w2(r);
  fresh = new Set(all.filter(u => u !== r.uid));
  select(deepest, true);
};
const expandTo = (n, on) => {
  if (on) { open.add(n.uid); const w2 = k => { fresh.add(k.uid); visKids(k).forEach(w2); }; (n.kids || []).forEach(w2); }
  else open.delete(n.uid);
};
const select = (n, redraw = true) => {
  selected = n;
  const path = []; let p = n; while (p) { path.unshift(p); p = p.parent; }
  crumbs.innerHTML = path.map(x => `<span>${esc(x.n)}</span>`).join(ico("u-chev"));
  const root = rootOf(n), L = lvl(n.tot), prog = Math.min(100, n.tot / MASTER * 100);
  const kids = (n.kids || []).length;
  card.innerHTML = `
    <div class="nc__top"><span class="crest crest--lg" style="--c:${root.c}">${ico(n.ic)}</span>
      <div><div class="nc__title">${esc(n.n)}</div><div class="nc__depth">${n.depth ? "Tier " + (n.depth + 1) + " · branch of " + esc(n.parent.n) : "Root skill · can prestige"}</div></div></div>
    <div class="nc__stats"><div><b>${fmt(n.tot)}</b><span>hours</span></div><div><b>${L}</b><span>level</span></div><div><b>${kids}</b><span>${kids === 1 ? "branch" : "branches"}</span></div></div>
    <div class="nc__master"><div class="nc__label">${n.depth ? "Share of a root's Mastery" : "Progress to Master"}</div><div class="bar" style="--c:${root.c}"><span class="bar__fill" style="width:${prog.toFixed(1)}%"></span></div>
      <p>${n.depth ? `These hours also count toward ${esc(root.n)}${(n.feeds && n.feeds.length) ? `, and they also feed ${n.feeds.map(esc).join(", ")}` : ""}. Only the root prestiges.` : `${rank(n.tot)} · ${fmt(Math.max(0, MASTER - n.tot))} h to Master`}</p></div>
    ${n.col ? `<div class="nc__col"><div class="nc__label">Collection</div><ul class="nc__list">${n.col.map(([t, d]) => `<li class="${d ? "" : "todo"}">${ico(d ? "u-check" : "u-lock")}${esc(t)}</li>`).join("")}</ul></div>` : ""}
    <div class="nc__verif"><div class="nc__label">Verified by</div><div class="nc__src">${root.src.map(s => `<span>${esc(s)}</span>`).join("")}</div></div>
    <div class="nc__ai">${ico("u-spark")}<span>${n.next ? `<b>AI suggestion:</b> your recent sessions look like ${esc(n.next)}. Add it as a new branch?` : `<b>AI watch:</b> a few sessions in a new direction and a sub-specialty of ${esc(n.n)} will be proposed here.`}</span></div>
    <button type="button" class="nc__more" aria-expanded="${card.classList.contains("is-more")}">${card.classList.contains("is-more") ? "Hide details" : "Collections &amp; AI suggestion"}</button>
    ${n.depth ? `<div class="nc__hide"><button type="button" data-hide="${n.uid}">Hide this subtree</button></div>` : ""}`;
  if (redraw) drawTree();
};
card.addEventListener("click", e => {
  const hide = e.target.closest("[data-hide]");
  if (hide) {
    hidden.add(hide.dataset.hide);
    const n = nodes[hide.dataset.hide];
    const fall = (n && n.parent) ? n.parent : current;
    paintHiddenBar();
    select(fall, true);
    return;
  }
  if (!e.target.closest(".nc__more")) return;
  card.classList.toggle("is-more"); select(selected, false);
});
document.addEventListener("click", e => {
  const u = e.target.closest("[data-unhide]"); if (!u) return;
  hidden.delete(u.dataset.unhide); paintHiddenBar(); drawTree();
});
tabs.addEventListener("click", e => { const b = e.target.closest(".root-tab"); if (b) renderTree(byId[b.dataset.id]); });
tabs.addEventListener("keydown", e => {
  if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  const i = ROOTS.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1);
  const r = ROOTS[(i + ROOTS.length) % ROOTS.length]; renderTree(r); $("#tab-" + r.id).focus();
});
treeEl.addEventListener("click", e => {
  const b = e.target.closest("button.tn"); if (!b) return;
  const n = nodes[b.dataset.uid], has = n.kids && n.kids.length;
  if (has) { if (selected === n) expandTo(n, !open.has(n.uid)); else if (!open.has(n.uid)) expandTo(n, true); }
  select(n);
  const nb = $(`button.tn[data-uid="${n.uid}"]`, treeEl); if (nb) { nb.focus({ preventScroll: true }); nb.classList.add("is-bloom"); }
});
$("#expandAll").addEventListener("click", () => { const w2 = n => { if ((n.kids || []).length && !open.has(n.uid)) expandTo(n, true); (n.kids || []).forEach(w2); }; w2(current); drawTree(); });
$("#collapseAll").addEventListener("click", () => { open.clear(); open.add(current.uid); select(current); });
let tw = 0; addEventListener("resize", () => { const w = innerWidth; if (Math.abs(w - tw) > 40) { tw = w; drawTree(); } }, { passive: true });
tw = innerWidth;
const tio = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; tio.disconnect(); renderTree(ROOTS[0]); }, { rootMargin: "1400px 0px" });
tio.observe(treeEl);


await yieldNow();
} /* end skill tree */
await yieldNow();
/* ---------------- signals ---------------- */
const R = id => byId[id];
if ($("#signalGrid") && $("#sigFilter")) {
const SIG = [
  { cat: "wrist", ic: "u-watch", n: "Apple Watch Series 12 / Ultra 4", k: "watchOS 27", st: "live",
    s: ["VO2 max estimate after runs, plus running power, cadence, stride and ground contact time", "Automatic swim-stroke detection, SWOLF, kickboard detection and auto sets", "HRV as often as every 5 minutes, sleep stages, sleep score and Readiness", "Fall and crash detection"],
    note: "Safety features such as fall detection never award XP.", f: ["running", "swimming", "mind"], url: "https://support.apple.com/en-us/148589" },
  { cat: "wrist", ic: "u-watch", n: "Garmin Connect", k: "Activity & Health APIs", st: "live",
    s: ["Activity types that include bouldering, indoor and rock climbing, trail running, yoga and breathwork", "Full .FIT files with GPS, heart rate and cadence", "HRV-based stress (0–100), Body Battery, and sleep stages and scores"],
    note: "Starter access serves up to 1,000 connected users, and scaling past that needs Garmin Enterprise access.", f: ["climbing", "running", "mind"], url: "https://developerportal.garmin.com/developer-programs/connect-developer-api" },
  { cat: "wrist", ic: "u-ring", n: "Oura Ring", k: "API v2", st: "live",
    s: ["Sleep stage durations, average HRV and a heart-rate series", "Daily readiness and what drove it", "Minutes in high stress versus high recovery each day"],
    note: "Users consent per data type. New apps are capped at 10 users until Oura approves them.", f: ["mind"], url: "https://cloud.ouraring.com/v2/docs" },
  { cat: "wrist", ic: "u-watch", n: "WHOOP", k: "API v2", st: "live",
    s: ["Recovery score, resting heart rate and HRV (RMSSD)", "Day strain and workout strain", "Time in each sleep stage"],
    f: ["mind", "running"], url: "https://developer.whoop.com/api/" },
  { cat: "eyes", ic: "u-glasses", n: "Meta Ray-Ban Display + Neural Band", k: "Wearables developer preview", st: "preview",
    s: ["In-lens display for hands-free steps; live XP would rely on a preview SDK", "EMG wristband gestures and neural handwriting", "Web Apps in HTML/JS, deployed to the glasses by URL"],
    note: "Meta itself lists cooking guides and instrument practice as example apps.", f: ["cooking", "music"], url: "https://www.meta.com/blog/six-months-of-meta-ray-ban-display/" },
  { cat: "eyes", ic: "u-camera", n: "Glasses camera AI", k: "e.g. Ray-Ban Meta Live AI", st: "next",
    s: ["Sees the ingredients in front of you and suggests what to cook", "Hands-free follow-up questions mid-recipe"],
    note: "Reviewers found it can miss what you actually did, so LifeQuest treats it as one piece of evidence and never as proof on its own.", f: ["cooking"], url: "https://www.meta.com/ai-glasses/learn/food-and-cooking-tips/" },
  { cat: "eyes", ic: "u-glasses", n: "Snap Specs", k: "Consumer AR glasses", st: "next",
    s: ["Standalone AR glasses, launched Sep 2026 at $2,195", "Hand gestures in Lens Studio: pinch, grab, targeting", "Preorders are shipping now, with new orders from early 2027"],
    f: ["art", "garden"], url: "https://newsroom.snap.com/specs-launch-date" },
  { cat: "eyes", ic: "u-glasses", n: "Apple Vision Pro", k: "visionOS 27 · ARKit", st: "next",
    s: ["Hand tracking with the user's permission", "Improved object tracking in visionOS 27"],
    note: "Apple doesn't let apps read eye-tracking data, so LifeQuest won't claim any skill based on gaze.", f: ["music", "art"], url: "https://www.apple.com/legal/privacy/data/en/eyes-hands/" },
  { cat: "home", ic: "u-phone", n: "Phone motion & health hub", k: "Activity Recognition · Health Connect · Apple Health", st: "live",
    s: ["Detects in-vehicle, cycling, running and walking, with a confidence score", "Start and stop transitions for automatic trips", "A single on-device hub for health records across apps"],
    f: ["driving", "running"], url: "https://developers.google.com/location-context/activity-recognition" },
  { cat: "home", ic: "u-thermo", n: "Smart meat thermometers", k: "MEATER · Combustion", st: "live",
    s: ["Internal and ambient probe temperatures, target, and elapsed and remaining time", "Physics-based doneness prediction (Combustion)"],
    f: ["cooking"], url: "https://github.com/apption-labs/meater-cloud-public-rest-api" },
  { cat: "home", ic: "i-keys", n: "MIDI keyboards", k: "Web MIDI API", st: "live",
    s: ["Every note, its velocity and its timing, straight from the instrument", "Works in Chrome, Edge, Firefox and Opera"],
    note: "Safari and iOS don't support Web MIDI, so those devices need the native app.", f: ["music"], url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API" },
  { cat: "home", ic: "u-mic", n: "Microphone", k: "Pitch detection · pronunciation scoring", st: "live",
    s: ["Pitch, timing and chord detection on acoustic instruments, proven in apps like Yousician", "Pronunciation accuracy and fluency scores in many languages (Azure AI Speech)"],
    f: ["music", "languages"], url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment" },
  { cat: "apps", ic: "i-coding", n: "GitHub + WakaTime", k: "REST APIs", st: "live",
    s: ["Commits, pull requests, reviews and the languages in each repo", "Editor time per language from IDE plugins"],
    f: ["coding"], url: "https://docs.github.com/en/rest/commits/commits" },
  { cat: "apps", ic: "i-headphones", n: "Spotify", k: "Web API", st: "live",
    s: ["Recently played tracks, up to 50 per request", "Top tracks and artists, plus your playlists"],
    f: ["music"], url: "https://developer.spotify.com/documentation/web-api/reference/get-recently-played" },
  { cat: "apps", ic: "i-running", n: "Strava", k: "API Agreement 2026", st: "live",
    s: ["Your activities, read with your permission"],
    note: "Strava's terms say its data can only be shown to the user it belongs to, so Strava XP stays in your private tree and never appears on a public resume.", f: ["running"], url: "https://www.strava.com/legal/api" },
  { cat: "apps", ic: "i-language", n: "Language-course apps", k: "e.g. Duolingo", st: "manual",
    s: ["Duolingo has no official public API, and its terms forbid scraping", "Progress can be added as a screenshot for AI review"],
    f: ["languages"], url: "https://cors.dev/guides/duolingo-api" },
  { cat: "apps", ic: "u-camera", n: "Photo + AI vision", k: "iNaturalist · image review", st: "live",
    s: ["Species suggestions from a photo, its location and the date", "Process photos and time-lapses for art, scored for evidence of practice rather than taste"],
    f: ["garden", "art", "cooking"], url: "https://github.com/inaturalist/inatVisionAPI/" },
  { cat: "apps", ic: "i-guild", n: "People who were there", k: "Organizer & peer confirmation", st: "next",
    s: ["Guild organizers confirm volunteer shifts and events", "Two-person sign-off for quests no sensor can see"],
    f: ["community"], url: "#guilds" }
];
const ST = { live: ["Source works today", "status--live"], preview: ["Developer preview", "status--preview"], next: ["Coming next", "status--next"], manual: ["Manual evidence", ""] };
const CATS = [["all", "All", "u-app"], ["wrist", "Wrist & ring", "u-watch"], ["eyes", "Glasses & headsets", "u-glasses"], ["home", "Phone, home & instruments", "u-phone"], ["apps", "Apps & people", "i-coding"]];
$("#sigFilter").innerHTML = CATS.map(([id, t, ic], i) => `<button role="tab" aria-selected="${i === 0}" data-cat="${id}">${ico(ic)}${t}</button>`).join("");
await yieldNow();
$("#signalGrid").innerHTML = SIG.map(s => `
  <article class="sig" data-cat="${s.cat}">
    <button type="button" class="sig__head" aria-expanded="false"><span class="sig__icon">${ico(s.ic)}</span><span class="sig__id"><span class="sig__name">${esc(s.n)}</span><span class="sig__kind">${esc(s.k)}</span></span><span class="tag status ${ST[s.st][1]}">${ST[s.st][0]}</span><span class="sig__chev">${ico("u-chev")}</span></button>
    <div class="sig__body">
    <ul class="sig__list">${s.s.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    ${s.note ? `<p class="sig__note">${esc(s.note)}</p>` : ""}
    <div class="sig__feeds"><span>Feeds</span>${s.f.map(id => `<span class="feedchip" style="--c:${R(id).c}">${ico(R(id).ic)}${R(id).n}</span>`).join("")}</div>
    ${s.url.startsWith("http") ? `<a class="sig__link" href="${s.url}" target="_blank" rel="noopener">Source ${ico("u-ext")}</a>` : `<a class="sig__link" href="${s.url}">See guilds</a>`}
    </div>
  </article>`).join("") + `<button type="button" class="sig__more" id="sigMore">Show all ${SIG.length} sources</button>`;
await yieldNow();
const sigGrid = $("#signalGrid"), LIMIT = 6;
function sigLayout() {
  let n = 0;
  $$(".sig").forEach(c => { if (!c.hidden) { c.classList.toggle("sig--over", ++n > LIMIT); } else c.classList.remove("sig--over"); });
  $("#sigMore").hidden = sigGrid.classList.contains("is-all") || n <= LIMIT;
}
sigGrid.addEventListener("click", e => {
  const h = e.target.closest(".sig__head");
  if (h) { const art = h.closest(".sig"), open = !art.classList.contains("is-open"); art.classList.toggle("is-open", open); h.setAttribute("aria-expanded", open); }
  if (e.target.closest("#sigMore")) { sigGrid.classList.add("is-all"); sigLayout(); }
});
$("#sigFilter").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  $$("#sigFilter button").forEach(x => x.setAttribute("aria-selected", x === b));
  $$(".sig").forEach(c => c.hidden = !(b.dataset.cat === "all" || c.dataset.cat === b.dataset.cat));
  sigLayout();
});
sigLayout();
} /* end signals */

await yieldNow();
/* ---------------- mastery + prestige ---------------- */
const ck = byId.cooking;
if ($("#masterLvl")) $("#masterLvl").textContent = lvl(ck.tot);
if ($(".master__sub")) $(".master__sub").innerHTML = `Level <span id="masterLvl">${lvl(ck.tot)}</span> · ${rank(ck.tot)}`;
const TIERS = [
  ["Ember", "Prestige 1", "#ff7a45"], ["Cinder", "Prestige 2", "#ff9a3c"], ["Verdant", "Prestige 3", "#5fd68f"],
  ["Tidal", "Prestige 4", "#4fb8f5"], ["Azure", "Prestige 5", "#6a8cff"], ["Amethyst", "Prestige 6", "#b48cff"],
  ["Rose", "Prestige 7", "#ff7aa8"], ["Solar", "Prestige 8", "#f6c35e"], ["Mythic", "Prestige 9", "#ff6f8e"],
  ["Astral", "Prestige 10", "prism"]
];
if ($("#tiers")) {
$("#tiers").innerHTML = TIERS.map(([n, s, c], i) => `<button class="tier${c === "prism" ? " tier--prism is-apex" : ""}" role="radio" aria-checked="${i === 0}" data-c="${c}" style="--t:${c === "prism" ? "#f6c35e" : c}"><span class="tier__ring"><span>${i + 1}</span></span><b>${n}</b><small>${s}</small></button>`).join("");
$("#tiers").addEventListener("click", e => {
  const b = e.target.closest(".tier"); if (!b) return;
  $$(".tier").forEach(t => t.setAttribute("aria-checked", t === b));
  const crest = $("#masterCrest"), c = b.dataset.c;
  if (!crest) return;
  crest.style.setProperty("--c", c === "prism" ? "#f6c35e" : c);
  crest.style.borderImage = "";
  crest.classList.toggle("is-prism", c === "prism");
});
}
let masterDone = false;
const runMaster = () => {
  const fill = $("#mbarFill"), el = $("#masterHours");
  if (masterDone || !fill || !el) return; masterDone = true;
  fill.style.width = (ck.tot / MASTER * 100) + "%";
  el.textContent = fmt(ck.tot);
};

await yieldNow();
/* ---------------- collections ---------------- */
const RECIPES = [["Brown-butter chocolate chip", 1], ["Scottish shortbread", 1], ["Molasses crinkles", 1], ["Snickerdoodles", 1], ["Alfajores", 0], ["Linzer cookies", 0]];
if ($("#recipes")) $("#recipes").innerHTML = RECIPES.map(([t, d]) => `<li class="recipe${d ? "" : " is-todo"}"><span class="recipe__mark">${ico("u-check")}</span>${esc(t)}</li>`).join("");
const SPINES = [["#5a2f3a", 86, "Vol. I"], ["#2f4a5a", 92, "Vol. II"], ["#4a3a22", 80, "Vol. III"], ["#3a2f5a", 96, "Vol. IV"], ["#2d4a3a", 88, "Vol. V"], ["#5a3a2a", 100, "Vol. VI"], ["#3a3f52", 84, "Vol. VII"], ["#523040", 94, "Vol. VIII"], ["#2f4f4f", 90, "Vol. IX"], ["#4a4030", 98, "Vol. X", 1], ["#38304a", 86, "Vol. XI", 1]];
if ($("#shelf")) $("#shelf").innerHTML = SPINES.map(([c, h, t, todo]) => `<div class="spine${todo ? " is-todo" : ""}" style="--s:${c};height:${h}%"><span>${t}</span></div>`).join("");

await yieldNow();
/* ---------------- badges ---------------- */
if ($("#badges")) withArt(() => {

const RAR = { common: "#b9b2a6", rare: "#5fb8ff", epic: "#b48cff", legendary: "#f0b95e", mythic: "#ff6f8e" };
const BADGES = [
  ["first-loaf", "common", "First Loaf", "Bake your first verified loaf of bread."],
  ["hundred", "rare", "Hundred-Mile Club", "Run 100 verified miles."],
  ["long-shelf", "rare", "The Long Shelf", "Finish all ten volumes of a series."],
  ["polyglot", "epic", "Polyglot Coder", "Ship verified commits in five languages."],
  ["ascent", "epic", "First Ascent", "Send 50 boulder problems logged on your watch."],
  ["deep-roots", "legendary", "Deep Roots", "Grow any root five branches deep."],
  ["full-score", "legendary", "Full Score", "Play 1,000 verified hours on a MIDI instrument."],
  ["ten-thousand", "mythic", "Ten Thousand", "Master a root with 10,000 verified hours."]
];
$("#badges").innerHTML = BADGES.map(([id, r, t, d]) => `
  <article class="badge badge--${r} reveal" style="--r:${RAR[r]}">
    <span class="badge__col" aria-hidden="true"><i></i></span><span class="badge__halo" aria-hidden="true"></span>
    ${window.LQArt.badge(id, r)}
    <div class="badge__rar">${r}</div><h3>${esc(t)}</h3><p>${esc(d)}</p>
  </article>`).join("");
$$("#badges .badge").forEach(gate);

});
await yieldNow();
/* ---------------- resume card ---------------- */
const CARD_ROOTS = ["cooking", "coding", "running", "reading", "music"];
if ($("#pcardRoots")) $("#pcardRoots").innerHTML = CARD_ROOTS.map(id => { const r = byId[id]; return `
  <li class="prow" data-id="${id}"><span class="crest crest--sm" style="--c:${r.c}">${ico(r.ic)}</span>
    <div><div class="prow__name">${r.n}<small>${fmt(r.tot)} h · ${rank(r.tot)}</small></div><div class="bar" style="--c:${r.c}"><span class="bar__fill" style="width:${(r.tot / MASTER * 100).toFixed(1)}%"></span></div></div>
    <span class="prow__lvl">Lv ${lvl(r.tot)}</span></li>`; }).join("");
const pTotal = () => CARD_ROOTS.filter(id => !$(`.prow[data-id="${id}"]`).classList.contains("is-hidden")).reduce((s, id) => s + byId[id].tot, 0);
const paintCard = () => { const el = $(".pcard__stats strong"); if (el) el.textContent = fmt(pTotal()); };
if ($("#resumeToggles")) $("#resumeToggles").innerHTML = `<span>Show on card:</span>` + CARD_ROOTS.map(id => `<button class="tg" type="button" aria-pressed="true" data-id="${id}" style="--c:${byId[id].c}"><i></i>${byId[id].n}</button>`).join("");
if ($("#resumeToggles")) $("#resumeToggles").addEventListener("click", e => {
  const b = e.target.closest(".tg"); if (!b) return;
  const on = b.getAttribute("aria-pressed") !== "true";
  b.setAttribute("aria-pressed", on);
  $(`.prow[data-id="${b.dataset.id}"]`).classList.toggle("is-hidden", !on);
  paintCard();
});
paintCard();

await yieldNow();
/* ---------------- guild quests ---------------- */
const QUESTS = [
  ["running", "Riverside Runners", "500 combined miles before the first frost", 412, 500, "mi", "Guild trophy, plus Running XP for every member"],
  ["cooking", "Second Street Kitchen", "Cook 200 meals for the shelter", 136, 200, "meals", "Organizer-confirmed · Community + Cooking XP"],
  ["garden", "Hill Garden Crew", "Plant 60 native shrubs on the empty lot", 22, 60, "shrubs", "Claims the lot on the guild map"]
];
if ($("#quests")) $("#quests").innerHTML = QUESTS.map(([id, g, t, v, m, u, rw]) => { const r = byId[id]; return `
  <article class="quest reveal" style="--c:${r.c}">
    <div class="quest__top"><span class="crest" style="--c:${r.c}">${ico(r.ic)}</span><div><div class="quest__guild">${esc(g)}</div><h3>${esc(t)}</h3></div></div>
    <div class="bar" style="--c:${r.c}"><span class="bar__fill" data-q="${(v / m * 100).toFixed(1)}"></span></div>
    <div class="quest__prog"><span class="mono">${fmt(v)} / ${fmt(m)} ${u}</span><span class="tag tag--demo">Demo</span></div>
    <div class="quest__reward">${ico("u-crown")}${esc(rw)}</div>
  </article>`; }).join("");

await yieldNow();
/* ---------------- roadmap ---------------- */
const PHASES = [
  ["Phase 1", "First Light", "Uses only devices and APIs that work today.", "#7fd8a0", true,
    ["Phone app with Apple Health and Health Connect", "Garmin, Oura and WHOOP", "Strava (shown only to you)", "GitHub, WakaTime and Spotify", "Manual logs with photo evidence", "Skill trees, Mastery, collections, achievements and the living resume"],
    "Launches once verification holds up with real players in a closed beta."],
  ["Phase 2", "Senses", "Instruments, voice, kitchen and camera.", "#62c7e6", false,
    ["MIDI and microphone verification for music", "Speaking scores for languages", "MEATER and Combustion probes for cooking", "Photo AI for art, gardening and plating", "Guilds and cooperative quests"],
    "Each sense ships when its accuracy passes our own tests."],
  ["Phase 3", "Sight", "Hands-free XP on smart glasses.", "#b48cff", false,
    ["A web app for Meta Ray-Ban Display", "Snap Specs lenses", "Vision Pro practice with hand tracking", "Recipe steps and reading logs in your field of view"],
    "Starts when these developer platforms open beyond preview."],
  ["Phase 4", "Commons", "Shared knowledge, with consent.", "#f0b95e", false,
    ["Opt-in, de-identified research on how people learn", "A public atlas of skill depth", "Verified resume export for schools and employers"],
    "Only after an independent privacy review."]
];
if ($("#phases")) $("#phases").innerHTML = PHASES.map(([k, t, sub, c, now, items, gate], qi) => `
  <li class="phase reveal${now ? " is-now is-open" : ""}" style="--c:${c}">
    <span class="phase__pin" aria-hidden="true"><i>${qi + 1}</i>${now ? "<em>You are here</em>" : ""}</span>
    <button type="button" class="phase__tog" aria-expanded="${!!now}" aria-label="Toggle ${esc(t)} details"><svg class="ic"><use href="#u-chev"/></svg></button>
    <div class="phase__n"><b>${k}</b>${now ? `<span class="tag status--live">Building first</span>` : ""}</div>
    <h3>${t}</h3><p class="phase__sub">${sub}</p>
    <ul>${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
    <p class="phase__gate">${esc(gate)}</p>
  </li>`).join("");
const INTS = [
  ["Wrist & ring", [["Apple Health", 1], ["Apple Watch", 1], ["Google Health Connect", 1], ["Garmin Connect", 1], ["Oura", 1], ["WHOOP", 1]]],
  ["Apps & code", [["Strava (private)", 1], ["Spotify", 1], ["GitHub", 1], ["WakaTime", 1], ["Photo upload", 1], ["iNaturalist", 2]]],
  ["Home & instruments", [["MEATER", 2], ["Combustion", 2], ["MIDI keyboards", 2], ["Microphone pitch", 2], ["Speech scoring", 2]]],
  ["Glasses & headsets", [["Meta Ray-Ban Display", 3], ["Snap Specs", 3], ["Apple Vision Pro", 3]]]
];
if ($("#intGroups")) $("#intGroups").innerHTML = INTS.map(([g, xs]) => `<div class="int-group"><h4>${g}</h4><ul>${xs.map(([n, p]) => `<li class="${p > 1 ? "p2" : ""}" title="Phase ${p}">${esc(n)}</li>`).join("")}</ul></div>`).join("") +
  `<div class="int-legend" style="grid-column:1/-1"><span><i></i>Phase 1</span><span><i class="d"></i>Phase 2–3</span></div>`;

await yieldNow();
/* ---------------- permissions demo ---------------- */
const PERMS = [["u-watch", "GPS route", "Watch, during workouts only", true], ["u-watch", "Heart rate & cadence", "Watch, during workouts only", true], ["i-running", "Strava activities", "Shown only to you, per Strava's terms", false], ["u-pin", "Coarse location", "For the guild map only, at neighbourhood level", false]];
if ($("#permList")) $("#permList").innerHTML = PERMS.map(([ic, t, d, on], i) => `<div class="perm__row"><span class="sig__icon">${ico(ic)}</span><div><div class="perm__t">${t}</div><div class="perm__d">${d}</div></div><button class="switch" role="switch" aria-checked="${on}" aria-label="${t}"></button></div>`).join("");
if ($("#permList")) $("#permList").addEventListener("click", e => { const s = e.target.closest(".switch"); if (s) s.setAttribute("aria-checked", s.getAttribute("aria-checked") !== "true"); });

/* ---------------- waitlist (placeholder, stores nothing) ---------------- */
if ($("#wlForm")) $("#wlForm").addEventListener("submit", e => {
  e.preventDefault();
  const em = $("#wlEmail"), msg = $("#wlMsg"), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim());
  em.classList.toggle("is-bad", !ok);
  msg.className = "wl-msg " + (ok ? "is-ok" : "is-bad");
  msg.textContent = ok
    ? `Thanks${$("#wlRoot").value === "Something else" ? "" : ", " + $("#wlRoot").value + " is a great first root"}. This preview stores nothing, so nothing was saved or sent.`
    : "That email doesn't look right. Please check it and try again.";
});


await yieldNow();
/* ---------------- challenge ladder + glasses HUD ---------------- */
const LADDERS = {
  cooking: [
    { n: "Recipe visible", s: "The full method is on the lens, or on the counter. Judged by whether you followed the steps, a photo of the result, and how you say it went.", hudK: "COOKING  ·  STEP 3/8", hudT: "Fold in the butter", hudS: "Recipe on the lens", note: "Help is in front of you." },
    { n: "Steps hidden", s: "You only get the next cue when you ask. Judged the same way, plus a short quiz at the end on what you just did.", hudK: "COOKING  ·  HIDDEN", hudT: "Cue when you ask", hudS: "Steps are not on the list", note: "The help starts to recede." },
    { n: "From memory", s: "No list in front of you. A quiz checks the method. The camera may look at the plate as one piece of evidence, never as proof on its own.", hudK: "COOKING  ·  MEMORY", hudT: "No list. Quiz after.", hudS: "You already know this one", note: "No list. A quiz at the end." },
    { n: "Improvise", s: "Same dish, your own method. The result and a short explanation matter more than matching a script.", hudK: "COOKING  ·  IMPROVISE", hudT: "Your method. Show the plate.", hudS: "Taste, then explain", note: "Your method, your plate." }
  ],
  reading: [
    { n: "Quiz per chapter", s: "With your permission, the glasses watch page-turn rate to help tell a genuine session from flipping through. A short quiz lands at the end of each chapter. Rate alone is never enough.", hudK: "READING  ·  CH. 4", hudT: "18 wpm  ·  steady", hudS: "Quiz at the chapter end", note: "A quiz at each chapter." },
    { n: "Quiz per book", s: "Chapter quizzes drop away. One deeper quiz at the end of the book sits alongside the session evidence.", hudK: "READING  ·  END", hudT: "Three questions", hudS: "The whole book, once", note: "One deeper quiz, at the end." },
    { n: "Synthesis", s: "You connect this book to others on your shelf — themes, arguments, what changed your mind. The glasses only prompt. The thinking is yours.", hudK: "READING  ·  SYNTHESIS", hudT: "This book × your shelf", hudS: "What changed your mind?", note: "This book, and your shelf." }
  ]
};
let ladderSkill = "cooking", ladderIdx = 1;
const hudK = () => $("#hudKicker"), hudT = () => $("#hudTitle"), hudS = () => $("#hudSub");
const paintHud = (step) => {
  if (hudK()) { hudK().textContent = step.hudK; hudT().textContent = step.hudT; hudS().textContent = step.hudS; }
};
const paintLadder = () => {
  if (!$("#ladderRungs")) return;
  const steps = LADDERS[ladderSkill];
  const cols = steps.length;
  $("#ladderRungs").dataset.cols = cols;
  $("#ladderRungs").innerHTML = steps.map((s, i) => `
    <button class="rung${i < ladderIdx ? " is-done" : ""}" type="button" role="radio" aria-checked="${i === ladderIdx}" data-i="${i}">
      <span class="rung__n">${i + 1}</span>
      <span><b>${s.n}</b><small>${s.note}</small></span>
    </button>`).join("");
  const s = steps[ladderIdx];
  const det = $("#ladderDetail"); if (det) det.innerHTML = `<p><strong>${s.n}.</strong> ${s.s}</p><div class="ladder__hud">${s.hudK}\n${s.hudT}\n${s.hudS}</div>`;
  paintHud(s);
};
if ($("#ladderTabs")) $("#ladderTabs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  $$("#ladderTabs button").forEach(x => x.setAttribute("aria-selected", x === b));
  ladderSkill = b.dataset.skill;
  ladderIdx = ladderSkill === "cooking" ? 1 : 0;
  paintLadder();
});
if ($("#ladderRungs")) $("#ladderRungs").addEventListener("click", e => {
  const b = e.target.closest(".rung"); if (!b) return;
  ladderIdx = +b.dataset.i;
  paintLadder();
});
paintLadder();

await yieldNow();
/* ---------------- reveal on scroll ---------------- */
const showEl = (el, delay) => {
  if (el.classList.contains("is-in")) return;
  if (delay != null) el.style.transitionDelay = delay + "ms";
  el.classList.add("is-in"); io.unobserve(el);
  if (el.classList.contains("master")) runMaster();
  $$("[data-q]", el).forEach(f => f.style.width = f.dataset.q + "%");
};
// a heading block (eyebrow, title, lede, nearby copy) arrives together, top to bottom,
// so an eyebrow never waits alone over blank space while the title resolves
const GROUP = ".section__head,.resume__copy,.privacy__copy";
const io = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target, g = el.closest(GROUP);
  if (!g) { showEl(el); return; }
  $$(":scope > .reveal", g).forEach(s => showEl(s));
  showEl(el);
}), { threshold: 0, rootMargin: "80px 0px 30% 0px" });
$$(".reveal").forEach(el => io.observe(el));
// late content (badges wait for the icon sprite) must reveal too
const seen = new WeakSet($$(".reveal"));
new MutationObserver(() => $$(".reveal:not(.is-in)").forEach(el => { if (!seen.has(el)) { seen.add(el); io.observe(el); const g = el.parentElement; if (g && g.matches(".badges")) el.style.transitionDelay = "0ms"; } })).observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
// stagger siblings
$$(".steps,.signals,.badges,.collections,.phases,.promises,.quests").forEach(g => $$(".reveal", g).forEach(el => el.style.transitionDelay = "0ms"));



/* r14: scroll cue jumps instantly to the next section */
$$("a.hero__scroll").forEach(a => a.addEventListener("click", e => {
  const id = (a.getAttribute("href") || "").replace("#", "");
  const t = id && document.getElementById(id);
  if (!t) return;
  e.preventDefault();
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const y = t.getBoundingClientRect().top + window.scrollY - pad;
  window.scrollTo(0, Math.max(0, y));
}));

// motion layer, loaded only after everything above is built
const loadMotion = () => { const ms = document.createElement("script"); ms.src = "motion.js"; ms.async = true; document.body.append(ms); };
const idle = window.requestIdleCallback || (f => setTimeout(f, 1));
if (document.readyState === "complete") idle(loadMotion, { timeout: 1500 }); else addEventListener("load", () => idle(loadMotion, { timeout: 1500 }), { once: true });
});
})();
