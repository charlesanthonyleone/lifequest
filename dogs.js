(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $("#dogTree");
  if (!stage) return;
  const card = $("#dogCard");
  const meter = $("#relFill");
  const meterVal = $("#relVal");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TREE = {
    id: "root", n: "Demo dog", kind: "root",
    blurb: "A sample profile, not a real animal. Hours and the relationship meter are illustrative. Accounts follow age tiers, designed for COPPA compliance.",
    hours: 0,
    kids: [
      { id: "listen", n: "Listening", hours: 86, blurb: "Attending to a cue when the world is quiet, then when it isn't. Grows from short holds into reliable attention.", kids: [
        { id: "name", n: "Name response", hours: 24, blurb: "Turning toward a name in a calm room, then with a mild distraction." },
        { id: "watch", n: "Watch me", hours: 18, blurb: "Holding eye contact on a cue, on a walk and at a threshold." }
      ]},
      { id: "commands", n: "Following commands", hours: 140, blurb: "The ordinary cues, each one a branch you can take as deep as the work goes.", kids: [
        { id: "sit", n: "Sit", hours: 62, blurb: "Sit starts as a single cue and becomes a whole tree: sit at a distance, sit at a door, sit while a ball rolls past.", kids: [
          { id: "sit-stay", n: "Sit-stay", hours: 22, blurb: "Holding a sit while you step back, then walk a loop." },
          { id: "sit-dist", n: "Sit at a distance", hours: 11, blurb: "The cue lands from further away, still a sit." }
        ]},
        { id: "spin", n: "Spin", hours: 28, blurb: "A trick that grows its own branch: a single spin, then a tight spin, then a spin into a sit.", kids: [
          { id: "spin-tight", n: "Tight spin", hours: 9, blurb: "A compact turn on the same spot." },
          { id: "spin-sit", n: "Spin into sit", hours: 6, blurb: "The trick closes on a sit, on cue." }
        ]}
      ]},
      { id: "recall", n: "Recall", hours: 70, blurb: "Coming back when called. The high-stress branch is the one that matters on a busy path.", kids: [
        { id: "recall-calm", n: "Calm recall", hours: 30, blurb: "A come-back in a quiet yard or an empty field." },
        { id: "recall-stress", n: "Recall under pressure", hours: 16, blurb: "A come-back when something else is pulling attention. Demo sessions only; this is not a guarantee." }
      ]},
      { id: "tricks", n: "Tricks", hours: 44, blurb: "Play for its own sake, logged as honestly as the work.", kids: [
        { id: "bow", n: "Bow", hours: 8, blurb: "A play bow on a cue." },
        { id: "target", n: "Target", hours: 14, blurb: "A nose or paw to a mark." }
      ]},
      { id: "work", n: "Work", hours: 120, blurb: "Working breeds need a job. This tree is the job: scent, patrol, handler focus. Shown here on a Belgian Malinois demo profile, as a shape, not a promise about any one dog.", kids: [
        { id: "scent", n: "Scent work", hours: 48, blurb: "Finding a hidden article, then a longer search line." },
        { id: "patrol", n: "Patrol", hours: 36, blurb: "A steady pattern alongside a handler on a known route." },
        { id: "focus", n: "Handler focus", hours: 22, blurb: "Staying in work when the environment gets loud." }
      ]}
    ]
  };

  const byId = {};
  const walk = (n, parent = null) => { n.parent = parent; byId[n.id] = n; (n.kids || []).forEach(k => walk(k, n)); n.tot = (n.hours || 0) + (n.kids || []).reduce((s, k) => s + k.tot, 0); };
  walk(TREE);
  let selected = TREE;
  let rel = 62;
  const open = new Set(["root", "commands", "sit", "spin", "recall", "work"]);

  const nodeBtn = (n, depth) => {
    const has = n.kids && n.kids.length;
    const expanded = open.has(n.id);
    return `<div class="dnode${n === selected ? " is-sel" : ""}${n.kind === "root" ? " is-root" : ""}" style="--d:${depth}">
      <button type="button" class="dnode__btn" data-id="${n.id}" aria-current="${n === selected ? "true" : "false"}"${has ? ` aria-expanded="${expanded}"` : ""}>
        <span class="dnode__dot" aria-hidden="true"></span>
        <span class="dnode__name">${n.n}</span>
        <span class="dnode__h">${n.tot} h</span>
        ${has ? `<span class="dnode__pip">${expanded ? "−" : "+"}</span>` : ""}
      </button>
      ${has && expanded ? `<div class="dnode__kids">${n.kids.map(k => nodeBtn(k, depth + 1)).join("")}</div>` : ""}
    </div>`;
  };

  const paintMeter = () => {
    if (meter) meter.style.width = rel + "%";
    if (meterVal) meterVal.textContent = rel + "%";
  };

  const paintCard = () => {
    const n = selected;
    const path = [];
    for (let x = n; x; x = x.parent) path.unshift(x.n);
    if (!card) return;
    card.innerHTML = `
      <p class="dog-card__path">${path.join(" · ")}</p>
      <h3>${n.n}</h3>
      <p class="dog-card__hours"><strong>${n.tot}</strong> verified hours in this demo</p>
      <p>${n.blurb}</p>
      <p class="fine">Inputs, when they exist: a biometric collar, and the glasses camera watching behaviour — planned, not live. This preview stores nothing.</p>
      <button type="button" class="gbtn gbtn--primary" id="dogLesson"><span>Log a demo lesson</span></button>`;
    const b = $("#dogLesson", card);
    if (b) b.addEventListener("click", () => {
      rel = Math.min(100, rel + (reduce ? 6 : 4));
      paintMeter();
      b.disabled = true;
      b.querySelector("span").textContent = "Logged · demo only";
    });
  };

  const paint = (tree = true) => { if (tree) stage.innerHTML = nodeBtn(TREE, 0); paintCard(); paintMeter(); };
  stage.addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]"); if (!b) return;
    const n = byId[b.dataset.id]; if (!n) return;
    if (n.kids && n.kids.length && selected === n) {
      if (open.has(n.id)) open.delete(n.id); else open.add(n.id);
    } else if (n.kids && n.kids.length) {
      open.add(n.id);
    }
    selected = n;
    paint();
  });
  // First paint is already in the HTML so hydration cannot shift the tree.
  if (stage.querySelector(".dnode")) paint(false); else paint();
})();
