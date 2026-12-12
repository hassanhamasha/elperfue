/* =========================================================
   EL PERFUE — SITE SETTINGS
   Edit these values to change prices, contact details, etc.
   ========================================================= */
window.EP_CONFIG = {
  brand: "El Perfue",

  // WhatsApp number in international format, digits only (no + or spaces)
  whatsapp: "962775110071",
  phoneDisplay: "+962 77 511 0071",

  instagram: "https://www.instagram.com/elperfue/",
  linktree: "https://linktr.ee/elperfue",

  currency: { en: "JOD", ar: "د.أ" },

  // Sizes & prices (same price for every scent)
  sizes: [
    { id: "50",  label: "50 ml",  price: 12 },
    { id: "100", label: "100 ml", price: 18 }
  ],
  defaultSize: "100",

  // Delivery fee in JOD. Set to a number (e.g. 2) to add it to the total,
  // or leave as null to show "confirmed on WhatsApp".
  deliveryFee: null,

  // Cities shown at checkout
  cities: [
    { en: "Irbid",   ar: "إربد" },
    { en: "Amman",   ar: "عمّان" },
    { en: "Zarqa",   ar: "الزرقاء" },
    { en: "Ajloun",  ar: "عجلون" },
    { en: "Jerash",  ar: "جرش" },
    { en: "Mafraq",  ar: "المفرق" },
    { en: "Salt / Balqa", ar: "السلط / البلقاء" },
    { en: "Madaba",  ar: "مادبا" },
    { en: "Karak",   ar: "الكرك" },
    { en: "Tafilah", ar: "الطفيلة" },
    { en: "Ma'an",   ar: "معان" },
    { en: "Aqaba",   ar: "العقبة" }
  ],

  // FUTURE CONTROL PANEL:
  // When the order backend is ready, put its URL here. Every order will be
  // POSTed to it as JSON (see submitOrder in js/checkout.js).
  // While it's null, orders are sent to WhatsApp only.
  orderEndpoint: null
};
