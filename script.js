/* =========================================================
   TIJARA — SCRIPT.JS
   Interactions, animations, tarifs et navigation
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* -----------------------------
     OUTILS
  ----------------------------- */

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const debounce = (callback, delay = 350) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => callback(...args), delay);
    };
  };

  /* -----------------------------
     NOTIFICATIONS
  ----------------------------- */

  function notify(message, type = "success") {
    let container = $(".toast-container");

    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  /* -----------------------------
     MENU MOBILE
  ----------------------------- */

  const menuButton = $("[data-menu-toggle]");
  const mobileMenu = $("[data-mobile-menu]");

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", () => {
      const opened = mobileMenu.classList.toggle("active");

      menuButton.setAttribute("aria-expanded", String(opened));
      document.body.classList.toggle("menu-open", opened);
    });

    $$("a", mobileMenu).forEach(link => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("active");
        document.body.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* -----------------------------
     NAVBAR AU DÉFILEMENT
  ----------------------------- */

  const navbar = $(".navbar, header");

  let lastScroll = 0;
  let ticking = false;

  window.addEventListener("scroll", () => {
    if (ticking) return;

    ticking = true;

    requestAnimationFrame(() => {
      const currentScroll = window.scrollY;

      if (navbar) {
        navbar.classList.toggle("scrolled", currentScroll > 40);
      }

      lastScroll = currentScroll;
      ticking = false;
    });
  }, { passive: true });

  /* -----------------------------
     LANGUES FRANÇAIS / ARABE
  ----------------------------- */

  const translations = {
    fr: {
      "nav.home": "Accueil",
      "nav.features": "Fonctionnalités",
      "nav.pricing": "Tarifs",
      "nav.login": "Connexion",
      "nav.signup": "Créer ma boutique",
      "hero.badge": "La nouvelle génération du commerce africain",
      "hero.title": "Votre commerce mérite mieux.",
      "hero.description": "Créez une boutique en ligne professionnelle et développez votre activité partout en Afrique.",
      "hero.cta": "Créer ma boutique gratuitement",
      "hero.demo": "Découvrir la plateforme"
    },
    ar: {
      "nav.home": "الرئيسية",
      "nav.features": "المميزات",
      "nav.pricing": "الأسعار",
      "nav.login": "تسجيل الدخول",
      "nav.signup": "أنشئ متجرك",
      "hero.badge": "الجيل الجديد من التجارة الأفريقية",
      "hero.title": "تجارتك تستحق الأفضل.",
      "hero.description": "أنشئ متجراً إلكترونياً احترافياً وطور نشاطك التجاري في جميع أنحاء أفريقيا.",
      "hero.cta": "أنشئ متجرك مجاناً",
      "hero.demo": "اكتشف المنصة"
    }
  };

  function setLanguage(language) {
    if (!translations[language]) return;

    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    $$("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;
      const translation = translations[language][key];

      if (translation) element.textContent = translation;
    });

    $$("[data-language]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.language === language
      );
    });

    try {
      localStorage.setItem("tijara-language", language);
    } catch (_) {}

    document.dispatchEvent(
      new CustomEvent("tijara:language-change", {
        detail: { language }
      })
    );
  }

  $$("[data-language]").forEach(button => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.language);
    });
  });

  try {
    const savedLanguage = localStorage.getItem("tijara-language");
    if (savedLanguage) setLanguage(savedLanguage);
  } catch (_) {}

  /* -----------------------------
     MODALES CONNEXION / INSCRIPTION
  ----------------------------- */

  const authModal = $("[data-auth-modal]");

  function openAuth(mode = "signup") {
    if (!authModal) {
      notify("Le formulaire sera bientôt disponible.", "info");
      return;
    }

    authModal.classList.add("active");
    authModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    $$("[data-auth-tab]").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.authTab === mode);
    });

    $$("[data-auth-panel]").forEach(panel => {
      panel.hidden = panel.dataset.authPanel !== mode;
    });
  }

  function closeAuth() {
    if (!authModal) return;

    authModal.classList.remove("active");
    authModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  $$("[data-open-signup]").forEach(button => {
    button.addEventListener("click", () => openAuth("signup"));
  });

  $$("[data-open-login]").forEach(button => {
    button.addEventListener("click", () => openAuth("login"));
  });

  $$("[data-close-modal]").forEach(button => {
    button.addEventListener("click", closeAuth);
  });

  $$("[data-auth-tab]").forEach(tab => {
    tab.addEventListener("click", () => openAuth(tab.dataset.authTab));
  });

  if (authModal) {
    authModal.addEventListener("click", event => {
      if (event.target === authModal) closeAuth();
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeAuth();
  });

  /* -----------------------------
     FORMULAIRES DE DÉMONSTRATION
  ----------------------------- */

  $$("[data-demo-form]").forEach(form => {
    form.addEventListener("submit", event => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      const button = $('button[type="submit"]', form);
      const originalText = button?.textContent;

      if (button) {
        button.disabled = true;
        button.textContent = "Chargement...";
      }

      setTimeout(() => {
        if (button) {
          button.disabled = false;
          button.textContent = originalText;
        }

        notify(
          "Démo : Supabase doit être connecté pour activer les comptes réels.",
          "info"
        );
      }, 600);
    });
  });

  /* -----------------------------
     TARIFS : MENSUEL / ANNUEL
  ----------------------------- */

  const billingButtons = $$("[data-billing]");
  const priceElements = $$("[data-price]");

  function updateBilling(period) {
    billingButtons.forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.billing === period
      );
    });

    priceElements.forEach(element => {
      const monthly = Number(element.dataset.monthly || 0);
      const yearly = Number(element.dataset.yearly || monthly * 10);

      const price = period === "yearly" ? yearly : monthly;

      element.textContent = new Intl.NumberFormat("fr-FR").format(price);
    });

    $$("[data-billing-label]").forEach(label => {
      label.textContent =
        period === "yearly" ? "Par an" : "Par mois";
    });
  }

  billingButtons.forEach(button => {
    button.addEventListener("click", () => {
      updateBilling(button.dataset.billing);
    });
  });

  /* -----------------------------
     SLIDER : TARIF DYNAMIQUE
  ----------------------------- */

  const usageSlider = $("[data-usage-slider]");
  const usageValue = $("[data-usage-value]");
  const usagePrice = $("[data-usage-price]");

  function updateUsage() {
    if (!usageSlider) return;

    const value = Number(usageSlider.value);
    const basePrice = Number(usageSlider.dataset.basePrice || 0);
    const unitPrice = Number(usageSlider.dataset.unitPrice || 1);

    const total = basePrice + value * unitPrice;

    if (usageValue) usageValue.textContent = value.toLocaleString("fr-FR");

    if (usagePrice) {
      usagePrice.textContent = total.toLocaleString("fr-FR");
    }
  }

  if (usageSlider) {
    usageSlider.addEventListener("input", updateUsage);
    updateUsage();
  }

  /* -----------------------------
     CONSTRUIRE SON FORFAIT
  ----------------------------- */

  const packOptions = $$("[data-pack-option]");
  const packTotal = $("[data-pack-total]");

  function updatePack() {
    let total = 0;

    packOptions.forEach(option => {
      if (option.checked) {
        total += Number(option.dataset.price || 0);
      }
    });

    if (packTotal) {
      packTotal.textContent = total.toLocaleString("fr-FR");
    }

    document.dispatchEvent(
      new CustomEvent("tijara:pack-change", {
        detail: { total }
      })
    );
  }

  packOptions.forEach(option => {
    option.addEventListener("change", updatePack);
  });

  updatePack();

  /* -----------------------------
     FAQ ACCORDÉON
  ----------------------------- */

  $$("[data-faq-question]").forEach(question => {
    question.addEventListener("click", () => {
      const item = question.closest("[data-faq-item]");
      if (!item) return;

      const wasOpen = item.classList.contains("active");

      $$("[data-faq-item]").forEach(other => {
        other.classList.remove("active");

        const button = $("[data-faq-question]", other);
        if (button) button.setAttribute("aria-expanded", "false");
      });

      if (!wasOpen) {
        item.classList.add("active");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* -----------------------------
     ANIMATIONS AU SCROLL
  ----------------------------- */

  const revealElements = $$(
    ".reveal, .fade-up, .animate-on-scroll, [data-reveal]"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }

  /* -----------------------------
     COMPTEURS ANIMÉS
  ----------------------------- */

  const counters = $$("[data-counter]");

  function animateCounter(element) {
    const target = Number(element.dataset.counter);
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);

      element.textContent = Math.round(target * eased).toLocaleString("fr-FR");

      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    });

    counters.forEach(counter => counterObserver.observe(counter));
  }

  /* -----------------------------
     AVANT / APRÈS
  ----------------------------- */

  const comparisonSlider = $("[data-comparison-slider]");
  const comparisonAfter = $("[data-comparison-after]");

  function updateComparison() {
    if (!comparisonSlider || !comparisonAfter) return;

    const value = comparisonSlider.value;
    comparisonAfter.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
  }

  if (comparisonSlider) {
    comparisonSlider.addEventListener("input", updateComparison);
    updateComparison();
  }

  /* -----------------------------
     RECHERCHE TEMPORISÉE
  ----------------------------- */

  const searchInputs = $$("[data-search-input]");

  searchInputs.forEach(input => {
    const performSearch = debounce(value => {
      const query = value.trim().toLowerCase();

      const target = input.dataset.searchTarget;
      if (!target) return;

      $$(target).forEach(item => {
        const content = item.textContent.toLowerCase();
        item.hidden = query.length > 0 && !content.includes(query);
      });
    }, 300);

    input.addEventListener("input", event => {
      performSearch(event.target.value);
    });
  });

  /* -----------------------------
     IMAGES : CHARGEMENT DIFFÉRÉ
  ----------------------------- */

  $$("img").forEach(image => {
    if (!image.hasAttribute("loading")) {
      image.loading = "lazy";
    }

    image.decoding = "async";
  });

  /* -----------------------------
     BOUTONS RETOUR EN HAUT
  ----------------------------- */

  $$("[data-scroll-top]").forEach(button => {
    button.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  });

  /* -----------------------------
     LIENS ANCRES FLUIDES
  ----------------------------- */

  $$('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("href");
      const target = id && $(id);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });

  /* -----------------------------
     ANNÉE AUTOMATIQUE
  ----------------------------- */

  $$("[data-current-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });

  /* -----------------------------
     FIN INITIALISATION
  ----------------------------- */

  document.documentElement.classList.add("js-ready");

  console.log("Tijara : interface initialisée avec succès.");

});
