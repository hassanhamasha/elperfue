/* =========================================================
   EL PERFUE — PERFUME GUIDE (content + rendering)
   ========================================================= */
(function () {
  const EP = window.EP;

  const TXT = {
    en: {
      toc: [["pyramid", "Scent timeline"], ["strength", "Strength"], ["families", "Families"], ["ingredients", "Ingredients"], ["tips", "Tips"], ["faq", "FAQ"]],
      pyrTitle: "How a scent unfolds.", pyrSub: "Every perfume plays out in three acts, over hours.",
      concTitle: "Why some scents last longer.", concSub: "It's about how much perfume oil is in the bottle.",
      famTitle: "The fragrance families.", famSub: "Most scents belong to one family. Find yours.",
      famLink: "See {n} scents →",
      ingTitle: "Oils & ingredients.", ingSub: "The building blocks behind every bottle.",
      tipTitle: "Make it last longer.", tipSub: "Small habits, big difference.",
      chTitle: "How to choose.", chSub: "Four simple rules before you buy.",
      faqTitle: "Questions, answered.",
      all: "All", top: "Top", heart: "Heart", base: "Base",
      ticks: ["0", "15 min", "1 h", "3 h", "6 h", "8 h+"]
    },
    ar: {
      toc: [["pyramid", "مراحل العطر"], ["strength", "التركيز"], ["families", "العائلات"], ["ingredients", "المكونات"], ["tips", "نصائح"], ["faq", "أسئلة شائعة"]],
      pyrTitle: "كيف يتطور العطر.", pyrSub: "كل عطر بيمر بثلاث مراحل، على مدار ساعات.",
      concTitle: "ليش في عطور بتدوم أكثر؟", concSub: "السر بنسبة زيت العطر داخل الزجاجة.",
      famTitle: "عائلات العطور.", famSub: "كل عطر بينتمي لعائلة. لاقي عائلتك.",
      famLink: "شوف {n} عطر ←",
      ingTitle: "الزيوت والمكونات.", ingSub: "العناصر الأساسية ورا كل زجاجة.",
      tipTitle: "خلي عطرك يدوم أكثر.", tipSub: "عادات بسيطة بتفرق كثير.",
      chTitle: "كيف تختار عطرك.", chSub: "أربع قواعد بسيطة قبل ما تشتري.",
      faqTitle: "أسئلتكم، وأجوبتنا.",
      all: "الكل", top: "افتتاحية", heart: "قلب", base: "قاعدة",
      ticks: ["0", "15 د", "1 س", "3 س", "6 س", "+8 س"]
    }
  };

  const PYR = [
    { k: "top", color: "#f0cf86", peak: 0.07, f: x => 0.95 * Math.exp(-(((x - 0.07) / 0.085) ** 2)), notes: ["bergamot", "lemon", "grapefruit", "pepper"],
      en: { t: "Top notes", time: "First 5–15 minutes", d: "The first impression. Light, bright and quick to fade." },
      ar: { t: "النوتات الافتتاحية", time: "أول 5–15 دقيقة", d: "الانطباع الأول. خفيفة ومنعشة وبتختفي بسرعة." } },
    { k: "heart", color: "#e59a9a", peak: 0.33, f: x => 0.8 * Math.exp(-(((x - 0.32) / 0.16) ** 2)), notes: ["rose", "jasmine", "lavender", "cardamom"],
      en: { t: "Heart notes", time: "From 20 minutes to a few hours", d: "The true character of the scent. Fuller and rounder." },
      ar: { t: "نوتات القلب", time: "من 20 دقيقة لعدة ساعات", d: "الشخصية الحقيقية للعطر. أغنى وأعمق." } },
    { k: "base", color: "#b77a4e", peak: 0.8, f: x => 0.72 * (1 / (1 + Math.exp(-(x - 0.38) / 0.06))) * (1 - 0.15 * x), notes: ["oud", "musk", "vanilla", "sandalwood"],
      en: { t: "Base notes", time: "Hours — and on clothes, longer", d: "The lasting trail. Deep notes that stay on skin and fabric." },
      ar: { t: "نوتات القاعدة", time: "ساعات، وعلى الملابس أطول", d: "الأثر اللي بيضل. نوتات عميقة بتثبت على البشرة والملابس." } }
  ];

  const CONC = [
    { w: "100%", pct: "20–30%", en: ["Parfum / Extrait", "The richest. Sits close and lasts the longest."], ar: ["بارفان / إكستريه", "الأغنى. قريب من البشرة وبيدوم أطول."] },
    { w: "70%", pct: "15–20%", en: ["Eau de Parfum", "Strong and long-lasting. The everyday favorite."], ar: ["أو دو بارفان", "قوي وثابت. المفضل للاستخدام اليومي."] },
    { w: "45%", pct: "5–15%", en: ["Eau de Toilette", "Lighter and fresher. Great for daytime."], ar: ["أو دو تواليت", "أخف وأنعش. مثالي للنهار."] },
    { w: "20%", pct: "2–4%", en: ["Eau de Cologne", "A quick, refreshing splash."], ar: ["أو دو كولونيا", "رشة منعشة وسريعة."] },
    { w: "85%", pct: "Oil", en: ["Perfume oil", "No alcohol. Warm, intimate and slow to fade."], ar: ["زيت عطري", "بدون كحول. دافئ وقريب وبيدوم طويلًا."] }
  ];

  const ING = [
    ["bergamot", "top", "🍋", "#f0dc9a", "Sparkling Italian citrus. Opens a scent with light.", "حمضيات إيطالية لامعة. بتفتح العطر بإشراقة."],
    ["grapefruit", "top", "🍊", "#f4c2a4", "Juicy and bitter-sweet. Pure energy.", "عصيري وحلو مُر. طاقة صافية."],
    ["pepper", "top", "🌶️", "#e6b3a3", "A crisp, spicy sparkle that wakes up the opening.", "لمعة حارة ومنعشة بتصحّي الافتتاحية."],
    ["lavender", "heart", "💜", "#d5c8e8", "Clean, herbal and calming. A classic of men's scents.", "نظيف وعشبي ومريح. أساسي بالعطور الرجالية."],
    ["rose", "heart", "🌹", "#efc3c6", "The queen of flowers. Romantic and timeless.", "ملكة الزهور. رومانسية وخالدة."],
    ["jasmine", "heart", "🤍", "#f2ead8", "Rich, sensual white flower. Shines at night.", "زهرة بيضاء غنية وجذابة. بتلمع بالليل."],
    ["orangeblossom", "heart", "🌼", "#f6e2b5", "Sunny, honeyed and fresh. Smells like spring.", "مشمس وعسلي ومنعش. ريحة الربيع."],
    ["saffron", "heart", "✨", "#f1c48f", "Precious red spice. Leathery, honeyed warmth.", "بهار ثمين. دفء جلدي وعسلي."],
    ["cardamom", "heart", "🌿", "#cfe0c3", "Fresh, spicy and familiar. Like Arabic coffee.", "منعش وحار ومألوف. زي القهوة العربية."],
    ["oud", "base", "🪵", "#c9a687", "Resin from the agarwood tree. Deep, smoky, regal.", "راتنج شجرة العود. عميق ودخاني وملكي."],
    ["musk", "base", "☁️", "#ebe3dc", "Soft and skin-like. Makes a scent linger.", "ناعم وقريب من البشرة. بيخلي العطر يثبت."],
    ["amber", "base", "🟠", "#efc79a", "A warm blend of resins and vanilla. Glowing and cozy.", "مزيج دافئ من الراتنجات والفانيلا. مشع ومريح."],
    ["vanilla", "base", "🍦", "#f3e2c4", "Sweet, creamy comfort. Loved by everyone.", "حلاوة كريمية مريحة. الكل بيحبها."],
    ["sandalwood", "base", "🌳", "#e2c9aa", "Creamy, smooth wood. Calm and elegant.", "خشب ناعم وكريمي. هادئ وأنيق."],
    ["vetiver", "base", "🌾", "#cfd3b4", "Earthy grass root. Dry and refined.", "جذر عشبي ترابي. جاف وراقي."],
    ["patchouli", "base", "🍂", "#d8bfa3", "Dark and earthy. Anchors many classics.", "داكن وترابي. أساس كثير من الكلاسيكيات."],
    ["tonka", "base", "🫘", "#e3cdb0", "Almond-vanilla bean with a soft warmth.", "حبة بنكهة اللوز والفانيلا ودفء ناعم."],
    ["ambroxan", "base", "🌊", "#c9d8dd", "A modern molecule with a salty, woody glow.", "جزيء عصري بلمعة خشبية مالحة."]
  ];

  const TIPS = {
    en: [
      ["Moisturize first", "Perfume holds better on hydrated skin. Use unscented lotion."],
      ["Aim for pulse points", "Neck, wrists, behind the ears. Warmth spreads the scent."],
      ["Don't rub your wrists", "Rubbing breaks the top notes. Just spray and let it dry."],
      ["Mist your clothes", "Fabric holds scent for hours. Spray from 15–20 cm."],
      ["Store it right", "Keep it away from sun and heat. Not in the bathroom."],
      ["Less is more", "2–4 sprays is enough. Let the scent come to people."]
    ],
    ar: [
      ["رطّب بشرتك أولًا", "العطر بيثبت أكثر على البشرة المرطبة. استخدم لوشن بدون ريحة."],
      ["رش على نقاط النبض", "الرقبة، المعصمين، ورا الأذن. الدفء بينشر العطر."],
      ["لا تفرك معصميك", "الفرك بيكسر النوتات الافتتاحية. رش واتركه ينشف."],
      ["رش على ملابسك", "القماش بيحمل العطر لساعات. رش من مسافة 15–20 سم."],
      ["خزّنه صح", "بعيد عن الشمس والحرارة. مش بالحمام."],
      ["القليل بكفي", "2–4 رشات كافية. خلي العطر يوصل للناس لحاله."]
    ]
  };
  const CHOOSE = {
    en: [
      ["Test on skin, not paper", "Every skin reads a scent differently."],
      ["Wait 30 minutes", "Judge the heart, not just the opening."],
      ["Match the season", "Fresh for summer days. Warm and sweet for winter nights."],
      ["Start from what you love", "Love Sauvage? Try other fresh scents. Our finder helps."]
    ],
    ar: [
      ["جرّب على بشرتك مش على الورق", "كل بشرة بتظهر العطر بطريقة مختلفة."],
      ["استنى 30 دقيقة", "احكم على قلب العطر، مش بس الافتتاحية."],
      ["اختار حسب الموسم", "المنعش لأيام الصيف. الدافئ والحلو لليالي الشتاء."],
      ["ابدأ من اللي بتحبه", "بتحب Sauvage؟ جرّب عطور منعشة ثانية. أداة الاختيار بتساعدك."]
    ]
  };

  const FAQ = {
    en: [
      ["What does “inspired by” mean?", "Each El Perfue scent is our own creation, made to capture the character of a famous perfume. We are not affiliated with the original brands."],
      ["How long does it last?", "Our scents are made to be long-lasting. Skin type, weather and where you spray all play a part."],
      ["Which size should I pick?", "50 ml is perfect to try a new scent. 100 ml is better value for your signature."],
      ["How do I pay?", "Cash on delivery, or CliQ transfer. We send CliQ details on WhatsApp."],
      ["How does ordering work?", "Add to bag, fill in your details, and your order reaches us on WhatsApp. We confirm and deliver."],
      ["Can I ask before I buy?", "Of course. Message us on WhatsApp and we'll help you choose."]
    ],
    ar: [
      ["شو يعني “مستوحى من”؟", "كل عطر من El Perfue هو تركيبتنا الخاصة، مصممة لتلتقط طابع عطر عالمي مشهور. نحن غير تابعين للماركات الأصلية."],
      ["قديش بيدوم العطر؟", "عطورنا مصنوعة لتدوم طويلًا. نوع البشرة والطقس ومكان الرش كلها بتأثر."],
      ["أي حجم أختار؟", "50 مل مثالي لتجرب عطر جديد. 100 مل أوفر لعطرك المفضل."],
      ["كيف بدفع؟", "الدفع عند الاستلام، أو تحويل CliQ. بنبعتلك تفاصيل CliQ على واتساب."],
      ["كيف بطلب؟", "أضف للسلة، عبّي معلوماتك، وطلبك بوصلنا على واتساب. بنأكد وبنوصلك."],
      ["بقدر أسأل قبل ما أشتري؟", "أكيد. راسلنا على واتساب وبنساعدك تختار."]
    ]
  };

  let pyrIdx = 0, ingFilter = "all";

  function txt(k, vars) {
    let s = TXT[EP.lang][k];
    if (vars) for (const v in vars) s = s.replace("{" + v + "}", vars[v]);
    return s;
  }

  /* ---------- scent timeline: three layers rising and fading over time ---------- */
  const TICKS_X = [0, 0.1, 0.25, 0.45, 0.7, 0.95];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const Y = v => 282 - v * 250;
  let scrubX = 0.02, holdUntil = 0, arcRunning = false, lastT = 0;

  function buildArcSvg() {
    const defs = PYR.map(p => `
      <linearGradient id="arc-${p.k}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.color}" stop-opacity=".55"/><stop offset="1" stop-color="${p.color}" stop-opacity="0"/>
      </linearGradient>`).join("");
    const paths = PYR.map(p => {
      let d = "";
      for (let i = 0; i <= 160; i++) { const x = i / 160; d += (i ? " L" : "M") + (x * 800).toFixed(1) + " " + Y(p.f(x)).toFixed(1); }
      return `<g class="arc__layer" data-k="${p.k}">
        <path d="${d} L800 300 L0 300 Z" fill="url(#arc-${p.k})"/>
        <path class="arc__line" d="${d}" fill="none" stroke="${p.color}" stroke-width="2.5" vector-effect="non-scaling-stroke" pathLength="1"/>
      </g>`;
    }).join("");
    const grid = TICKS_X.map(x => `<line x1="${x * 800}" x2="${x * 800}" y1="0" y2="300" stroke="#fff" stroke-opacity=".06" vector-effect="non-scaling-stroke"/>`).join("");
    document.getElementById("arcSvg").innerHTML = `<defs>${defs}</defs>${grid}${paths}`;
    document.getElementById("arcDots").innerHTML = PYR.map(p => `<i data-k="${p.k}" style="--c:${p.color}"></i>`).join("");
  }

  function renderPyr() {
    const L = EP.lang;
    document.getElementById("arcTabs").innerHTML = PYR.map((p, i) => `
      <button type="button" role="tab" class="arc__tab ${i === pyrIdx ? "is-on" : ""}" data-i="${i}" style="--c:${p.color}" aria-selected="${i === pyrIdx}">
        <i></i><span>${p[L].t}</span>
      </button>`).join("");
    document.getElementById("arcAxis").innerHTML = txt("ticks").map((t, i) =>
      `<span style="inset-inline-start:${TICKS_X[i] * 100}%">${t}</span>`).join("");
    document.querySelectorAll(".arc__tab").forEach(b => b.onclick = () => {
      setLayer(+b.dataset.i);
      scrubX = PYR[pyrIdx].peak;
      holdUntil = performance.now() + 7000;
      placeScrub();
    });
    renderArcInfo();
  }

  function renderArcInfo() {
    const L = EP.lang, p = PYR[pyrIdx];
    const box = document.getElementById("arcInfo");
    box.style.setProperty("--c", p.color);
    box.innerHTML = `
      <span class="arc__time">${p[L].time}</span>
      <h3>${p[L].t}</h3>
      <p>${p[L].d}</p>
      <div class="arc__notes">${p.notes.map(n => `<span>${EP.noteName(n)}</span>`).join("")}</div>`;
    box.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "ease-out" });
  }

  function setLayer(i) {
    if (i === pyrIdx) return;
    pyrIdx = i;
    document.querySelectorAll(".arc__tab").forEach((b, j) => { b.classList.toggle("is-on", j === i); b.setAttribute("aria-selected", j === i); });
    document.getElementById("arc").dataset.on = PYR[i].k;
    renderArcInfo();
  }

  function placeScrub() {
    document.getElementById("arcScrub").style.insetInlineStart = scrubX * 100 + "%";
    document.querySelectorAll("#arcDots i").forEach((d, i) => {
      const v = PYR[i].f(scrubX);
      d.style.insetInlineStart = scrubX * 100 + "%";
      d.style.top = (Y(v) / 300) * 100 + "%";
      d.style.opacity = Math.min(1, v * 6).toFixed(2);
    });
  }

  function arcTick(now) {
    if (!arcRunning) return;
    const dt = Math.min(64, now - (lastT || now)); lastT = now;
    if (now > holdUntil) {
      scrubX += dt / 9000;
      if (scrubX > 0.985) scrubX = 0.01;
      // follow whichever layer is strongest right now
      let best = 0;
      PYR.forEach((p, i) => { if (p.f(scrubX) > PYR[best].f(scrubX)) best = i; });
      setLayer(best);
    }
    placeScrub();
    requestAnimationFrame(arcTick);
  }

  function initArc() {
    buildArcSvg();
    const arc = document.getElementById("arc");
    arc.dataset.on = PYR[pyrIdx].k;
    placeScrub();
    if (reduced) { arc.classList.add("is-drawn"); return; }
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        arc.classList.add("is-drawn");
        if (!arcRunning) { arcRunning = true; lastT = 0; requestAnimationFrame(arcTick); }
      } else arcRunning = false;
    }, { threshold: 0.25 }).observe(arc);
  }
  initArc();

  function renderIngr() {
    const L = EP.lang;
    document.getElementById("ingFilter").innerHTML = ["all", "top", "heart", "base"].map(k =>
      `<button type="button" class="${k === ingFilter ? "is-on" : ""}" data-k="${k}">${txt(k)}</button>`).join("");
    document.querySelectorAll("#ingFilter button").forEach(b => b.onclick = () => { ingFilter = b.dataset.k; renderIngr(); });
    document.getElementById("ingrs").innerHTML = ING.filter(i => ingFilter === "all" || i[1] === ingFilter).map((i, n) => `
      <div class="ingr" style="--c:${i[3]};animation-delay:${n * 0.03}s">
        <span class="ingr__dot">${i[2]}</span>
        <div><h3>${EP.noteName(i[0])}<small>${txt(i[1])}</small></h3><p>${L === "ar" ? i[5] : i[4]}</p></div>
      </div>`).join("");
  }

  function renderAll() {
    const L = EP.lang;
    document.querySelectorAll("[data-x]").forEach(el => (el.textContent = txt(el.dataset.x)));
    document.getElementById("headArt").innerHTML = EP.bottleImg("dark");
    document.getElementById("toc").innerHTML = TXT[L].toc.map(([id, l]) => `<a href="#${id}">${l}</a>`).join("");
    renderPyr();
    document.getElementById("conc").innerHTML = CONC.map(c => `
      <div class="conc__row" style="--w:${c.w}"><strong>${c[L][0]}</strong><div class="conc__bar"><i></i></div><span>${c.pct === "Oil" && L === "ar" ? "زيت" : c.pct}</span>
      <p class="conc__desc">${c[L][1]}</p></div>`).join("");
    document.getElementById("fams").innerHTML = Object.entries(window.EP_FAMILIES).map(([k, f]) => {
      const n = window.EP_PRODUCTS.filter(p => p.family === k).length;
      return `<a class="fam reveal is-in" href="shop.html?fam=${k}" style="--c:${f.color}">
        <h3>${EP.L(f)}</h3><p>${L === "ar" ? f.descAr : f.descEn}</p><span class="fam__link" style="margin-top:auto;padding-top:8px;font-size:.9rem;font-weight:500;color:var(--gold-2)">${txt("famLink", { n })}</span></a>`;
    }).join("");
    renderIngr();
    document.getElementById("tipList").innerHTML = TIPS[L].map(([h, p]) => `<div class="tip"><h3>${h}</h3><p>${p}</p></div>`).join("");
    document.getElementById("chooseList").innerHTML = CHOOSE[L].map(([h, p]) => `<div class="tip"><h3>${h}</h3><p>${p}</p></div>`).join("");
    document.getElementById("faqList").innerHTML = FAQ[L].map(([q, a], i) => `<details ${i === 0 ? "open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("");
  }

  EP.onLang(renderAll);
})();
