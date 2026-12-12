/* =========================================================
   EL PERFUE — HOME PAGE
   ========================================================= */
(function () {
  const EP = () => window.EP;
  const P = window.EP_PRODUCTS;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = x => 1 - Math.pow(1 - x, 3);

  document.getElementById("countHim").dataset.n = P.filter(p => p.gender === "m").length;
  document.getElementById("countHer").dataset.n = P.filter(p => p.gender === "f").length;

  /* ---------------- HERO SCENE ----------------
     Real bottle photo in two layers (body + wooden cap). The cap lifts off,
     revealing a metal pump; each press fires a mist plume sideways from the
     nozzle, like a real atomizer. Driven by scroll, and auto-plays on load. */
  const hero = document.getElementById("hero");
  const sticky = hero.querySelector(".hero__sticky");
  const bottleWrap = document.getElementById("heroBottle");
  const floatEl = document.getElementById("heroFloat");
  const notesEl = document.getElementById("heroNotes");
  const canvas = document.getElementById("mist");
  const ctx = canvas.getContext("2d");
  const NOTE_KEYS = ["bergamot", "rose", "oud", "vanilla", "saffron", "musk", "amber"];
  // [distance along the spray, vertical offset] in px for a ~580px tall bottle
  const NOTE_POS = [[150, -55], [250, 35], [320, -120], [410, -20], [215, -175], [480, -95], [345, 95]];
  sticky.appendChild(notesEl);
  notesEl.className = "hero__notes";

  let notes = [], noteLvl = [];
  let progress = 0;
  let capEl, pumpEl, actEl, nozzleEl;

  // frame of the cut-out images: 307 x 596; nozzle sits on the actuator's side
  const PUMP_SVG = `
<svg class="hb-pump" viewBox="0 0 307 596" aria-hidden="true">
  <defs>
    <linearGradient id="hbMetal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5b4626"/><stop offset=".18" stop-color="#b99859"/><stop offset=".38" stop-color="#f4e2b4"/>
      <stop offset=".55" stop-color="#c7a664"/><stop offset=".82" stop-color="#7a5f33"/><stop offset="1" stop-color="#4a3820"/>
    </linearGradient>
    <linearGradient id="hbMetalTop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff1cc"/><stop offset="1" stop-color="#b8975a"/>
    </linearGradient>
  </defs>
  <rect x="111" y="156" width="84" height="18" rx="3" fill="url(#hbMetal)"/>
  <ellipse cx="153" cy="156" rx="42" ry="5" fill="url(#hbMetalTop)"/>
  <rect x="147.5" y="136" width="11" height="22" fill="url(#hbMetal)"/>
  <g class="hb-act">
    <rect x="129" y="98" width="48" height="42" rx="5" fill="url(#hbMetal)"/>
    <ellipse cx="153" cy="98" rx="24" ry="5" fill="url(#hbMetalTop)"/>
    <ellipse cx="153" cy="140" rx="24" ry="3.5" fill="#3a2b16" opacity=".55"/>
    <ellipse cx="131.6" cy="116" rx="2.3" ry="3.1" fill="#1a1208"/>
    <ellipse cx="131.2" cy="115" rx="1" ry="1.2" fill="#fff" opacity=".35"/>
    <circle class="hb-nozzle" cx="129" cy="116" r="0.5" fill="none"/>
  </g>
</svg>`;

  function renderHeroStatic() {
    floatEl.innerHTML = `
      <img class="hb-body" src="images/bottle-dark-body.webp" width="307" height="596" alt="El Perfue bottle" decoding="async" fetchpriority="high" />
      ${PUMP_SVG}
      <img class="hb-cap" src="images/bottle-dark-cap.webp" width="307" height="596" alt="" decoding="async" fetchpriority="high" />`;
    capEl = floatEl.querySelector(".hb-cap");
    pumpEl = floatEl.querySelector(".hb-pump");
    actEl = floatEl.querySelector(".hb-act");
    nozzleEl = floatEl.querySelector(".hb-nozzle");
    notesEl.innerHTML = NOTE_KEYS.map(k => `<span class="hero__note"><i>✦</i>${EP().noteName(k)}</span>`).join("");
    notes = [...notesEl.children];
    noteLvl = notes.map(() => 0);
    applyScene();
  }

  // spray goes toward the middle of the screen: left in English, right in Arabic
  const sprayDir = () => (document.documentElement.dir === "rtl" ? 1 : -1);

  /* --- cap state: max of scroll-driven and auto-play intro --- */
  let introCap = 0, capT = 0;
  function applyScene() {
    const scrollCap = ease(clamp((progress - 0.04) / 0.2));
    capT = Math.max(scrollCap, introCap);
    const out = -sprayDir(); // the cap moves away from the spray
    if (capEl) {
      capEl.style.transform = `translate(${out * 40 * capT}%, ${-17 * capT}%) rotate(${out * 26 * capT}deg)`;
      pumpEl.style.opacity = clamp(capT * 4);
      pumpEl.style.transform = sprayDir() > 0 ? "scaleX(-1)" : "";
    }
  }

  /* --- particles --- */
  let W = 0, H = 0, DPR = 1, particles = [], dust = [], running = false;
  let burstUntil = 0, flash = 0, sprayStart = 0, lastPump = 0;
  const mistSprite = (() => {
    const s = document.createElement("canvas"); s.width = s.height = 96;
    const g = s.getContext("2d"); const r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    r.addColorStop(0, "rgba(255,244,222,.75)"); r.addColorStop(0.35, "rgba(236,214,176,.32)"); r.addColorStop(1, "rgba(220,190,140,0)");
    g.fillStyle = r; g.fillRect(0, 0, 96, 96); return s;
  })();

  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!dust.length) for (let i = 0; i < 40; i++) dust.push(newDust(true));
  }
  function newDust(anywhere) {
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10, r: Math.random() * 1.4 + 0.4,
      vy: -(Math.random() * 0.22 + 0.06), vx: (Math.random() - 0.5) * 0.12, a: Math.random() * 0.45 + 0.15, tw: Math.random() * 6 };
  }
  const scale = () => bottleWrap.offsetHeight / 580;
  function nozzle() {
    const r = nozzleEl.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 };
  }

  function pump() {
    if (!actEl || capT < 0.85) return;
    lastPump = performance.now();
    burstUntil = lastPump + 230;
    flash = 1;
    if (!sprayStart) sprayStart = lastPump;
    actEl.animate([{ transform: "translateY(0)" }, { transform: "translateY(7px)", offset: 0.35 }, { transform: "translateY(0)" }],
      { duration: 380, easing: "cubic-bezier(.3,0,.2,1)" });
  }

  function emitJet(n) {
    const o = nozzle(), d = sprayDir(), k = scale();
    for (let i = 0; i < n; i++) {
      const drop = Math.random() < 0.3;
      const a = (Math.random() - 0.5) * (drop ? 0.22 : 0.34) - 0.03;   // atomizer cone, slightly upward
      const sp = (drop ? 13 + Math.random() * 9 : 9 + Math.random() * 10) * k;
      particles.push({
        x: o.x, y: o.y, vx: Math.cos(a) * sp * d, vy: Math.sin(a) * sp,
        life: 0, max: drop ? 34 + Math.random() * 30 : 150 + Math.random() * 110,
        r0: drop ? 0.5 + Math.random() * 0.9 : (2 + Math.random() * 3) * k,
        grow: drop ? 0 : (45 + Math.random() * 70) * k,
        drag: drop ? 0.955 : 0.945, lift: drop ? 0.03 : -0.012,
        sway: Math.random() * 6.28, drop
      });
    }
  }

  function tick(now) {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);

    // ambient gold dust
    for (const d of dust) {
      d.x += d.vx; d.y += d.vy; d.tw += 0.03;
      if (d.y < -10) Object.assign(d, newDust(false));
      ctx.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(d.tw));
      ctx.fillStyle = "#e7cfa8";
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
    }

    // auto-play intro (cap off, a few sprays, cap back) while sitting at the top
    runIntro(now);

    // scroll phase: keep spraying while the visitor scrolls through the scene
    const scrollSpray = progress > 0.22 && progress < 0.97;
    if (scrollSpray && capT > 0.9 && now - lastPump > 1500) pump();
    if (now < burstUntil) emitJet(9);

    ctx.globalCompositeOperation = "lighter";
    // nozzle flash: short bright jet right at the nozzle
    if (flash > 0.02 && nozzleEl) {
      const o = nozzle(), d = sprayDir(), k = scale();
      ctx.save();
      ctx.translate(o.x, o.y); ctx.scale(d, 1);
      const len = 170 * k;
      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, `rgba(255,246,226,${0.22 * flash})`); g.addColorStop(1, "rgba(255,246,226,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(len, -26 * k); ctx.lineTo(len, 18 * k); ctx.lineTo(0, 1); ctx.fill();
      ctx.restore();
      flash *= 0.8;
    }

    particles = particles.filter(q => q.life < q.max);
    for (const q of particles) {
      q.life++;
      q.vx *= q.drag; q.vy = q.vy * q.drag + q.lift;
      q.sway += 0.05;
      q.x += q.vx + (q.drop ? 0 : Math.sin(q.sway) * 0.15);
      q.y += q.vy;
      const t = q.life / q.max;
      if (q.drop) {
        ctx.globalAlpha = 0.7 * (1 - t);
        ctx.fillStyle = "#fff4de";
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r0, 0, 7); ctx.fill();
      } else {
        const s = q.r0 + q.grow * (1 - Math.pow(1 - t, 2.2));
        ctx.globalAlpha = 0.075 * Math.min(1, t * 6) * Math.pow(1 - t, 1.3);
        ctx.drawImage(mistSprite, q.x - s, q.y - s, s * 2, s * 2);
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    updateNotes(now, scrollSpray || introHold);
    requestAnimationFrame(tick);
  }

  /* --- floating scent notes ride the plume --- */
  function updateNotes(now, active) {
    if (!notes.length || !nozzleEl) return;
    if (!active || capT < 0.85) sprayStart = 0;
    const o = nozzle(), d = sprayDir(), k = Math.max(0.6, scale());
    const narrow = innerWidth < 760;
    notes.forEach((n, i) => {
      const on = active && sprayStart && now - sprayStart > 250 + i * 230;
      noteLvl[i] += ((on ? 1 : 0) - noteLvl[i]) * 0.06;
      const [dx, dy] = NOTE_POS[i];
      const reach = narrow ? 0.62 : 1;
      const lv = noteLvl[i];
      const half = n.offsetWidth / 2 + 10;
      const x = clamp(o.x + d * dx * k * reach * (0.55 + 0.45 * lv), half, W - half);
      const y = o.y + dy * k * (0.6 + 0.4 * lv) + Math.sin(now / 1400 + i) * 4;
      n.style.opacity = lv.toFixed(3);
      n.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${(0.8 + 0.2 * lv).toFixed(3)})`;
    });
  }

  /* --- auto-play: lift cap, spray, put cap back; repeats while idle at the top --- */
  let introStart = 0, introHold = false;
  const INTRO = { lift: 700, hold: 3600, drop: 700, rest: 6500 };
  function runIntro(now) {
    if (progress > 0.03) { introCap += (0 - introCap) * 0.2; introHold = false; introStart = 0; applyScene(); return; }
    if (!introStart) introStart = now + 900;
    const t = now - introStart;
    const cycle = INTRO.lift + INTRO.hold + INTRO.drop + INTRO.rest;
    const c = ((t % cycle) + cycle) % cycle;
    let v = 0;
    if (t < 0) v = 0;
    else if (c < INTRO.lift) v = ease(c / INTRO.lift);
    else if (c < INTRO.lift + INTRO.hold) v = 1;
    else if (c < INTRO.lift + INTRO.hold + INTRO.drop) v = 1 - ease((c - INTRO.lift - INTRO.hold) / INTRO.drop);
    introHold = t >= 0 && c > INTRO.lift && c < INTRO.lift + INTRO.hold - 600;
    if (introHold && now - lastPump > 1250) pump();
    introCap = v;
    applyScene();
  }

  function onScroll() {
    const r = hero.getBoundingClientRect();
    const total = hero.offsetHeight - innerHeight;
    progress = total > 0 ? clamp(-r.top / total) : 0;
    applyScene();
  }

  if (!reduced) {
    addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
    addEventListener("resize", () => { resize(); onScroll(); });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; requestAnimationFrame(tick); }
      else if (!e.isIntersecting) running = false;
    }).observe(hero);
    // tap the bottle: open it, or spray if it's already open
    bottleWrap.addEventListener("click", () => {
      if (capT > 0.85) pump();
      else { introStart = performance.now() - 1; lastPump = 0; }
    });
    requestAnimationFrame(() => { resize(); onScroll(); });
  }

  /* ---------------- GENDER TILES + FEATURED ---------------- */
  function renderTiles() {
    document.getElementById("tileHim").innerHTML = EP().bottleImg("dark");
    document.getElementById("tileHer").innerHTML = EP().bottleImg("light");
  }
  function renderFeatured() {
    document.getElementById("featured").innerHTML = P.filter(p => p.featured).map(EP().productCard).join("");
  }

  /* ---------------- SCENT FINDER ---------------- */
  const VIBES = { fresh: ["fresh"], sweet: ["sweet", "amber"], woody: ["woody", "oud", "amber"], floral: ["floral", "fruity"] };
  const STEPS = [
    { key: "g", q: "finder.q1", opts: [["m", "finder.him", "♂"], ["f", "finder.her", "♀"], ["x", "finder.any", "✦"]] },
    { key: "vibe", q: "finder.q2", opts: [["fresh", "finder.fresh", "🌊"], ["sweet", "finder.sweet", "🍯"], ["woody", "finder.woody", "🪵"], ["floral", "finder.floral", "🌸"]] },
    { key: "when", q: "finder.q3", opts: [["d", "finder.day", "☀"], ["n", "finder.night", "☾"], ["a", "finder.anytime", "◐"]] }
  ];
  let ans = {}, step = 0;

  function renderFinder() {
    const body = document.getElementById("finderBody");
    const bars = `<div class="finder__progress">${STEPS.map((_, i) => `<i class="${i <= step ? "is-on" : ""}"></i>`).join("")}</div>`;
    if (step < STEPS.length) {
      const s = STEPS[step];
      body.innerHTML = `${bars}<div class="finder__step">
        <h3 class="finder__q">${EP().t(s.q)}</h3>
        <div class="finder__opts">${s.opts.map(([v, k, ic]) =>
          `<button type="button" class="opt" data-v="${v}"><span class="opt__icon">${ic}</span><strong>${EP().t(k)}</strong></button>`).join("")}</div>
      </div>`;
      body.querySelectorAll(".opt").forEach(b => b.onclick = () => { ans[s.key] = b.dataset.v; step++; renderFinder(); });
      return;
    }
    const fams = VIBES[ans.vibe];
    const scored = P.filter(p => ans.g === "x" || p.gender === ans.g).map(p => {
      let s = 0;
      const fi = fams.indexOf(p.family);
      if (fi === 0) s += 4; else if (fi > 0) s += 2.5;
      if (p.when === ans.when) s += 2; else if (p.when === "a" || ans.when === "a") s += 1;
      if (p.featured) s += 0.8;
      return { p, s };
    }).sort((a, b) => b.s - a.s).slice(0, 3).map(x => x.p);
    const shopUrl = `shop.html?g=${ans.g === "x" ? "" : ans.g}&fam=${fams[0]}`;
    body.innerHTML = `${bars}<div class="finder__step">
      <h3 class="finder__q">${EP().t("finder.result")}</h3>
      <div class="finder__results">${scored.map(EP().productCard).join("")}</div>
      <div class="finder__foot">
        <a href="${shopUrl}" class="btn btn--gold">${EP().t("f.all")}</a>
        <button type="button" class="btn btn--ghost" id="finderReset">${EP().t("finder.restart")}</button>
      </div></div>`;
    document.getElementById("finderReset").onclick = () => { ans = {}; step = 0; renderFinder(); };
  }

  /* ---------------- OPS DEMO (order tracking mock) ---------------- */
  const STATUS = {
    en: ["New order", "Confirmed", "Out for delivery", "Delivered"],
    ar: ["طلب جديد", "تم التأكيد", "قيد التوصيل", "تم التسليم"]
  };
  const OPS_TXT = {
    en: { live: "Order tracking", meta: "Irbid · Cash on delivery", status: "Status", total: "Total" },
    ar: { live: "تتبع الطلب", meta: "إربد · الدفع عند الاستلام", status: "الحالة", total: "الإجمالي" }
  };
  let opsStage = 0, opsTimer;
  const opsId = "EP-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();

  function renderOps() {
    const L = EP().lang, T = OPS_TXT[L];
    const a = P.find(p => p.name === "Sauvage"), b = P.find(p => p.name === "Good Girl");
    document.getElementById("ops").innerHTML = `
      <div class="ops__top"><span class="ops__live">${T.live}</span><span>${new Date().toLocaleTimeString(L === "ar" ? "ar-JO" : "en-GB", { hour: "2-digit", minute: "2-digit" })}</span></div>
      <div class="ops__id">${opsId}</div>
      <div class="ops__meta">${T.meta}</div>
      <div class="ops__track">${[0, 1, 2, 3].map(i => `<i class="${i <= opsStage ? "is-on" : ""}"></i>`).join("")}</div>
      <div class="ops__status"><span>${T.status}</span><b id="opsStatus">${STATUS[L][opsStage]}</b></div>
      <div class="ops__lines">
        <div><span dir="ltr">${a.name} · 100 ml</span><span>${EP().money(18)}</span></div>
        <div><span dir="ltr">${b.name} · 50 ml</span><span>${EP().money(12)}</span></div>
        <div><b>${T.total}</b><b>${EP().money(30)}</b></div>
      </div>`;
    document.querySelectorAll("#steps li").forEach((li, i) => li.classList.toggle("is-live", i <= opsStage));
  }
  function startOps() {
    clearInterval(opsTimer);
    opsTimer = setInterval(() => { opsStage = (opsStage + 1) % 4; renderOps(); }, 2200);
  }

  /* ---------------- REVIEWS ---------------- */
  function renderReviews() {
    const R = window.EP_REVIEWS || [];
    const el = document.getElementById("reviews");
    const C = window.EP_CONFIG;
    if (R.length) {
      el.innerHTML = `<div class="reviews">${R.map(r => {
        const p = r.scent && EP().byId[r.scent];
        return `<figure class="review" style="margin:0">
          <div class="review__stars">${"★".repeat(r.stars || 5)}</div>
          <p>“${r.text}”</p>
          <small>${r.name}${r.city ? " · " + r.city : ""}${p ? ` · <span dir="ltr">${p.name}</span>` : ""}</small>
        </figure>`;
      }).join("")}</div>`;
      return;
    }
    el.innerHTML = `<div class="ig-proof">
      <div class="ig-proof__rings"><span>🤍</span><span>✨</span><span>🤩</span></div>
      <div><h3>${EP().t("rev.empty")}</h3><p>${EP().t("rev.share")}</p></div>
      <div class="ig-proof__btns">
        <a class="btn btn--dark" href="${C.instagram}" target="_blank" rel="noopener">${EP().t("rev.ig")}</a>
        <a class="btn btn--line" href="${EP().waLink(EP().t("wa.review"))}" target="_blank" rel="noopener">WhatsApp</a>
      </div></div>`;
  }

  /* ---------------- render on load + language change ---------------- */
  const renderAll = () => {
    renderHeroStatic(); renderTiles(); renderFeatured(); renderFinder(); renderOps(); renderReviews();
  };
  // app.js runs every registered hook on load and on each language switch
  window.EP.onLang(renderAll);
  startOps();
})();
