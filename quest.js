/* LifeQuest quest box: curated local pool, no API. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const RULES = [
  ["public", "only public places"],
  ["digital", "only digital"],
  ["wow", "only WoW Forever"],
  ["running", "only running"],
  ["cooking", "only cooking"]
];
const POOL = [
  { t: "Cook a soup from whatever is already in the kitchen", why: "A low-stakes way to enjoy cooking more deeply without a shop run.", skill: "Cooking", kind: "Enjoy more deeply", diff: "Easy", style: "Relaxer", tags: ["cooking"] },
  { t: "Write down one family recipe exactly as you make it", why: "Turns a habit into a collection item, and it's done in a single evening.", skill: "Cooking", kind: "Enjoy more deeply", diff: "Easy", style: "Completionist", tags: ["cooking"] },
  { t: "Bake a loaf you've never tried, and log the probe temperature", why: "A slightly harder cook, judged by the thermometer you already own.", skill: "Cooking", kind: "Improve it", diff: "Moderate", style: "Competitor", tags: ["cooking"] },
  { t: "Plate tonight's dinner as if it were going on a menu", why: "Same meal, more attention. Photo is evidence, not a performance.", skill: "Cooking", kind: "Improve it", diff: "Easy", style: "Explorer", tags: ["cooking"] },
  { t: "Run an easy 20 minutes on a public path you already know", why: "A guaranteed win after a missed day. No streak talk.", skill: "Running", kind: "Improve it", diff: "Easy", style: "Relaxer", tags: ["running", "public"] },
  { t: "Find a new public loop and jog it once, slowly", why: "Explorer energy, still easy: one new route, no pace target.", skill: "Running", kind: "Enjoy more deeply", diff: "Easy", style: "Explorer", tags: ["running", "public"] },
  { t: "Run a measured kilometre and try to beat your last one", why: "A clean competitor quest, verified by the watch you already wear.", skill: "Running", kind: "Improve it", diff: "Moderate", style: "Competitor", tags: ["running", "public"] },
  { t: "Walk the last half of a usual run and call it complete", why: "After a hard week, finishing is the quest. Backing off is by design.", skill: "Running", kind: "Improve it", diff: "Easy", style: "Relaxer", tags: ["running", "public"] },
  { t: "Catch 10 fish in WoW Forever and log them with the add-on", why: "The add-on feeds the Fishing life skill as well as WoW Forever.", skill: "WoW Forever", kind: "Improve it", diff: "Easy", style: "Completionist", tags: ["wow", "digital"] },
  { t: "Cook ten inn meals in WoW Forever", why: "In-game cooking raises WoW Forever, Video Games, and Cooking.", skill: "WoW Forever", kind: "Enjoy more deeply", diff: "Easy", style: "Relaxer", tags: ["wow", "digital", "cooking"] },
  { t: "Clear one old quest log in a zone you usually skip", why: "Easter-egg hunting in a place you've been running past for years.", skill: "WoW Forever", kind: "Enjoy more deeply", diff: "Moderate", style: "Easter-egg hunter", tags: ["wow", "digital"] },
  { t: "Finish a dungeon you've never queued for", why: "A slightly sharper WoW night, still contained to one session.", skill: "WoW Forever", kind: "Improve it", diff: "Moderate", style: "Explorer", tags: ["wow", "digital"] },
  { t: "Beat a personal raid or mythic goal you already wrote down", why: "Competitor play, on your terms, in a digital-only evening.", skill: "WoW Forever", kind: "Improve it", diff: "Hard", style: "Competitor", tags: ["wow", "digital"] },
  { t: "Tidy one digital folder and leave a note about what you kept", why: "A small, finishable digital task that still feels like a win.", skill: "Coding", kind: "Improve it", diff: "Easy", style: "Completionist", tags: ["digital"] },
  { t: "Spend 25 focused minutes on a side project, then stop", why: "Improve the skill without turning the night into a binge.", skill: "Coding", kind: "Improve it", diff: "Easy", style: "Relaxer", tags: ["digital"] },
  { t: "Find one hidden setting or shortcut you didn't know you had", why: "A tiny explorer quest, entirely on a screen you already use.", skill: "Coding", kind: "Enjoy more deeply", diff: "Easy", style: "Easter-egg hunter", tags: ["digital"] },
  { t: "Read in a public park or library for one sitting", why: "Public place, no gear, easy to finish. Log the session as usual.", skill: "Reading", kind: "Enjoy more deeply", diff: "Easy", style: "Relaxer", tags: ["public"] },
  { t: "Walk a public trail you've never taken and take no meetings on it", why: "A simple outing, judged by the path, not by pace.", skill: "Hiking", kind: "Enjoy more deeply", diff: "Easy", style: "Explorer", tags: ["public"] },
  { t: "Photograph five public signs or plaques on a familiar block", why: "Easter-egg hunting in the neighbourhood, no private addresses.", skill: "Art", kind: "Enjoy more deeply", diff: "Easy", style: "Easter-egg hunter", tags: ["public"] },
  { t: "Attend a public rec run and finish at your own pace", why: "Community, still optional. Showing up is the completion.", skill: "Running", kind: "Enjoy more deeply", diff: "Moderate", style: "Completionist", tags: ["running", "public"] },
  { t: "Try one new spice in a meal you already know how to cook", why: "A small cooking experiment that doesn't risk dinner.", skill: "Cooking", kind: "Improve it", diff: "Easy", style: "Explorer", tags: ["cooking"] },
  { t: "Do a recovery shake-out walk instead of a planned hard run", why: "The anti-burnout quest: the easy win is the point, not a cop-out.", skill: "Running", kind: "Improve it", diff: "Easy", style: "Relaxer", tags: ["running", "public"] },
  { t: "List three WoW Forever recipes you can already cook and make one", why: "Completionist energy, digital only, and it still feeds Cooking.", skill: "WoW Forever", kind: "Enjoy more deeply", diff: "Easy", style: "Completionist", tags: ["wow", "digital", "cooking"] },
  { t: "Ship a tiny digital change and stop at the first green test", why: "Improve coding by finishing something small, then walking away.", skill: "Coding", kind: "Improve it", diff: "Moderate", style: "Competitor", tags: ["digital"] }
];

const bind = (box) => {
  const chips = $("#qboxChips", box) || box.querySelector(".qbox__chips");
  const stage = $("#qboxStage", box) || box.querySelector(".qbox__stage");
  const gen = $("#qboxGen", box) || box.querySelector("[data-gen]");
  const reroll = $("#qboxReroll", box) || box.querySelector("[data-reroll]");
  const note = $("#qboxText", box) || box.querySelector("[data-rule-text]");
  if (!chips || !stage || !gen || !reroll) return;
  let last = -1;
  const selected = () => $$(".qchip[aria-pressed='true']", chips).map(b => b.dataset.rule);
  const matches = () => {
    const rules = selected();
    return POOL.map((q, i) => ({ q, i })).filter(({ q }) => rules.every(r => q.tags.includes(r)));
  };
  const render = (q) => {
    const custom = (note && note.value.trim()) ? note.value.trim() : "";
    stage.innerHTML = `<article class="qcard">
      <div class="qcard__top">
        <span class="tag">${q.kind}</span>
        <span class="tag">${q.diff}</span>
        <span class="tag tag--demo">Demo pool</span>
      </div>
      <h3>${q.t}</h3>
      <p class="qcard__why">${q.why}${custom ? ` Your rule: “${custom.replace(/[<>]/g,"")}.”` : ""}</p>
      <ul class="qcard__meta">
        <li>Skill · ${q.skill}</li>
        <li>Play style · ${q.style}</li>
      </ul>
      <p class="qcard__credit">If this were a live personalized AI quest, it would use Quest Energy. This preview came from a local list. Re-rolls stay free.</p>
    </article>`;
  };
  const pick = () => {
    const pool = matches();
    if (!pool.length) {
      stage.innerHTML = `<p class="qbox__empty">No quests in this preview match every selected rule. Turn one chip off and try again — this is a local list, not a live model.</p>`;
      reroll.disabled = true;
      return;
    }
    let choice = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1) {
      const others = pool.filter(p => p.i !== last);
      choice = others[Math.floor(Math.random() * others.length)];
    }
    last = choice.i;
    render(choice.q);
    reroll.disabled = false;
  };
  chips.addEventListener("click", e => {
    const b = e.target.closest(".qchip"); if (!b) return;
    b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  });
  gen.addEventListener("click", pick);
  reroll.addEventListener("click", () => { if (!reroll.disabled) pick(); });
};

$$(".qbox").forEach(bind);
})();
