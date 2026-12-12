/* =========================================================
   EL PERFUE — CORE (header, language, cart, product cards)
   ========================================================= */
(function () {
  const C = window.EP_CONFIG;
  const I18N = window.EP_I18N;
  const PRODUCTS = window.EP_PRODUCTS;
  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const langHooks = [];

  /* ---------- language ---------- */
  let lang = localStorage.getItem("ep_lang") || "ar";

  function t(key, vars) {
    let s = (I18N[lang] && I18N[lang][key]) ?? (I18N.en[key] ?? key);
    if (vars) for (const k in vars) s = s.replace("{" + k + "}", vars[k]);
    return s;
  }
  const L = obj => (lang === "ar" ? obj.ar : obj.en);
  const money = n => (lang === "ar" ? `${n} ${C.currency.ar}` : `${n} ${C.currency.en}`);
  const familyName = f => L(window.EP_FAMILIES[f]);
  const noteName = n => (window.EP_NOTES[n] ? window.EP_NOTES[n][lang === "ar" ? 1 : 0] : n);

  function applyI18n(root = document) {
    root.querySelectorAll("[data-i18n]").forEach(el => {
      const vars = el.dataset.n ? { n: el.dataset.n } : null;
      el.innerHTML = t(el.dataset.i18n, vars);
    });
    root.querySelectorAll("[data-i18n-ph]").forEach(el => (el.placeholder = t(el.dataset.i18nPh)));
    root.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  }

  function setLang(l) {
    lang = l;
    localStorage.setItem("ep_lang", l);
    const root = document.documentElement;
    root.classList.add("no-anim");
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("no-anim")));
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    applyI18n();
    renderCart();
    langHooks.forEach(fn => fn(l));
  }

  /* ---------- WhatsApp ---------- */
  const waLink = text => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text || t("wa.hello"))}`;

  /* ---------- bottle photo (real El Perfue bottle, cut out) ---------- */
  // "light" = shot on a light backdrop (for light surfaces), "dark" = shot on black (for dark surfaces)
  const BOTTLES = {
    light: { src: "images/bottle-light.webp", w: 266, h: 554 },
    dark:  { src: "images/bottle-dark.webp",  w: 307, h: 596 }
  };
  function bottleImg(variant = "light", cls = "bottle") {
    const b = BOTTLES[variant];
    return `<img class="${cls}" src="${b.src}" width="${b.w}" height="${b.h}" alt="" loading="lazy" decoding="async" />`;
  }

  /* ---------- cart ---------- */
  let cart = JSON.parse(localStorage.getItem("ep_cart") || "[]").filter(i => byId[i.id]);
  const priceOf = size => (C.sizes.find(s => s.id === size) || C.sizes[0]).price;
  const sizeLabel = size => (C.sizes.find(s => s.id === size) || C.sizes[0]).label;
  const saveCart = () => { localStorage.setItem("ep_cart", JSON.stringify(cart)); renderCart(); };
  const cartCount = () => cart.reduce((a, i) => a + i.qty, 0);
  const cartSubtotal = () => cart.reduce((a, i) => a + i.qty * priceOf(i.size), 0);

  function addToCart(id, size, qty = 1) {
    const row = cart.find(i => i.id === id && i.size === size);
    if (row) row.qty += qty; else cart.push({ id, size, qty });
    saveCart();
  }
  function setQty(id, size, qty) {
    const row = cart.find(i => i.id === id && i.size === size);
    if (!row) return;
    row.qty = qty;
    if (row.qty <= 0) cart = cart.filter(i => i !== row);
    saveCart();
  }
  function clearCart() { cart = []; saveCart(); }

  /* ---------- product card ---------- */
  function productCard(p) {
    const fam = window.EP_FAMILIES[p.family];
    const sizes = C.sizes.map(s => `
      <button type="button" class="size ${s.id === C.defaultSize ? "is-on" : ""}" data-size="${s.id}">
        <span dir="ltr">${s.label}</span><b>${money(s.price)}</b>
      </button>`).join("");
    return `
<article class="card" data-id="${p.id}" style="--fam:${fam.color};--look:${window.EP_lookColor(p.name)}">
  <div class="card__media">
    <span class="card__fam"><i></i>${familyName(p.family)}</span>
    <span class="card__look" title="${t("card.inspired")} ${p.name}">${window.EP_lookSVG(p.name)}</span>
    ${bottleImg("light", "card__bottle")}
    <span class="card__id">${p.id}</span>
  </div>
  <div class="card__body">
    <p class="card__insp">${t("card.inspired")}</p>
    <h3 class="card__name" dir="ltr">${p.name}</h3>
    <p class="card__brand" dir="ltr">${p.brand}</p>
    <p class="card__notes">${p.notes.map(noteName).join(" · ")}</p>
    <div class="card__sizes" role="group">${sizes}</div>
    <button type="button" class="btn btn--dark btn--block card__add" data-add>${t("card.add")}</button>
  </div>
</article>`;
  }

  // card interactions (delegated)
  document.addEventListener("click", e => {
    const sizeBtn = e.target.closest(".card .size");
    if (sizeBtn) {
      sizeBtn.parentElement.querySelectorAll(".size").forEach(b => b.classList.toggle("is-on", b === sizeBtn));
      return;
    }
    const add = e.target.closest("[data-add]");
    if (add) {
      const card = add.closest(".card");
      const size = card.querySelector(".size.is-on")?.dataset.size || C.defaultSize;
      addToCart(card.dataset.id, size);
      flyToCart(add);
      add.classList.add("is-done");
      add.textContent = t("card.added");
      clearTimeout(add._t);
      add._t = setTimeout(() => { add.classList.remove("is-done"); add.textContent = t("card.add"); }, 1600);
    }
  });

  function flyToCart(fromEl) {
    const target = document.querySelector(".cart-btn");
    if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return bump();
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.style.left = a.left + a.width / 2 + "px";
    dot.style.top = a.top + a.height / 2 + "px";
    document.body.appendChild(dot);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    dot.animate([
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy - 80}px)) scale(1.3)`, opacity: 1, offset: 0.5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.4)`, opacity: 0.3 }
    ], { duration: 700, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => { dot.remove(); bump(); };
  }
  function bump() {
    const b = document.querySelector(".cart-btn");
    if (!b) return;
    b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  }

  /* ---------- shell: header / footer / drawer ---------- */
  const ICON = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.44 9.44 0 0 1-1.45-5.02c0-5.21 4.24-9.45 9.46-9.45 2.52 0 4.9.99 6.68 2.77a9.4 9.4 0 0 1 2.77 6.69c0 5.21-4.24 9.45-9.46 9.45zm8.05-17.5A11.3 11.3 0 0 0 12.05.66C5.77.66.67 5.76.67 12.04c0 2 .52 3.96 1.52 5.69L.57 23.66l6.06-1.59a11.37 11.37 0 0 0 5.42 1.38c6.27 0 11.38-5.1 11.38-11.38 0-3.04-1.18-5.9-3.34-8.05z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  function renderShell() {
    const page = document.body.dataset.page;
    const header = document.getElementById("site-header");
    if (header) header.innerHTML = `
<div class="container header__inner">
  <a href="index.html" class="logo" aria-label="El Perfue"><span>el perfue</span></a>
  <nav class="nav" id="nav">
    <a href="shop.html" class="${page === "shop" ? "is-active" : ""}" data-i18n="nav.shop"></a>
    <a href="index.html#finder" data-i18n="nav.finder"></a>
    <a href="learn.html" class="${page === "learn" ? "is-active" : ""}" data-i18n="nav.learn"></a>
  </nav>
  <div class="header__actions">
    <button type="button" class="lang-btn" id="langBtn" data-i18n="lang.switch"></button>
    <button type="button" class="cart-btn" id="cartBtn" data-i18n-aria="nav.cart">${ICON.bag}<span class="cart-count" id="cartCount">0</span></button>
    <button type="button" class="menu-btn" id="menuBtn" aria-label="Menu"><span></span><span></span></button>
  </div>
</div>`;

    const footer = document.getElementById("site-footer");
    if (footer) footer.innerHTML = `
<div class="container footer__inner">
  <div>
    <a href="index.html" class="logo logo--light"><span>el perfue</span></a>
    <p class="footer__tag" data-i18n="footer.tag"></p>
  </div>
  <div class="footer__links">
    <a href="shop.html" data-i18n="nav.shop"></a>
    <a href="index.html#finder" data-i18n="nav.finder"></a>
    <a href="learn.html" data-i18n="nav.learn"></a>
  </div>
  <div class="footer__contact">
    <a class="wa-any" href="${waLink()}" target="_blank" rel="noopener">${ICON.wa}<span dir="ltr">${C.phoneDisplay}</span></a>
    <a href="${C.instagram}" target="_blank" rel="noopener">${ICON.ig}<span dir="ltr">@elperfue</span></a>
    <a href="${C.linktree}" target="_blank" rel="noopener">${ICON.link}<span dir="ltr">linktr.ee/elperfue</span></a>
  </div>
</div>
<div class="container footer__bottom"><small>© ${new Date().getFullYear()} El Perfue · <span data-i18n="footer.city"></span> · <span data-i18n="footer.rights"></span></small></div>`;

    document.body.insertAdjacentHTML("beforeend", `
<div class="drawer-scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer__head"><h2 data-i18n="cart.title"></h2><button type="button" class="icon-btn" id="drawerClose" aria-label="Close">${ICON.close}</button></div>
  <div class="drawer__items" id="drawerItems"></div>
  <div class="drawer__foot" id="drawerFoot"></div>
</aside>
<div class="bagbar" id="bagbar">
  <button type="button" class="bagbar__info" id="bagbarInfo"></button>
  <a href="checkout.html" class="btn btn--gold" data-i18n="cart.checkout"></a>
</div>
<a class="wa-float wa-any" href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.wa}</a>`);

    document.getElementById("langBtn").onclick = () => setLang(lang === "ar" ? "en" : "ar");
    document.getElementById("cartBtn").onclick = openDrawer;
    document.getElementById("bagbarInfo").onclick = openDrawer;
    document.getElementById("drawerClose").onclick = closeDrawer;
    document.getElementById("scrim").onclick = closeDrawer;
    document.getElementById("menuBtn").onclick = () => document.body.classList.toggle("menu-open");
    document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

    const hdr = document.querySelector(".header");
    const onScroll = () => hdr && hdr.classList.toggle("is-scrolled", scrollY > 10);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function openDrawer() { document.body.classList.add("drawer-open"); document.getElementById("drawer").setAttribute("aria-hidden", "false"); }
  function closeDrawer() { document.body.classList.remove("drawer-open"); document.getElementById("drawer")?.setAttribute("aria-hidden", "true"); }

  function renderCart() {
    const items = document.getElementById("drawerItems");
    const foot = document.getElementById("drawerFoot");
    const count = cartCount();
    const countEl = document.getElementById("cartCount");
    if (countEl) { countEl.textContent = count; countEl.classList.toggle("is-on", count > 0); }
    document.body.classList.toggle("has-bag", count > 0);
    const info = document.getElementById("bagbarInfo");
    if (info) info.innerHTML = `<b>${money(cartSubtotal())}</b><span>${count} × ${t("bar.view")}</span>`;
    if (!items) return;

    if (!cart.length) {
      items.innerHTML = `<div class="drawer__empty"><p>${t("cart.empty")}</p><a class="btn btn--dark" href="shop.html">${t("cart.emptyCta")}</a></div>`;
      foot.innerHTML = "";
      return;
    }
    items.innerHTML = cart.map(i => {
      const p = byId[i.id];
      return `
<div class="line" style="--look:${window.EP_lookColor(p.name)}">
  <div class="line__img">${window.EP_lookSVG(p.name)}${bottleImg("light")}</div>
  <div class="line__info">
    <small>${p.id} · ${sizeLabel(i.size)}</small>
    <strong dir="ltr">${p.name}</strong>
    <div class="qty">
      <button type="button" data-q="-1" data-id="${i.id}" data-s="${i.size}" aria-label="-">−</button>
      <span>${i.qty}</span>
      <button type="button" data-q="1" data-id="${i.id}" data-s="${i.size}" aria-label="+">+</button>
    </div>
  </div>
  <b class="line__price">${money(i.qty * priceOf(i.size))}</b>
</div>`;
    }).join("");
    items.querySelectorAll("[data-q]").forEach(b => b.onclick = () => {
      const row = cart.find(r => r.id === b.dataset.id && r.size === b.dataset.s);
      setQty(b.dataset.id, b.dataset.s, row.qty + Number(b.dataset.q));
    });
    const fee = C.deliveryFee;
    foot.innerHTML = `
<div class="sum"><span>${t("cart.subtotal")}</span><b>${money(cartSubtotal())}</b></div>
<div class="sum sum--muted"><span>${t("cart.delivery")}</span><span>${fee == null ? t("cart.deliveryTbd") : money(fee)}</span></div>
<a href="checkout.html" class="btn btn--gold btn--block">${t("cart.checkout")}</a>`;
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    const scan = () => document.querySelectorAll(".reveal:not(.is-in)").forEach(el => io.observe(el));
    scan();
    return scan;
  }

  /* ---------- public API ---------- */
  window.EP = {
    t, L, money, familyName, noteName, waLink, bottleImg, productCard, byId,
    get lang() { return lang; },
    get cart() { return cart; },
    cartSubtotal, priceOf, sizeLabel, clearCart, openDrawer,
    onLang: fn => langHooks.push(fn),
    rescanReveal: () => {}
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderShell();
    window.EP.rescanReveal = initReveal();
    // runs after each page's own render hook
    langHooks.push(() => {
      document.querySelectorAll(".wa-any").forEach(a => (a.href = waLink()));
      window.EP.rescanReveal();
    });
    setLang(lang);
    document.documentElement.classList.add("ready");
  });
})();
