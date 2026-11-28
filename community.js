(() => {
  const root = document.getElementById("commMock");
  if (!root) return;
  const voteBtn = root.querySelector("[data-comm-vote]");
  const countEl = root.querySelector("[data-comm-count]");
  const reviewBtn = root.querySelector("[data-comm-review]");
  const status = root.querySelector("[data-comm-status]");
  const nameEl = document.querySelector("[data-comm-name]");
  let votes = 27;
  let voted = false;
  let cooldown = false;
  const render = () => { if (countEl) countEl.textContent = String(votes); };
  render();
  if (voteBtn) voteBtn.addEventListener("click", () => {
    if (voted) return;
    voted = true;
    votes += 1;
    render();
    voteBtn.disabled = true;
    voteBtn.textContent = "You voted in this demo";
    if (nameEl) nameEl.innerHTML = `<s>Bean Juice</s> · leading rename: Coffee`;
    if (status) status.textContent = "Demo only: the count lives in this page. Nothing was sent. If the vote won, the originator — or a later staff review — would apply the name.";
  });
  if (reviewBtn) reviewBtn.addEventListener("click", () => {
    if (cooldown) return;
    cooldown = true;
    reviewBtn.disabled = true;
    reviewBtn.textContent = "In the review queue";
    if (status) status.textContent = "Your request is in the review queue. This preview uses a short cooldown so the button can't be used to spam staff. There is no staff email on this page, and nothing was sent.";
    setTimeout(() => {
      cooldown = false;
      reviewBtn.disabled = false;
      reviewBtn.textContent = "Request staff review";
      if (status) status.textContent = "Cooldown ended in this demo. A real account would wait longer before another request. Still nothing was sent.";
    }, 8000);
  });
})();
