/* =========================================================
   EL PERFUE — CHECKOUT
   Builds a structured order, (optionally) sends it to the order
   backend, and opens WhatsApp with the order pre-written.
   ========================================================= */
(function () {
  const EP = window.EP;
  const C = window.EP_CONFIG;
  const form = document.getElementById("coForm");
  let done = null; // the placed order, once submitted

  /* ---------- remember returning customers ---------- */
  const saved = JSON.parse(localStorage.getItem("ep_customer") || "{}");
  ["name", "phone", "address"].forEach(k => { if (saved[k]) form[k].value = saved[k]; });

  function renderCities() {
    const sel = document.getElementById("city");
    const cur = sel.value || saved.city || C.cities[0].en;
    sel.innerHTML = C.cities.map(c => `<option value="${c.en}">${EP.L(c)}</option>`).join("");
    sel.value = cur;
  }

  /* ---------- summary ---------- */
  function totals() {
    const subtotal = EP.cartSubtotal();
    const fee = C.deliveryFee;
    return { subtotal, fee, total: subtotal + (fee || 0) };
  }

  function renderSummary() {
    const items = document.getElementById("sumItems");
    const rows = document.getElementById("sumRows");
    const cart = EP.cart;
    document.getElementById("placeBtn").textContent = EP.t("co.place") + (cart.length ? " · " + EP.money(totals().total) : "");
    if (!cart.length) {
      items.innerHTML = `<div class="drawer__empty" style="padding:30px 0"><p>${EP.t("co.empty")}</p><a class="btn btn--dark" href="shop.html">${EP.t("cart.emptyCta")}</a></div>`;
      rows.innerHTML = "";
      return;
    }
    items.innerHTML = cart.map(i => {
      const p = EP.byId[i.id];
      return `<div class="line" style="--look:${window.EP_lookColor(p.name)}">
        <div class="line__img">${window.EP_lookSVG(p.name)}${EP.bottleImg("light")}</div>
        <div class="line__info"><small>${p.id} · ${EP.sizeLabel(i.size)} · ×${i.qty}</small><strong dir="ltr">${p.name}</strong></div>
        <b class="line__price">${EP.money(i.qty * EP.priceOf(i.size))}</b>
      </div>`;
    }).join("");
    const tt = totals();
    rows.innerHTML = `
      <div class="sum"><span>${EP.t("cart.subtotal")}</span><span>${EP.money(tt.subtotal)}</span></div>
      <div class="sum sum--muted"><span>${EP.t("cart.delivery")}</span><span>${tt.fee == null ? EP.t("cart.deliveryTbd") : EP.money(tt.fee)}</span></div>
      <div class="sum sum--total"><span>${EP.t("cart.total")}</span><b>${EP.money(tt.total)}</b></div>`;
  }

  /* ---------- validation ---------- */
  function normPhone(v) {
    let d = v.replace(/[^\d+]/g, "");
    if (d.startsWith("+962")) d = "0" + d.slice(4);
    else if (d.startsWith("00962")) d = "0" + d.slice(5);
    else if (d.startsWith("962")) d = "0" + d.slice(3);
    else if (/^7[789]\d{7}$/.test(d)) d = "0" + d;
    return /^07[789]\d{7}$/.test(d) ? d : null;
  }

  function setErr(name, key) {
    const f = form[name].closest(".field");
    f.classList.toggle("has-err", !!key);
    f.querySelector(".field__err").textContent = key ? EP.t(key) : "";
  }

  function validate() {
    let ok = true;
    ["name", "address", "city"].forEach(n => {
      const bad = !form[n].value.trim();
      setErr(n, bad ? "co.err.req" : null);
      if (bad) ok = false;
    });
    const phone = form.phone.value.trim();
    if (!phone) { setErr("phone", "co.err.req"); ok = false; }
    else if (!normPhone(phone)) { setErr("phone", "co.err.phone"); ok = false; }
    else setErr("phone", null);
    return ok;
  }

  /* ---------- order ---------- */
  function newOrderId() {
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    const rnd = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
    return `EP-${ymd}-${rnd}`;
  }

  function buildOrder() {
    const tt = totals();
    const city = C.cities.find(c => c.en === form.city.value);
    return {
      id: newOrderId(),
      createdAt: new Date().toISOString(),
      status: "new",
      source: "website",
      lang: EP.lang,
      customer: {
        name: form.name.value.trim(),
        phone: normPhone(form.phone.value),
        city: city ? city.en : form.city.value,
        address: form.address.value.trim(),
        notes: form.notes.value.trim()
      },
      payment: form.payment.value, // "cod" | "cliq"
      items: EP.cart.map(i => {
        const p = EP.byId[i.id];
        return { id: p.id, name: p.name, brand: p.brand, size: EP.sizeLabel(i.size), qty: i.qty,
          unitPrice: EP.priceOf(i.size), lineTotal: i.qty * EP.priceOf(i.size) };
      }),
      subtotal: tt.subtotal,
      deliveryFee: tt.fee,
      total: tt.total,
      currency: "JOD"
    };
  }

  function whatsappText(o) {
    const t = EP.t;
    const city = C.cities.find(c => c.en === o.customer.city);
    const lines = [
      `🧾 *${t("wa.order")}* — ${o.id}`,
      "",
      `*${t("wa.items")}:*`,
      ...o.items.map(i => `• ${i.id} ${i.name} (${i.brand}) — ${i.size} × ${i.qty} = ${i.lineTotal} JOD`),
      "",
      `*${t("wa.total")}:* ${o.total} JOD${o.deliveryFee == null ? " + " + t("cart.delivery") : ""}`,
      `*${t("wa.payment")}:* ${o.payment === "cod" ? t("co.cod") : t("co.cliq")}`,
      "",
      `*${t("wa.name")}:* ${o.customer.name}`,
      `*${t("wa.phone")}:* ${o.customer.phone}`,
      `*${t("wa.city")}:* ${city ? EP.L(city) : o.customer.city}`,
      `*${t("wa.address")}:* ${o.customer.address}`
    ];
    if (o.customer.notes) lines.push(`*${t("wa.notes")}:* ${o.customer.notes}`);
    lines.push("", t("wa.confirm"));
    return lines.join("\n");
  }

  // FUTURE CONTROL PANEL: when C.orderEndpoint is set, every order is POSTed there as JSON.
  function submitOrder(order) {
    const history = JSON.parse(localStorage.getItem("ep_orders") || "[]");
    history.unshift(order);
    localStorage.setItem("ep_orders", JSON.stringify(history.slice(0, 20)));
    if (!C.orderEndpoint) return;
    try {
      fetch(C.orderEndpoint, {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      }).catch(() => {});
    } catch (e) { /* WhatsApp is the fallback channel */ }
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!EP.cart.length) return;
    if (!validate()) { form.querySelector(".has-err input, .has-err select")?.focus(); return; }

    const order = buildOrder();
    localStorage.setItem("ep_customer", JSON.stringify({
      name: order.customer.name, phone: order.customer.phone, city: order.customer.city, address: order.customer.address
    }));
    submitOrder(order);
    const url = EP.waLink(whatsappText(order));
    window.open(url, "_blank", "noopener");   // opened inside the click, so it isn't blocked
    done = { order, url };
    EP.clearCart();
    renderSuccess();
  });

  form.addEventListener("input", e => { if (e.target.closest(".has-err")) validate(); });

  /* ---------- success ---------- */
  function renderSuccess() {
    document.getElementById("coHead").hidden = true;
    document.getElementById("coRoot").innerHTML = `
      <div class="success" style="padding-top:calc(var(--header-h) + 40px)">
        <div class="success__check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
        <h2>${EP.t("co.ok")}</h2>
        <div class="success__id">${EP.t("co.okNum")}: <b>${done.order.id}</b></div>
        <p>${EP.t("co.okText")}</p>
        <div class="success__btns">
          <a class="btn btn--gold btn--lg" href="${done.url}" target="_blank" rel="noopener">${EP.t("co.okWa")}</a>
          <a class="btn btn--line btn--lg" href="shop.html">${EP.t("co.okBack")}</a>
        </div>
      </div>`;
    document.querySelector(".header")?.classList.add("is-scrolled");
    scrollTo({ top: 0 });
  }

  EP.onLang(() => {
    if (done) { done.url = EP.waLink(whatsappText(done.order)); renderSuccess(); return; }
    renderCities();
    renderSummary();
  });
  // keep summary in sync if the bag changes in the drawer
  document.addEventListener("click", e => { if (e.target.closest("[data-q]") && !done) setTimeout(renderSummary, 0); });
})();
