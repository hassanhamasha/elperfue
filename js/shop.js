/* =========================================================
   EL PERFUE — SHOP PAGE
   ========================================================= */
(function () {
  const EP = window.EP;
  const P = window.EP_PRODUCTS;
  const F = window.EP_FAMILIES;
  const params = new URLSearchParams(location.search);
  const state = { g: params.get("g") || "", fam: params.get("fam") || "", q: params.get("q") || "" };

  document.getElementById("shopSub").dataset.n = P.length;
  const qInput = document.getElementById("q");
  qInput.value = state.q;

  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9؀-ۿ ]/g, "");

  function matches(p) {
    if (state.g && p.gender !== state.g) return false;
    if (state.fam && p.family !== state.fam) return false;
    if (state.q) {
      const q = norm(state.q);
      const hay = norm([p.id, p.name, p.brand, EP.familyName(p.family),
        ...p.notes.map(n => window.EP_NOTES[n].join(" "))].join(" "));
      return q.split(" ").filter(Boolean).every(w => hay.includes(w));
    }
    return true;
  }

  function renderChips() {
    const all = `<button type="button" class="chip ${!state.fam ? "is-on" : ""}" data-fam="">${EP.t("shop.families")}</button>`;
    document.getElementById("famChips").innerHTML = all + Object.entries(F).map(([k, f]) =>
      `<button type="button" class="chip ${state.fam === k ? "is-on" : ""}" data-fam="${k}" style="--c:${f.color}"><i></i>${EP.L(f)}</button>`).join("");
    document.querySelectorAll("#famChips .chip").forEach(c => c.onclick = () => { state.fam = c.dataset.fam; update(); });
    document.querySelectorAll("#genderSeg button").forEach(b => b.classList.toggle("is-on", b.dataset.g === state.g));
  }

  function renderGrid() {
    const list = P.filter(matches);
    document.getElementById("grid").innerHTML = list.map(EP.productCard).join("");
    document.getElementById("count").textContent = EP.t("shop.count", { n: list.length });
    document.getElementById("empty").hidden = list.length > 0;
    document.querySelector(".wa-ask").href = EP.waLink(EP.t("wa.ask") + " " + state.q);
  }

  function update() {
    renderChips();
    renderGrid();
    const u = new URLSearchParams();
    if (state.g) u.set("g", state.g);
    if (state.fam) u.set("fam", state.fam);
    if (state.q) u.set("q", state.q);
    history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "") + location.hash);
  }

  document.querySelectorAll("#genderSeg button").forEach(b => b.onclick = () => { state.g = b.dataset.g; update(); });
  let deb;
  qInput.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(() => { state.q = qInput.value.trim(); update(); }, 120); });

  EP.onLang(() => {
    document.getElementById("headArt").innerHTML = EP.bottleImg("dark");
    update();
  });
})();
