/* LifeQuest habits mini-demo. Local only, demo data. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const board = $("#habBoard");
if (!board) return;
const HABITS = [
  { n: "Make the bed", xp: 5, done: false },
  { n: "A short stretch after waking", xp: 8, done: false },
  { n: "Write one line in the skill log", xp: 10, done: true },
  { n: "A 20-minute walk or easy run", xp: 15, done: false },
  { n: "Cook dinner instead of ordering", xp: 15, done: false },
  { n: "Screens down 30 minutes before bed", xp: 10, done: false }
];
const TASKS = [
  { n: "Answer two lingering messages", xp: 8, done: false },
  { n: "Prep tomorrow's lunch", xp: 12, done: false },
  { n: "Book the dentist, finally", xp: 10, done: false }
];
let xp = 40;
const xpEl = $("#habXP");
const paintXP = (add) => {
  const from = xp; xp += add;
  if (reduce || !add) { xpEl.textContent = xp; return; }
  const t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / 420);
    xpEl.textContent = Math.round(from + (xp - from) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const row = (item, i, kind) => `<li class="hab-item${item.done ? " is-done" : ""}">
  <button type="button" class="chk" data-kind="${kind}" data-i="${i}" aria-pressed="${item.done}" aria-label="${item.done ? "Undo" : "Check off"} ${item.n}">${item.done ? "✓" : ""}</button>
  <span class="hab-item__name">${item.n}</span>
  <span class="hab-item__xp">+${item.xp} XP</span>
</li>`;
const list = (id, items, kind) => { const el = $(id); if (el) el.innerHTML = items.map((x, i) => row(x, i, kind)).join(""); };
list("#habHabits", HABITS, "h");
list("#habTasks", TASKS, "t");
paintXP(0);
board.addEventListener("click", e => {
  const b = e.target.closest(".chk"); if (!b) return;
  const arr = b.dataset.kind === "h" ? HABITS : TASKS;
  const item = arr[+b.dataset.i];
  item.done = !item.done;
  paintXP(item.done ? item.xp : -item.xp);
  list(b.dataset.kind === "h" ? "#habHabits" : "#habTasks", arr, b.dataset.kind);
});
const tog = $("#habDayTog"), slots = $("#habSlots");
if (tog && slots) {
  tog.addEventListener("click", () => {
    const on = tog.getAttribute("aria-pressed") !== "true";
    tog.setAttribute("aria-pressed", String(on));
    tog.textContent = on ? "Optional day organizer · on" : "Optional day organizer · off";
    slots.hidden = !on;
  });
}
})();
