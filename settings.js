(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bind = (root) => {
    const opts = root.querySelector("[data-at-opts]");
    $$("[data-setting]", root).forEach((btn) => {
      const on = () => btn.getAttribute("aria-pressed") === "true";
      const light = root.querySelector("[data-rec-light]");
      const state = root.querySelector(`[data-setting-state="${btn.dataset.setting}"]`);
      const sync = () => {
        const isOn = on();
        btn.textContent = isOn ? "On" : "Off";
        if (state) state.textContent = isOn ? "On" : "Off · default";
        if (btn.dataset.setting === "alltime") {
          if (light) {
            light.classList.toggle("is-live", isOn);
            light.setAttribute("aria-hidden", isOn ? "false" : "true");
            const lab = light.querySelector("span");
            if (lab) lab.textContent = isOn ? "Recording light on" : "Recording light off";
          }
          if (opts) {
            opts.hidden = !isOn;
            opts.setAttribute("data-disabled", isOn ? "false" : "true");
            opts.querySelectorAll("input").forEach((i) => { i.disabled = !isOn; });
          }
        }
      };
      sync();
      btn.addEventListener("click", () => {
        btn.setAttribute("aria-pressed", on() ? "false" : "true");
        sync();
      });
    });
  };
  $$(".settings").forEach(bind);
})();
