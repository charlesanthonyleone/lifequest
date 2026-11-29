/* LifeQuest motion layer. Loaded after first paint. Pauses when hidden. */
(() => {
"use strict";
const replay = (el, c) => { el.classList.remove(c); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add(c))); };
const start = async () => {
const T0 = performance.now();
const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = matchMedia("(max-width:640px)").matches;
const coarse = matchMedia("(pointer:coarse)").matches;
const DPR = Math.min(devicePixelRatio || 1, small ? 1.25 : 2);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a);
let hidden = document.hidden;
document.addEventListener("visibilitychange", () => hidden = document.hidden);

/* one rAF loop for everything */
const jobs = new Set();
let last = performance.now();
// phones draw the canvases at ~30 fps to save battery; desktops at full rate
const minGap = small ? 30 : 0;
const loop = t => {
  if (t - last >= minGap) {
    const dt = Math.min(64, t - last); last = t;
    if (!hidden) jobs.forEach(j => j(t, dt));
  }
  requestAnimationFrame(loop);
};
if (!reduce) requestAnimationFrame(loop);

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- site-wide sky: dusk -> night -> dawn, stars, constellations, shooting stars, clouds ---------- */
const dusk = document.createElement("div"); dusk.id = "lqDusk"; dusk.setAttribute("aria-hidden", "true");
const sky = document.createElement("canvas"); sky.id = "lqSky"; sky.setAttribute("aria-hidden", "true");
document.body.prepend(sky); document.body.prepend(dusk);
const sctx = sky.getContext("2d");
let SW = 0, SH = 0, stars = [], links = [], shoots = [], clouds = [], nextShoot = 0;
const sizeSky = () => {
  SW = innerWidth; SH = innerHeight;
  const SD = small ? DPR : 1; sky.width = SW * SD; sky.height = SH * SD; sctx.setTransform(SD, 0, 0, SD, 0, 0);
  const n = Math.round((small ? 120 : 320) * Math.min(1.3, SW * SH / (1440 * 900)) + (small ? 24 : 48));
  stars = Array.from({ length: n }, () => ({ x: Math.random() * SW, y: Math.random() * SH * 1.6, r: rnd(.5, small ? 1.6 : 1.9), p: rnd(0, 6.28), s: rnd(.6, 1.8), d: rnd(.02, .12), c: Math.random() < .2 ? "200,220,255" : "255,236,200" }));
  links = [];
  stars.forEach((a, i) => { let k = 0; for (let j = i + 1; j < stars.length && k < 2; j++) { const b = stars[j], dx = a.x - b.x, dy = a.y - b.y; if (dx * dx + dy * dy < (small ? 4200 : 7000) && a.d === a.d) { links.push([a, b]); k++; } } });
  clouds = Array.from({ length: small ? 5 : 8 }, (_, i) => ({ x: rnd(-300, SW), y: rnd(SH * .05, SH * .8), w: rnd(260, 560), v: rnd(4, 11), a: rnd(.03, .08), h: i % 2 ? "150,120,220" : "240,170,120" }));
};
sizeSky(); addEventListener("resize", sizeSky);
const sprites = {};
const cloudSprite = h => sprites[h] || (sprites[h] = (() => { const o = document.createElement("canvas"); o.width = 128; o.height = 64; const x = o.getContext("2d"), g = x.createRadialGradient(64, 32, 0, 64, 32, 64); g.addColorStop(0, `rgba(${h},.0625)`); g.addColorStop(1, `rgba(${h},0)`); x.setTransform(1, 0, 0, .5, 0, 16); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return o; })());
const glowSprite = rgb => sprites["g" + rgb] || (sprites["g" + rgb] = (() => { const o = document.createElement("canvas"); o.width = o.height = 64; const x = o.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.35, `rgba(${rgb},.45)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return o; })());
const glow = (c, rgb, x, y, R, a) => { c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(glowSprite(rgb), x - R, y - R, R * 2, R * 2); c.globalAlpha = 1; };
let sy = scrollY;
const drawSky = (t, dt) => {
  sctx.clearRect(0, 0, SW, SH);
  for (const c of clouds) {
    c.x += c.v * dt / 1000; if (c.x - c.w > SW) c.x = -c.w * 1.2;
    sctx.globalAlpha = c.a * 16; sctx.drawImage(cloudSprite(c.h), c.x - c.w, c.y - c.w * .5, c.w * 2, c.w); sctx.globalAlpha = 1;
  }
  const off = sy;
  sctx.lineWidth = .6;
  for (const [a, b] of links) {
    const ay = ((a.y - off * a.d) % (SH * 1.6) + SH * 1.6) % (SH * 1.6), by = ((b.y - off * b.d) % (SH * 1.6) + SH * 1.6) % (SH * 1.6);
    if (Math.abs(ay - by) > 120 || ay > SH || by > SH) continue;
    // on load the links draw themselves in, sweeping left to right, then settle
    const k = reduce ? 1 : ease((t - T0 - 250) / 1500 - a.x / SW * .45);
    if (k <= 0) continue;
    const flash = reduce ? 0 : Math.max(0, 1 - Math.abs((t - T0) / 1000 - 1.1)) * .18;
    const al = .08 + .05 * Math.sin(t / 1800 + a.p) + flash;
    sctx.strokeStyle = `rgba(248,223,168,${al})`;
    sctx.beginPath(); sctx.moveTo(a.x, ay); sctx.lineTo(a.x + (b.x - a.x) * k, ay + (by - ay) * k); sctx.stroke();
  }
  for (const s of stars) {
    const y = ((s.y - off * s.d) % (SH * 1.6) + SH * 1.6) % (SH * 1.6);
    if (y > SH) continue;
    const tw = .45 + .55 * Math.sin(t / 1000 * s.s + s.p);
    sctx.fillStyle = `rgba(${s.c},${.25 + .6 * tw})`;
    sctx.beginPath(); sctx.arc(s.x, y, s.r * (.7 + .4 * tw), 0, 6.283); sctx.fill();
    if (s.r > 1.25 && tw > .9) { sctx.fillStyle = `rgba(${s.c},.18)`; sctx.fillRect(s.x - 5, y - .4, 10, .8); sctx.fillRect(s.x - .4, y - 5, .8, 10); }
  }
  if (t > nextShoot) {
    nextShoot = t + rnd(1200, small ? 3800 : 2400);
    const fromLeft = Math.random() < .5, sp = rnd(.7, 1.1);
    shoots.push({ x: fromLeft ? rnd(-50, SW * .5) : rnd(SW * .5, SW + 50), y: rnd(-20, SH * .45), vx: (fromLeft ? 1 : -1) * sp, vy: sp * .42, life: 0, max: rnd(900, 1400) });
  }
  shoots = shoots.filter(s => s.life < s.max);
  for (const s of shoots) {
    s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
    const k = Math.sin(Math.PI * s.life / s.max), len = 110;
    const g = sctx.createLinearGradient(s.x, s.y, s.x - s.vx * len, s.y - s.vy * len);
    g.addColorStop(0, `rgba(255,246,220,${.95 * k})`); g.addColorStop(1, "rgba(255,200,140,0)");
    sctx.strokeStyle = g; sctx.lineWidth = 1.6; sctx.beginPath(); sctx.moveTo(s.x, s.y); sctx.lineTo(s.x - s.vx * len, s.y - s.vy * len); sctx.stroke();
    sctx.fillStyle = `rgba(255,250,235,${k})`; sctx.beginPath(); sctx.arc(s.x, s.y, 1.6, 0, 6.283); sctx.fill();
  }
};
const scrollSky = () => {
  sy = scrollY;
  const p = Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
  const r = document.documentElement.style;
  r.setProperty("--dusk", (.18 * (1 - Math.min(1, p * 2.2))).toFixed(3));
  r.setProperty("--night", (.14 * Math.sin(Math.min(1, p * 1.3) * Math.PI)).toFixed(3));
  r.setProperty("--dawn", (.12 * Math.max(0, (p - .6) / .4)).toFixed(3));
};
addEventListener("scroll", scrollSky, { passive: true }); scrollSky();
if (reduce) { drawSky(0, 0); } else jobs.add(drawSky);
requestAnimationFrame(() => sky.classList.add("is-on"));

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- bursts ---------- */
const burst = (x, y, color = "#f8dfa8", n = 16, spread = 70) => {
  if (reduce) return;
  const frag = document.createDocumentFragment();
  const ring = document.createElement("span"); ring.className = "lq-ring"; ring.style.cssText = `--pc:${color};--x0:${x}px;--y0:${y}px`; frag.append(ring);
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.283), d = rnd(spread * .35, spread), el = document.createElement("span");
    el.className = "lq-p";
    el.style.cssText = `--pc:${color};--x0:${x - 3}px;--y0:${y - 3}px;--x1:${x - 3 + Math.cos(a) * d}px;--y1:${y - 3 + Math.sin(a) * d}px;width:${rnd(3, 7)}px;height:${rnd(3, 7)}px;animation-duration:${rnd(.6, 1.1)}s`;
    frag.append(el);
  }
  document.body.append(frag);
  setTimeout(() => $$(".lq-p,.lq-ring").forEach(e => { if (e.getAnimations && !e.getAnimations().length) e.remove(); }), 1300);
};
document.addEventListener("animationend", e => { const c = e.target.classList; if (c && (c.contains("lq-p") || c.contains("lq-ring") || c.contains("lq-xp") || c.contains("lq-lvlup"))) e.target.remove(); });

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- hero banner world ---------- */
const banner = $(".sheet__banner"), bsvg = banner && $("svg", banner);
if (banner && bsvg) {
  const fx = document.createElement("div"); fx.className = "lq-fx"; fx.setAttribute("aria-hidden", "true");
  fx.innerHTML = `<div class="lq-rays"></div><div class="lq-cloud c1"></div><div class="lq-cloud c2"></div><div class="lq-cloud c3"></div><div class="lq-breath halo"></div><div class="lq-breath cloak"></div><canvas></canvas>`;
  banner.append(fx);
  const cv = $("canvas", fx), c = cv.getContext("2d");
  const N = [[318,176,17],[286,132,12.5],[322,126,12.5],[360,140,12.5],[262,98,3.5],[292,92,3.5],[330,84,3.5],[356,98,3.5],[388,112,3.5],[384,164,3.5],[282,62,2.8],[346,54,2.8]];
  const L = [[0,1],[0,2],[0,3],[1,4],[1,5],[2,6],[2,7],[3,8],[3,9],[5,10],[6,11]];
  const COL = ["240,163,94","240,163,94","98,199,230","236,139,181"];
  let W = 0, H = 0, P = [], flies = [], energy = [];
  const map = () => {
    const r = banner.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * DPR; cv.height = H * DPR; c.setTransform(DPR, 0, 0, DPR, 0, 0);
    const m = bsvg.getScreenCTM(); if (!m) return;
    const pt = bsvg.createSVGPoint();
    P = N.map(([x, y, rr]) => { pt.x = x; pt.y = y; const q = pt.matrixTransform(m); return { x: q.x - r.left, y: q.y - r.top, r: rr * m.a }; });
  };
  map(); addEventListener("resize", map); setTimeout(map, 600);
  const nF = small ? 14 : 26;
  flies = Array.from({ length: nF }, () => ({ x: Math.random(), y: rnd(.2, 1), v: rnd(.004, .012), p: rnd(0, 6.28), r: rnd(.8, 2) }));
  energy = L.map((l, i) => ({ l, t: Math.random(), v: rnd(.25, .5) }));
  let bVis = true; new IntersectionObserver(e => bVis = e[0].isIntersecting).observe(banner);
  let bShoot = null, bNext = 1500;
  const draw = (t, dt) => {
    if (!bVis || !P.length) return;
    c.clearRect(0, 0, W, H);
    c.globalCompositeOperation = "lighter";
    // energy along links
    for (const e of energy) {
      e.t += e.v * dt / 1000; if (e.t > 1) e.t = 0;
      const a = P[e.l[0]], b = P[e.l[1]], x = a.x + (b.x - a.x) * e.t, y = a.y + (b.y - a.y) * e.t;
      glow(c, "255,236,190", x, y, 8, .95);
    }
    // node breathing glow
    P.forEach((n, i) => {
      const k = .5 + .5 * Math.sin(t / 900 + i * 1.3), R = n.r * 1.6 + 6 + k * 6, col = COL[i] || "255,226,170";
      glow(c, col, n.x, n.y, R, .3 + .3 * k);
    });
    // fireflies
    for (const f of flies) {
      f.y -= f.v * dt / 1000 * 4; f.p += dt / 700;
      if (f.y < -.05) { f.y = 1.05; f.x = Math.random(); }
      const x = f.x * W + Math.sin(f.p) * 10, y = f.y * H, a = .35 + .65 * Math.max(0, Math.sin(f.p * 1.7));
      glow(c, "255,226,150", x, y, f.r * 5, a);
    }
    // a shooting star over the hood
    bNext -= dt;
    if (!bShoot && bNext < 0) { bShoot = { x: rnd(W * .1, W * .7), y: rnd(4, H * .25), life: 0 }; bNext = rnd(3200, 6500); }
    if (bShoot) {
      bShoot.life += dt; const k = bShoot.life / 900, x = bShoot.x + k * 150, y = bShoot.y + k * 55;
      const g = c.createLinearGradient(x, y, x - 60, y - 22); g.addColorStop(0, `rgba(255,250,230,${1 - k})`); g.addColorStop(1, "rgba(255,210,150,0)");
      c.strokeStyle = g; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 60, y - 22); c.stroke();
      if (k >= 1) bShoot = null;
    }
    c.globalCompositeOperation = "source-over";
  };
  if (!reduce) jobs.add(draw);
}


await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- r8 cinematic hero: shader nebula, parallax world, living sigil, bloom stars ---------- */
const hero = $(".hero"), h1 = $("#hero-title");
if (hero && h1) {
  let hVis = true;
  new IntersectionObserver(e => hVis = e[0].isIntersecting).observe(hero);

  // 1) hand-written fbm nebula (WebGL), drawn at reduced resolution and ~30 fps
  const gl0 = $("#heroGL");
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (gl0 && !reduce) {
    const gl = gl0.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (gl) {
      const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
      const FS = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 p=(gl_FragCoord.xy-.5*r)/r.y;p+=m*.05;float tt=t*.025;
vec2 q=vec2(fbm(p*1.5+vec2(tt,0.)),fbm(p*1.5-vec2(0.,tt)+3.1));
vec2 w=vec2(fbm(p*1.9+q*1.7+vec2(tt*.8,-tt)),fbm(p*1.9+q*1.7+5.2));
float f=fbm(p*2.1+w*1.6);
vec3 col=mix(vec3(.025,.018,.05),vec3(.30,.12,.52),smoothstep(.28,.82,f));
col=mix(col,vec3(.06,.42,.46),smoothstep(.5,.95,w.y)*.5);
col+=vec3(1.,.5,.2)*pow(smoothstep(.5,1.,f),3.)*1.1;
col+=vec3(1.,.62,.3)*exp(-5.5*length(p-vec2(0.,.06)))*.5;
float ray=pow(max(0.,1.-abs(p.x)*1.4),3.)*smoothstep(-.2,.6,p.y)*.18;col+=vec3(1.,.8,.55)*ray*(.7+.3*sin(t*.6+p.x*9.));
col*=smoothstep(1.35,.15,length(p*vec2(.85,1.15)));
gl_FragColor=vec4(col,1.);}`;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        gl.useProgram(pr);
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uM = gl.getUniformLocation(pr, "m");
        const SC = small ? .28 : .42;
        const size = () => { gl0.width = Math.max(2, Math.round(gl0.clientWidth * SC)); gl0.height = Math.max(2, Math.round(gl0.clientHeight * SC)); gl.viewport(0, 0, gl0.width, gl0.height); };
        size(); addEventListener("resize", size);
        let lastG = 0, on = false;
        jobs.add(t => {
          if (!hVis || t - lastG < 33) return; lastG = t;
          gl.uniform2f(uR, gl0.width, gl0.height); gl.uniform1f(uT, (t - T0) / 1000 + 20); gl.uniform2f(uM, mx, -my);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (!on) { on = true; gl0.classList.add("is-on"); }
        });
      }
    }
  }

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
  // 2) parallax: scroll depth + pointer drift on every world layer, the sigil and the title block
  const pars = $$(".hw-par", hero), sig = $(".hero__sigil", hero), stage = $(".hero__stage", hero), rays = $(".hw-rays", hero);
  if (!reduce) {
    if (!coarse) addEventListener("pointermove", e => { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });
    jobs.add(() => {
      if (!hVis) return;
      mx += (tmx - mx) * .06; my += (tmy - my) * .06;
      const y = scrollY;
      pars.forEach(p => { const d = +p.dataset.depth || .2; p.style.transform = `translate3d(${(-mx * d * 90).toFixed(1)}px,${(y * d).toFixed(1)}px,0)`; });
      if (sig) { sig.style.transform = `translate3d(${(mx * 26).toFixed(1)}px,${(y * .42 + my * 18).toFixed(1)}px,0) scale(${(1 + y / 2600).toFixed(4)})`; sig.style.opacity = Math.max(0, 1 - y / (innerHeight * .9)).toFixed(3); }
      if (stage) { stage.style.transform = `translate3d(0,${(y * .18).toFixed(1)}px,0)`; stage.style.opacity = Math.max(0, 1 - y / (innerHeight * .8)).toFixed(3); }
      if (rays) rays.style.translate = `${(mx * -40).toFixed(1)}px 0`;
    });
  }

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
  // 3) the sigil comes alive: energy climbs the branches, nodes breathe, sparks ride the rings
  const sf = $("#sigilFX");
  if (sf && sig) {
    const c = sf.getContext("2d"), SD = Math.min(DPR, 1.5);
    const N = [[0,165,15],[0,92,11],[-82,42,9],[82,42,9],[0,22,9],[-134,-18,7],[-58,-40,7],[58,-40,7],[134,-18,7],[0,-62,7],[-156,-92,5],[-98,-114,5],[-32,-134,5],[32,-134,5],[98,-114,5],[156,-92,5]];
    const E = [[0,1],[1,2],[1,3],[1,4],[2,5],[2,6],[3,7],[3,8],[4,9],[5,10],[6,11],[9,12],[9,13],[7,14],[8,15]];
    const COL = i => i < 5 ? "255,214,140" : i < 10 ? "120,240,220" : "190,165,255";
    let S = 0, k = 1;
    const size = () => { S = sig.clientWidth; sf.width = S * SD; sf.height = S * SD; c.setTransform(SD, 0, 0, SD, 0, 0); k = S / 800; };
    size(); addEventListener("resize", size);
    const P = (x, y) => [(x + 400) * k, (y + 400) * k];
    // pulses start at the root and pass to children when they arrive
    let pulses = [];
    const kids = i => E.filter(e => e[0] === i).map(e => e[1]);
    const spawn = () => kids(0).length && pulses.push({ a: 0, b: 1, t: 0 });
    const sparks = [{ r: 374, a: 0, v: .42, c: "255,220,150" }, { r: 374, a: Math.PI, v: .42, c: "255,220,150" }, { r: 374, a: 1.6, v: .42, c: "255,200,140" }, { r: 300, a: 1, v: -.62, c: "200,170,255" }, { r: 300, a: 4.1, v: -.62, c: "200,170,255" }, { r: 240, a: 2, v: .85, c: "120,240,220" }, { r: 240, a: 5, v: .85, c: "120,240,220" }, { r: 324, a: 4, v: -.36, c: "255,200,120" }, { r: 180, a: .6, v: 1.05, c: "255,230,180" }, { r: 180, a: 3.7, v: 1.05, c: "190,165,255" }];
    let nextP = 0, lastS = 0;
    const draw = (t, dt) => {
      if (!hVis) return;
      const s = (t - T0) / 1000;
      c.clearRect(0, 0, S, S);
      c.globalCompositeOperation = "lighter";
      const intro = ease((s - 1.1) / 1.4);
      // node breathing
      N.forEach(([x, y, r], i) => {
        if (intro <= 0) return;
        const [X, Y] = P(x, y), b = .5 + .5 * Math.sin(t / 700 + i * .9);
        glow(c, COL(i), X, Y, (r * 3.2 + b * r * 1.6) * k * 1.4, (.45 + .35 * b) * intro);
      });
      // pulses along the branches
      if (s > 1.6 && t > nextP) { spawn(); nextP = t + (small ? 900 : 520); }
      const next = [];
      for (const p of pulses) {
        p.t += dt / 520;
        const A = N[p.a], B = N[p.b], q = Math.min(1, p.t);
        const [x1, y1] = P(A[0], A[1]), [x2, y2] = P(B[0], B[1]);
        const x = x1 + (x2 - x1) * q, y = y1 + (y2 - y1) * q;
        glow(c, "255,240,200", x, y, 16 * k * 1.6, .95);
        glow(c, COL(p.b), x, y, 34 * k * 1.6, .35);
        if (p.t >= 1) { glow(c, COL(p.b), x2, y2, 60 * k * 1.6, .6); const ks = kids(p.b); if (ks.length) next.push({ a: p.b, b: ks[(Math.random() * ks.length) | 0], t: 0 }); }
        else next.push(p);
      }
      pulses = next.slice(-24);
      // ring sparks with short trails
      if (s > 1.8) for (const sp of sparks) {
        sp.a += sp.v * dt / 1000;
        for (let j = 0; j < 6; j++) {
          const a = sp.a - Math.sign(sp.v) * j * .025, [X, Y] = P(Math.cos(a) * sp.r, Math.sin(a) * sp.r);
          glow(c, sp.c, X, Y, (14 - j * 1.8) * k * 1.6, (1 - j / 6) * .8);
        }
      }
      c.globalCompositeOperation = "source-over";
    };
    if (!reduce) jobs.add(draw);
  }

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
  // 4) bloom stars across the sky, kept off the copy
  const hc = document.createElement("canvas"); hc.className = "lq-herocv"; hc.setAttribute("aria-hidden", "true");
  const world = $(".hero__world", hero); world && world.insertBefore(hc, $(".hw-par", world));
  const c2 = hc.getContext("2d");
  let HW = 0, HH = 0, hs = [];
  const layout = () => {
    const r = hero.getBoundingClientRect(); HW = r.width; HH = r.height;
    hc.width = HW * DPR; hc.height = HH * DPR; c2.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = small ? 22 : 48;
    const artToHeroH = (ax, ay) => {
      // r21: climb a living spiral in the cosmic portal (same motion, reintegrated)
      const cx = HW * 0.5, cy = HH * 0.45;
      const u = Math.max(0, Math.min(1, ax / 1600));
      const turns = 1.35;
      const r0 = Math.min(HW, HH) * 0.44, r1 = Math.min(HW, HH) * 0.07;
      const ang = u * Math.PI * 2 * turns - Math.PI / 2;
      const rad = r0 + (r1 - r0) * u;
      return [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.86];
    };
    hs = Array.from({ length: n }, (_, i) => {
      const u = .08 + (i / (n - 1)) * .82 + rnd(-.04, .04);
      const [x, y] = artToHeroH(u * 1600, 0);
      return { x, y, r: rnd(1.1, 2.2), p: rnd(0, 6.28), s: rnd(.5, 1.4), d: .15 + i / n * 1.3, hue: Math.random() < .28 ? "255,210,140" : "255,232,190" };
    });
  };
  layout(); addEventListener("resize", layout);
  const star = (x, y, r, a, rgb, bloom) => {
    // emberfly: soft orb + a faint rune tick, not a stock four-point twinkle
    glow(c2, rgb, x, y, r * bloom, a * .6);
    c2.globalAlpha = a;
    const g = c2.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, `rgba(${rgb},1)`);
    g.addColorStop(.45, `rgba(${rgb},.55)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c2.fillStyle = g;
    c2.beginPath(); c2.arc(x, y, r * 4, 0, 6.283); c2.fill();
    c2.globalAlpha = a * .7; c2.strokeStyle = `rgba(${rgb},.85)`; c2.lineWidth = .7;
    c2.beginPath(); c2.moveTo(x, y - r * 2.2); c2.lineTo(x, y + r * 1.2); c2.stroke();
    c2.globalAlpha = 1;
  };
  const drawStars = t => {
    if (!hVis) return;
    const s = (t - T0) / 1000;
    c2.clearRect(0, 0, HW, HH); c2.globalCompositeOperation = "lighter";
    for (const h of hs) {
      const ign = reduce ? 1 : ease((s - h.d) / .5), flash = reduce ? 0 : Math.max(0, 1 - Math.abs(s - h.d - .35) * 3);
      if (ign <= 0) continue;
      const tw = .65 + .35 * Math.sin(t / 1000 * h.s + h.p);
      star(h.x, h.y - scrollY * .06, h.r * (1 + flash * .8), Math.min(1, (.5 + .5 * tw) * ign + flash * .4), h.hue, 9 + flash * 10);
    }
    c2.globalCompositeOperation = "source-over";
  };
  if (reduce) drawStars(T0 + 1e5); else jobs.add(drawStars);

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
  // r21) living trail: embers climb a spiral through the cosmic portal (motion kept, reintegrated)
  const tw = $(".hero__world", hero);
  if (tw) {
    const tc = document.createElement("canvas");
    tc.className = "lq-trailcv";
    tc.setAttribute("aria-hidden", "true");
    tw.appendChild(tc);
    const tx = tc.getContext("2d");
    let TW = 0, TH = 0, embers = [];
    const trailAt = (u) => {
      // r21: the same climbing motion, spiraling through the cosmic portal
      const cx = TW * 0.5, cy = TH * 0.45;
      const turns = 1.35;
      const r0 = Math.min(TW, TH) * 0.44, r1 = Math.min(TW, TH) * 0.07;
      const ang = u * Math.PI * 2 * turns - Math.PI / 2;
      const rad = r0 + (r1 - r0) * u;
      return [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.86];
    };
    const layoutT = () => {
      const r = hero.getBoundingClientRect();
      TW = r.width; TH = r.height;
      tc.width = TW * DPR; tc.height = TH * DPR;
      tx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = small ? 36 : 64;
      embers = Array.from({ length: n }, (_, i) => ({
        u: (i / n) * .85, s: rnd(.35, 1), p: rnd(0, 6.28), w: rnd(.8, 2.2)
      }));
    };
    layoutT(); addEventListener("resize", layoutT);
    const drawTrail = (t) => {
      if (!hVis) return;
      const s = (t - T0) / 1000;
      tx.clearRect(0, 0, TW, TH);
      tx.globalCompositeOperation = "lighter";
      // glowing ribbon along the path, igniting over ~4s
      const lit = reduce ? 1 : Math.min(1, Math.max(0, (s - .4) / 4.2));
      tx.lineCap = "round";
      tx.lineJoin = "round";
      const steps = 48;
      for (let i = 1; i <= steps * lit; i++) {
        const u0 = (i - 1) / steps, u1 = i / steps;
        const a = trailAt(u0), b = trailAt(u1);
        const glow = .25 + .75 * (i / steps);
        tx.strokeStyle = `rgba(255, 214, 150, ${.18 * glow})`;
        tx.lineWidth = (small ? 7 : 11) * glow;
        tx.beginPath(); tx.moveTo(a[0], a[1]); tx.lineTo(b[0], b[1]); tx.stroke();
        tx.strokeStyle = `rgba(255, 236, 200, ${.55 * glow})`;
        tx.lineWidth = (small ? 1.6 : 2.2);
        tx.beginPath(); tx.moveTo(a[0], a[1]); tx.lineTo(b[0], b[1]); tx.stroke();
      }
      for (const e of embers) {
        const uu = (e.u + (reduce ? 0 : (s * .035 * e.s) % .9));
        if (uu > lit + .02) continue;
        const [x, y] = trailAt(uu);
        const twk = .55 + .45 * Math.sin(t / 400 * e.s + e.p);
        const rad = e.w * (1.2 + twk);
        const g = tx.createRadialGradient(x, y, 0, x, y, rad * 8);
        g.addColorStop(0, `rgba(255,230,180,${.7 * twk})`);
        g.addColorStop(1, "rgba(255,180,80,0)");
        tx.fillStyle = g;
        tx.beginPath(); tx.arc(x, y - (reduce ? 0 : s * 1.4 * e.s % 10), rad * 6, 0, 6.283); tx.fill();
      }
      tx.globalCompositeOperation = "source-over";
    };
    if (reduce) drawTrail(T0 + 1e5); else jobs.add(drawTrail);
  }

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
  // 5) the title catches the light every few seconds
  const ht = $(".ht", hero);
  if (ht && !reduce) setInterval(() => { if (hidden || !hVis) return; replay(ht, "is-sweep"); }, 6500);

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
  // 6) level-up beat on the character sheet the first time it is on screen
  if (!reduce) {
    const sh = $(".sheet"); let fired = false;
    if (sh) new IntersectionObserver((e, o) => {
      if (fired || e[0].intersectionRatio < .5) return; fired = true; o.disconnect();
      setTimeout(() => {
        replay(sh, "lq-flare");
        const cr = $(".sheet__crest", sh) || sh, r = cr.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        burst(cx, cy, "#ffd98a", small ? 26 : 40, small ? 110 : 160);
        setTimeout(() => burst(cx, cy, "#8fd2ee", small ? 12 : 18, small ? 70 : 100), 140);
        const up = document.createElement("div"); up.className = "lq-bigup"; up.setAttribute("aria-hidden", "true");
        up.innerHTML = "<b>Level up</b><small>Cooking · demo</small>";
        const sheetEl = document.querySelector(".sheet") || sh;
        const rr = sheetEl.getBoundingClientRect();
        up.style.setProperty("--lq-x", (rr.left + rr.width / 2) + "px");
        up.style.setProperty("--lq-b", Math.max(16, innerHeight - rr.top + 14) + "px");
        document.body.append(up);
        setTimeout(() => up.remove(), 2700);
      }, 350);
    }, { threshold: [0, .5, 1] }).observe(sh);
  }
}

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- section ambience: drifting arcane fog and a slow rune circle behind every screen ---------- */
const secs = $$("main > section:not(.hero)");
secs.forEach(s => { const fx = document.createElement("div"); fx.className = "sec-fx"; fx.setAttribute("aria-hidden", "true"); fx.innerHTML = "<i></i><i></i><i></i>"; s.prepend(fx); });
if (!reduce) {
  let sq = 0;
  const parSec = () => {
    sq = 0; const H = innerHeight;
    secs.forEach(s => { if (!s.classList.contains("lq-live")) return; const r = s.getBoundingClientRect(), fx = s.firstElementChild; if (fx && fx.classList.contains("sec-fx")) fx.style.transform = `translate3d(0,${((r.top + r.height / 2 - H / 2) * -.18).toFixed(1)}px,0)`; });
  };
  addEventListener("scroll", () => { if (!sq) sq = requestAnimationFrame(parSec); }, { passive: true });
}



await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- character sheet: XP pops, level-up bursts ---------- */
const sheet = $("#sheetSkills");
if (sheet) {
  const feedXp = () => { const x = $("#feedItem .feed__xp"); return x ? x.textContent : "+XP"; };
  new MutationObserver(ms => ms.forEach(m => {
    const row = m.target;
    if (m.type === "attributes" && row.classList.contains("srow") && row.classList.contains("is-hit")) {
      const cr = $(".crest", row), r = cr.getBoundingClientRect(), col = getComputedStyle(row.querySelector(".bar")).getPropertyValue("--c").trim() || "#f8dfa8";
      const tag = document.createElement("span"); tag.className = "lq-xp lq-xp--crest"; tag.textContent = feedXp();
      // the chip rises off the skill's crest, never over the hours, bar or level text
      if (cr) cr.append(tag); else row.append(tag);
      const rr = (cr || row).getBoundingClientRect();
      if (rr.width) burst(rr.left + rr.width / 2, rr.top + rr.height / 2, col, 10, 34);
    }
  })).observe(sheet, { subtree: true, attributes: true, attributeFilter: ["class"] });
  const lastL = new Map();
  new MutationObserver(() => $$("[data-l]", sheet).forEach(b => {
    const v = +b.textContent, old = lastL.get(b);
    if (old && v > old) {
      const row = b.closest(".srow"), up = document.createElement("span");
      up.className = "lq-lvlup lq-lvlup--crest"; up.textContent = "Lv " + v; ($(".crest", row) || row).append(up);
      const r = row.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, "#ffd98a", 26, 90);
    }
    lastL.set(b, v);
  })).observe(sheet, { subtree: true, childList: true, characterData: true });
}

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- skill tree: click blooms ---------- */
const treeEl = $("#tree");
if (treeEl) treeEl.addEventListener("click", e => {
  const b0 = e.target.closest("button.tn"); if (!b0) return;
  const b = $(`button.tn[data-uid="${b0.dataset.uid}"]`, treeEl) || b0;
  const cr = $(".tn__sock", b), r = (cr || b).getBoundingClientRect();
  const col = getComputedStyle(treeEl).getPropertyValue("--c").trim() || "#f8dfa8";
  burst(r.left + r.width / 2, r.top + r.height / 2, col, 18, 64);
  replay(b, "is-bloom");
});

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- flagships: live watch, toast, glasses HUD scan ---------- */
const whenEl = (sel, fn) => { const el = $(sel); if (el) return fn(el); const mo = new MutationObserver(() => { const e2 = $(sel); if (e2) { mo.disconnect(); fn(e2); } }); mo.observe(document.body, { childList: true, subtree: true }); };
whenEl(".watch-svg", w => {
  const hr = $(".watch-hr", w), stage = w.closest(".device__stage");
  let base = 148;
  if (!reduce && hr) setInterval(() => { if (!hidden) hr.textContent = Math.round(base + Math.sin(Date.now() / 2400) * 5 + rnd(-1.5, 1.5)); }, 900);
  if (stage && !reduce) {
    const toast = document.createElement("div"); toast.className = "lq-toast"; toast.setAttribute("aria-hidden", "true"); stage.append(toast);
    const msgs = ["+1 min · Running › Trail", "Heart zone 2–3 · agrees", "+1 min · Running › Trail", "Cadence 164 · agrees"];
    let i = 0;
    const show = () => { if (hidden) return; toast.innerHTML = `<i></i>${msgs[i++ % msgs.length]} <span style="color:var(--dim)">· demo</span>`; replay(toast, "is-on"); };
    setTimeout(show, 1200); setInterval(show, 4600);
  }
});
whenEl(".glasses-svg", g => {
  const hud = $("#glassesHud", g); if (!hud || reduce) return;
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  hud.append(mk("rect", { class: "lq-scan", x: 336, y: 118, width: 88, height: 1.6, rx: .8, fill: "#66d9c6" }));
  hud.append(mk("rect", { x: 352, y: 176, width: 56, height: 2, rx: 1, fill: "#66d9c6", opacity: ".2" }));
  hud.append(mk("rect", { class: "lq-hudbar", x: 352, y: 176, width: 56, height: 2, rx: 1, fill: "#66d9c6" }));
  hud.append(mk("path", { class: "lq-ret", d: "M338 122v-6h8 M422 122v-6h-8 M338 172v6h8 M422 172v6h-8", fill: "none", stroke: "#66d9c6", "stroke-width": "1.2" }));
});

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- mastery: prestige colours cycle while in view ---------- */
const tiers = $("#tiers");
if (tiers && !reduce) {
  let user = false, vis = false, i = 0;
  tiers.addEventListener("pointerdown", () => user = true, { once: true });
  tiers.addEventListener("keydown", () => user = true, { once: true });
  new IntersectionObserver(e => vis = e[0].isIntersecting, { threshold: .3 }).observe(tiers);
  setInterval(() => {
    if (user || !vis || hidden) return;
    const all = $$(".tier", tiers); if (!all.length) return;
    i = (i + 1) % all.length; all[i].click();
    const r = $("#masterCrest").getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, getComputedStyle(all[i]).getPropertyValue("--t").trim() || "#f6c35e", 12, 50);
  }, 2400);
}

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- 3D tilt (badges, profile card) ---------- */
const tilt = (el, max = 12) => {
  if (reduce || coarse) return;
  let raf = 0, ev = null;
  el.addEventListener("pointermove", e => { ev = e; if (raf) return; raf = requestAnimationFrame(() => {
    raf = 0; const r = el.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width, py = (ev.clientY - r.top) / r.height;
    el.classList.add("is-tilt"); el.style.transitionDelay = "0s";
    el.style.setProperty("--ry", ((px - .5) * max * 2).toFixed(2) + "deg");
    el.style.setProperty("--rx", ((.5 - py) * max * 2).toFixed(2) + "deg");
    el.style.setProperty("--mx", (120 - px * 180).toFixed(1) + "%");
  }); });
  el.addEventListener("pointerleave", () => { el.classList.remove("is-tilt"); el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); el.style.removeProperty("--mx"); });
};
whenEl("#badges .badge", () => {
  $$("#badges .badge").forEach(b => {
    tilt(b, 13);
    if (/legendary|mythic/.test(b.className) && !reduce) {
      const em = $("svg.emblem", b), oy = em ? em.offsetTop + em.offsetHeight / 2 : 72;
      b.insertAdjacentHTML("afterbegin", `<span class="lq-orbit" style="--oy:${oy}px" aria-hidden="true"><i></i><i></i></span><span class="lq-orbit o2" style="--oy:${oy}px" aria-hidden="true"><i></i></span>`);
    }
  });
});
const pc = $("#pcard"); if (pc) tilt(pc, 6);

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- touch: badges tilt as they cross the screen, plus device tilt where no prompt is needed ---------- */
if (coarse && !reduce) whenEl("#badges .badge", () => {
  const bs = $$("#badges .badge");
  let gx = 0, gy = 0, queued = 0;
  const paint = () => {
    queued = 0;
    const H = innerHeight;
    bs.forEach((b, i) => {
      if (!b.classList.contains("is-in")) return;
      const r = b.getBoundingClientRect();
      if (r.bottom < -40 || r.top > H + 40) { b.classList.remove("is-tilt"); return; }
      const p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) / H - .5) * 2)); // -1 top .. 1 bottom
      const side = (i % 2 ? 1 : -1);
      b.classList.add("is-tilt"); b.style.transitionDelay = "0s";
      b.style.setProperty("--rx", (p * 14 + gy).toFixed(2) + "deg");
      b.style.setProperty("--ry", (side * p * -9 + gx).toFixed(2) + "deg");
      b.style.setProperty("--mx", (30 + p * 70 - gx * 3).toFixed(1) + "%");
    });
  };
  const q = () => { if (!queued) queued = requestAnimationFrame(paint); };
  addEventListener("scroll", q, { passive: true }); addEventListener("resize", q); q();
  // Android and most non-iOS browsers fire deviceorientation without a permission prompt.
  // iOS needs requestPermission(); we never ask, so iOS stays scroll-only.
  if ("DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function") {
    let base = null;
    addEventListener("deviceorientation", e => {
      if (e.beta == null || e.gamma == null) return;
      if (!base) base = { b: e.beta, g: e.gamma };
      gx = Math.max(-10, Math.min(10, (e.gamma - base.g) * .5));
      gy = Math.max(-10, Math.min(10, -(e.beta - base.b) * .4));
      q();
    }, { passive: true });
  }
});

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- counters count up when seen ---------- */
const countUp = el => {
  const txt = el.textContent, m = txt.match(/[\d,]+/); if (!m || reduce) return;
  const target = +m[0].replace(/,/g, ""), pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length), t0 = performance.now(), D = 1400;
  let mine = null;
  const step = t => { if (mine !== null && el.textContent !== mine) return; const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = mine = pre + Math.round(target * e).toLocaleString("en-US") + post; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cio.unobserve(e.target); countUp(e.target); } }), { threshold: .6 });
$$(".pcard__stats strong, .hero__facts strong").forEach(el => { if (/\d/.test(el.textContent) && !el.closest(".hero")) cio.observe(el); });

/* collection cards mark themselves in when seen (for spine and recipe pops) */
const kio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { kio.unobserve(e.target); e.target.classList.add("is-in"); } }), { threshold: .2 });
$$(".col-card").forEach(c => kio.observe(c));

await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* ---------- loot: light beams on legendary and mythic drops, achievement toasts ---------- */
whenEl("#badges .badge", () => {
  $$("#badges .badge--legendary, #badges .badge--mythic").forEach(b => { if (!$(".lq-beam", b)) b.insertAdjacentHTML("afterbegin", '<span class="lq-beam" aria-hidden="true"></span>'); });
  const host = $("#rewards .wrap"), sec = $("#rewards");
  if (!host || reduce) return;
  const toast = document.createElement("div"); toast.className = "lq-ach"; toast.setAttribute("aria-hidden", "true"); ($("#rewards .ach-slot") || host).append(toast);
  const list = $$("#badges .badge"); let i = 0;
  setInterval(() => {
    if (hidden || !sec.classList.contains("lq-live")) return;
    const b = list[i++ % list.length], em = $("svg.emblem", b), r = getComputedStyle(b).getPropertyValue("--r");
    toast.style.setProperty("--r", r);
    toast.innerHTML = `${em ? em.outerHTML : ""}<div><b>Achievement unlocked</b><strong>${$("h3", b).textContent}</strong><small>Demo preview</small></div>`;
    replay(toast, "is-on");
    const br = b.getBoundingClientRect(); if (br.top < innerHeight && br.bottom > 0) burst(br.left + br.width / 2, br.top + br.height * .3, r.trim() || "#f0b95e", 14, 70);
  }, 5200);

});
await new Promise(r => (window.scheduler && scheduler.yield) ? scheduler.yield().then(r) : setTimeout(r, 0));
/* r22: local starfields woven into inner portal heroes (added; home sky untouched) */
if (!reduce) {
  $$(".phw-stars").forEach(cv => {
    const host = cv.closest(".page-hero") || cv.parentElement;
    const ctx = cv.getContext("2d");
    if (!ctx || !host) return;
    let W = 0, H = 0, stars = [], shoots = [], next = 0;
    const layout = () => {
      const r = host.getBoundingClientRect();
      W = Math.max(2, r.width); H = Math.max(2, r.height);
      const sd = Math.min(DPR, 1.5);
      cv.width = W * sd; cv.height = H * sd;
      ctx.setTransform(sd, 0, 0, sd, 0, 0);
      const n = small ? 56 : 120;
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: rnd(.45, 1.7), p: rnd(0, 6.28), s: rnd(.5, 1.8),
        c: Math.random() < .22 ? "200,220,255" : "255,236,200"
      }));
    };
    layout(); addEventListener("resize", layout);
    cv.classList.add("is-on");
    let vis = true;
    new IntersectionObserver(e => vis = e[0].isIntersecting).observe(host);
    jobs.add((t, dt) => {
      if (!vis) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const s of stars) {
        const tw = .4 + .6 * Math.sin(t / 1000 * s.s + s.p);
        ctx.fillStyle = `rgba(${s.c},${.25 + .65 * tw})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (.7 + .4 * tw), 0, 6.283); ctx.fill();
        if (s.r > 1.2 && tw > .88) {
          ctx.fillStyle = `rgba(${s.c},.2)`;
          ctx.fillRect(s.x - 4, s.y - .4, 8, .8);
          ctx.fillRect(s.x - .4, s.y - 4, .8, 8);
        }
      }
      if (t > next) {
        next = t + rnd(1600, 4200);
        const fromLeft = Math.random() < .5, sp = rnd(.6, 1);
        shoots.push({ x: fromLeft ? rnd(-20, W * .4) : rnd(W * .6, W + 20), y: rnd(0, H * .45), vx: (fromLeft ? 1 : -1) * sp, vy: sp * .4, life: 0, max: rnd(700, 1200) });
      }
      shoots = shoots.filter(s => s.life < s.max);
      for (const s of shoots) {
        s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
        const k = Math.sin(Math.PI * s.life / s.max), len = 90;
        const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * len, s.y - s.vy * len);
        g.addColorStop(0, `rgba(255,246,220,${.9 * k})`); g.addColorStop(1, "rgba(255,200,140,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * len, s.y - s.vy * len); ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    });
  });
}

/* pause every CSS loop in sections that are off screen */
document.documentElement.classList.add("lq-m");
// finer gates on top of the per-section ones app.js sets up
if (window.LQGate) $$(".col-card,.device,.pcard,.master,.tree-demo,.prestige,.sheet,.hero__sigil").forEach(window.LQGate);
};
const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "motion.css";
css.onload = () => requestAnimationFrame(() => setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 1)))(start, { timeout: 1000 }), 0)); document.head.append(css);
})();

/* r14: living scenes — tree grows, ladder ignites, once, when they enter view */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const once = (el, cls) => {
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { el.classList.add(cls); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
  };
  once(document.getElementById("play"), "is-growing");
  once(document.querySelector(".ladder10, #tiers"), "is-lit");
})();

/* r14: start hero-art drift only after load, so late CSS cannot retrigger LCP */
addEventListener("load", () => {
  requestAnimationFrame(() => {
    document.querySelectorAll(".page-hero__art").forEach(el => el.classList.add("is-live"));
  });
});
