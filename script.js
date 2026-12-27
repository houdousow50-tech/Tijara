/* TIJARA — JAVASCRIPT
   Langues, thèmes, tarifs, animations et formulaires.
   Supabase sera activé après configuration de ses clés publiques.
*/

"use strict";

/* 1. CONFIGURATION SUPABASE */

const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = ""; 
// Utilise uniquement la clé publique anon/publishable.
// Ne mets JAMAIS la clé secrète service_role ici.

/* 2. FORMULES ET TARIFS — EXEMPLES À CONFIRMER */

const PLANS = [
  {limit:50, fr:"Gratuit", ar:"مجاني", price:0},
  {limit:300, fr:"Starter", ar:"المبتدئة", price:299},
  {limit:1500, fr:"Business", ar:"الأعمال", price:599},
  {limit:2999, fr:"Pro", ar:"احترافية", price:1199}
];

const PACKS = [
  {fr:"Nom de domaine personnalisé",ar:"نطاق خاص",price:300},
  {fr:"Messages aux clients",ar:"رسائل للعملاء",price:400},
  {fr:"Statistiques avancées",ar:"إحصائيات متقدمة",price:250},
  {fr:"Accès pour plusieurs membres",ar:"إمكانية وصول عدة أعضاء",price:500}
];

const BILLING = [
  {months:1,discount:0,fr:"Mensuel",ar:"شهري"},
  {months:3,discount:.10,fr:"Trimestriel · −10 %",ar:"ربع سنوي · خصم 10٪"},
  {months:12,discount:.20,fr:"Annuel · −20 %",ar:"سنوي · خصم 20٪"}
];

/* 3. OUTILS */

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

const safeStore = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set(key,value) {
    try {
      localStorage.setItem(key,value);
    } catch {}
  }
};

let language = safeStore.get("tijara-language")==="ar" ? "ar" : "fr";
let billingIndex = 0;
let supabaseClient = null;
let supabasePromise = null;
let lastOpener = null;
let priceFrame = 0;

const translate = (fr,ar) => language==="ar" ? ar : fr;

const formatNumber = value =>
  new Intl.NumberFormat(language==="ar"?"ar":"fr-FR").format(value);

/* 4. SIMULATEUR DE TARIFS */

function renderPricing() {
  const bill = $("#bill");
  const packs = $("#packs");

  if(!bill || !packs) return;

  bill.innerHTML = BILLING.map((item,index) => `
    <button
      type="button"
      data-billing="${index}"
      class="${index===billingIndex?"on":""}"
      aria-pressed="${index===billingIndex}">
      ${item[language]}
    </button>
  `).join("");

  packs.innerHTML = PACKS.map((item,index) => `
    <label class="pack">
      <input
        type="checkbox"
        value="${index}"
        aria-label="${item[language]}">
      <span>${item[language]}</span>
      <b>+${formatNumber(item.price)} MRU</b>
    </label>
  `).join("");

  updatePrice();
}

function updatePrice() {
  const usage = $("#usage");
  const usageOut = $("#usageOut");
  const total = $("#total");
  const save = $("#save");
  const whatsapp = $("#wa");

  if(!usage || !total || !save) return;

  const orderCount = Number(usage.value);
  const billing = BILLING[billingIndex];

  const selectedPlan = PLANS.find(
    plan => orderCount <= plan.limit
  );

  const isCustom = !selectedPlan;

  const selectedPacks = $$("#packs input:checked")
    .map(input => PACKS[Number(input.value)]);

  const monthlyBase = isCustom ? 0 : selectedPlan.price;

  const addons = selectedPacks.reduce(
    (sum,item) => sum + item.price,
    0
  );

  const monthlyBeforeDiscount = monthlyBase + addons;

  const monthlyAfterDiscount = Math.round(
    monthlyBeforeDiscount * (1-billing.discount)
  );

  const totalPeriod = monthlyAfterDiscount * billing.months;

  if(usageOut) {
    usageOut.textContent = formatNumber(orderCount);
  }

  total.textContent = isCustom
    ? translate("Sur devis","حسب الطلب")
    : `${formatNumber(monthlyAfterDiscount)} MRU`;

  save.textContent = isCustom
    ? translate(
        "Formule Entreprise — parlons de vos besoins.",
        "باقة المؤسسات — تواصل معنا لتحديد احتياجاتك."
      )
    : billing.months===1
      ? `${selectedPlan[language]} · ${translate("par mois","شهرياً")}${addons ? ` · ${formatNumber(addons)} MRU ${translate("d’options","إضافات")}` : ""}`
      : `${translate("Total sur","الإجمالي لمدة")} ${billing.months} ${translate("mois","أشهر")} : ${formatNumber(totalPeriod)} MRU · ${translate("soit","أي")} ${formatNumber(monthlyAfterDiscount)} MRU/${translate("mois","شهر")}`;

  if(whatsapp) {
    const packNames = selectedPacks
      .map(item => item.fr)
      .join(", ");

    const planName = isCustom
      ? "Entreprise"
      : selectedPlan.fr;

    const message =
      `Bonjour Tijara, je souhaite des informations sur la formule ${planName}. ` +
      `Volume : ${orderCount} commandes/mois. ` +
      `Facturation : ${billing.fr}. ` +
      `Estimation : ${total.textContent}. ` +
      `Options : ${packNames || "Aucune"}.`;

    whatsapp.href =
      `https://wa.me/22241375308?text=${encodeURIComponent(message)}`;
  }

  $$("#bill button").forEach((button,index) => {
    const active = index===billingIndex;

    button.classList.toggle("on",active);

    button.setAttribute(
      "aria-pressed",
      String(active)
    );
  });
}

function schedulePrice() {
  if(priceFrame) {
    cancelAnimationFrame(priceFrame);
  }

  priceFrame = requestAnimationFrame(() => {
    priceFrame = 0;
    updatePrice();
  });
}

/* 5. LANGUE FRANÇAISE / ARABE */

function setLanguage(nextLanguage) {
  language = nextLanguage==="ar" ? "ar" : "fr";

  safeStore.set("tijara-language",language);

  document.documentElement.lang = language;

  document.documentElement.dir =
    language==="ar" ? "rtl" : "ltr";

  $$("[data-fr][data-ar]").forEach(element => {
    const value = element.dataset[language];

    if(value!==undefined && element.innerHTML!==value) {
      element.innerHTML = value;
    }
  });

  const translations = {
    "E-mail":"البريد الإلكتروني",
    "Mot de passe":"كلمة المرور",
    "Nom complet":"الاسم الكامل",
    "Mot de passe (8 min.)":"كلمة المرور (8 أحرف على الأقل)",
    "+222 / indicatif de votre pays":"رقم الهاتف مع رمز الدولة"
  };

  $$(".pane input").forEach(input => {
    if(!input.dataset.originalPlaceholder) {
      input.dataset.originalPlaceholder = input.placeholder;
    }

    input.placeholder = language==="ar"
      ? translations[input.dataset.originalPlaceholder] ||
        input.dataset.originalPlaceholder
      : input.dataset.originalPlaceholder;
  });

  const languageButton = $("#languageBtn");

  if(languageButton) {
    languageButton.textContent =
      language==="fr" ? "عربي" : "FR";
  }

  renderPricing();
}

/* 6. PALETTES DE COULEURS */

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  safeStore.set("tijara-theme",theme);
}

const themes = ["lime","violet","nuit"];

const savedTheme = safeStore.get("tijara-theme");

setTheme(
  themes.includes(savedTheme)
    ? savedTheme
    : "lime"
);

/* 7. OUVERTURE ET FERMETURE DES FORMULAIRES */

function openAuth(tab,opener) {
  const modal = $("#authModal");
  const auth = $("#auth");

  if(!modal || !auth) return;

  lastOpener = opener || document.activeElement;

  auth.classList.toggle("reg",tab==="signup");

  $("#demoMessage").textContent = "";

  modal.classList.add("open");

  modal.setAttribute("aria-hidden","false");

  document.body.style.overflow = "hidden";

  const target = tab==="signup"
    ? $("#signupForm input")
    : $("#loginForm input");

  window.setTimeout(() => target?.focus(),100);

  loadSupabase().catch(() => {});
}

function closeAuth() {
  const modal = $("#authModal");

  if(!modal) return;

  modal.classList.remove("open");

  modal.setAttribute("aria-hidden","true");

  document.body.style.overflow = "";

  lastOpener?.focus?.();
}

function switchAuth(tab) {
  const auth = $("#auth");

  auth?.classList.toggle("reg",tab==="signup");

  $("#demoMessage").textContent = "";

  const target = tab==="signup"
    ? $("#signupForm input")
    : $("#loginForm input");

  window.setTimeout(() => target?.focus(),180);
}

/* 8. CHARGEMENT DIFFÉRÉ DE SUPABASE */

function loadSupabase() {
  if(!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return Promise.resolve(null);
  }

  if(supabaseClient) {
    return Promise.resolve(supabaseClient);
  }

  if(supabasePromise) {
    return supabasePromise;
  }

  supabasePromise = new Promise((resolve,reject) => {
    const script = document.createElement("script");

    script.src =
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js";

    script.async = true;

    script.onload = () => {
      try {
        supabaseClient = window.supabase.createClient(
          SUPABASE_URL,
          SUPABASE_ANON_KEY
        );

        resolve(supabaseClient);
      } catch(error) {
        supabasePromise = null;
        reject(error);
      }
    };

    script.onerror = () => {
      script.remove();

      supabasePromise = null;

      reject(
        new Error("Impossible de charger le service de connexion.")
      );
    };

    document.head.append(script);
  });

  return supabasePromise;
}

/* 9. INSCRIPTION ET CONNEXION */

async function handleAuthSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;

  const button = $('button[type="submit"]',form);

  const message = $("#demoMessage");

  if(button.disabled) return;

  const isSignup = form.id==="signupForm";

  const values = new FormData(form);

  const email = String(
    values.get("email") || ""
  ).trim();

  const password = String(
    values.get(
      isSignup ? "new-password" : "current-password"
    ) || ""
  );

  const originalLabel = button.textContent;

  button.disabled = true;

  button.setAttribute("aria-busy","true");

  button.innerHTML =
    `<span class="button-spinner" aria-hidden="true"></span> ${translate("Connexion…","جارٍ الاتصال…")}`;

  message.textContent = translate(
    "Vérification en cours…",
    "جارٍ التحقق…"
  );

  let timeoutId;

  try {
    const client = await Promise.race([
      loadSupabase(),

      new Promise((_,reject) => {
        timeoutId = window.setTimeout(
          () => reject(new Error("timeout")),
          12000
        );
      })
    ]);

    if(!client) {
      message.textContent = translate(
        "Mode aperçu : aucun compte n’est créé. Configure Supabase dans script.js pour activer l’inscription réelle.",
        "وضع المعاينة: لم يتم إنشاء حساب. قم بإعداد Supabase في script.js لتفعيل التسجيل."
      );

      return;
    }

    const authRequest = isSignup
      ? client.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: values.get("name"),
              phone: values.get("tel")
            }
          }
        })
      : client.auth.signInWithPassword({
          email,
          password
        });

    const result = await Promise.race([
      authRequest,

      new Promise((_,reject) => {
        timeoutId = window.setTimeout(
          () => reject(new Error("timeout")),
          12000
        );
      })
    ]);

    if(result.error) {
      throw result.error;
    }

    message.textContent = isSignup
      ? translate(
          "Inscription envoyée. Vérifie ta boîte e-mail pour confirmer ton compte.",
          "تم إرسال التسجيل. تحقق من بريدك لتأكيد الحساب."
        )
      : translate(
          "Connexion réussie. La redirection vers l’espace commerçant reste à connecter.",
          "تم تسجيل الدخول. لا يزال ربط الانتقال إلى مساحة التاجر مطلوباً."
        );

  } catch(error) {
    const isTimeout = error.message==="timeout";

    message.textContent = isTimeout
      ? translate(
          "Le serveur met trop de temps à répondre. Réessaie avec une meilleure connexion.",
          "استجابة الخادم بطيئة. حاول مجدداً مع اتصال أفضل."
        )
      : translate(
          `Impossible de continuer : ${error.message || "erreur inconnue"}`,
          `تعذر المتابعة: ${error.message || "خطأ غير معروف"}`
        );

  } finally {
    window.clearTimeout(timeoutId);

    button.disabled = false;

    button.removeAttribute("aria-busy");

    button.textContent = originalLabel;
  }
}

/* 10. MENU MOBILE */

function initMenu() {
  const toggle = $("#menuToggle");
  const nav = $("#navLinks");

  if(!toggle || !nav) return;

  toggle.addEventListener("click",() => {
    const open = nav.classList.toggle("show");

    toggle.setAttribute(
      "aria-expanded",
      String(open)
    );

    toggle.textContent = open ? "×" : "☰";
  });

  $$("#navLinks a").forEach(link => {
    link.addEventListener("click",() => {
      nav.classList.remove("show");

      toggle.setAttribute("aria-expanded","false");

      toggle.textContent = "☰";
    });
  });
}

/* 11. ANIMATIONS ET NAVIGATION FLOTTANTE */

function initScrollEffects() {
  const revealItems = $$(".reveal");

  if(!("IntersectionObserver" in window)) {
    revealItems.forEach(item => {
      item.classList.add("visible");
    });

    return;
  }

  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting) {
          entry.target.classList.add("visible");

          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold:.1,
      rootMargin:"0px 0px 40px 0px"
    }
  );

  revealItems.forEach(item => {
    revealObserver.observe(item);
  });

  const dock = $("#dock");

  if(dock) {
    const links = $$("#dock a");
    const pill = $("i",dock);

    const moveTo = index => {
      if(pill && index>=0) {
        pill.style.transform =
          `translateX(${index*100}%)`;
      }
    };

    const sections = [
      "top",
      "solutions",
      "tarifs",
      "comment"
    ];

    const sectionObserver = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort(
            (a,b) => b.intersectionRatio-a.intersectionRatio
          )[0];

        if(visible) {
          moveTo(
            Math.max(0,sections.indexOf(visible.target.id))
          );
        }
      },
      {
        rootMargin:"-42% 0px -42% 0px",
        threshold:[0,.25,.5]
      }
    );

    sections.forEach(id => {
      const element = document.getElementById(id);

      if(element) {
        sectionObserver.observe(element);
      }
    });

    links.forEach((link,index) => {
      link.addEventListener("click",() => moveTo(index));
    });
  }
}

/* 12. INITIALISATION */

function init() {
  $("#languageBtn")?.addEventListener(
    "click",
    () => setLanguage(language==="fr"?"ar":"fr")
  );

  $("#themeBtn")?.addEventListener("click",() => {
    const current = themes.indexOf(
      document.documentElement.dataset.theme
    );

    setTheme(
      themes[(current+1)%themes.length]
    );
  });

  document.addEventListener("click",event => {
    const opener = event.target.closest("[data-open]");

    if(opener) {
      openAuth(opener.dataset.open,opener);
      return;
    }

    const switcher = event.target.closest(".switch");

    if(switcher) {
      switchAuth(
        $("#auth").classList.contains("reg")
          ? "login"
          : "signup"
      );

      return;
    }

    if(event.target.closest("#modalClose")) {
      closeAuth();
      return;
    }

    if(event.target.id==="authModal") {
      closeAuth();
      return;
    }
  });

  $("#authModal")?.addEventListener("submit",event => {
    if(event.target.matches(".pane")) {
      handleAuthSubmit(event);
    }
  });

  document.addEventListener("keydown",event => {
    if(
      event.key==="Escape" &&
      $("#authModal")?.classList.contains("open")
    ) {
      closeAuth();
    }
  });

  $("#usage")?.addEventListener(
    "input",
    schedulePrice,
    {passive:true}
  );

  $("#packs")?.addEventListener(
    "change",
    updatePrice
  );

  $("#bill")?.addEventListener("click",event => {
    const button = event.target.closest("[data-billing]");

    if(!button) return;

    billingIndex = Number(button.dataset.billing);

    updatePrice();
  });

  initMenu();
  initScrollEffects();
  setLanguage(language);
}

if(document.readyState==="loading") {
  document.addEventListener(
    "DOMContentLoaded",
    init,
    {once:true}
  );
} else {
  init();
}
