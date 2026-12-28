
/* =====================================================
   TIJARA — JAVASCRIPT COMPLET CORRIGÉ
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  /* =========================================
     1. ÉCRAN DE CHARGEMENT
  ========================================= */

  function hidePreloader() {
    const preloader = $("#preloader");

    if (preloader) {
      preloader.classList.add("hidden");

      setTimeout(() => {
        preloader.remove();
      }, 700);
    }
  }

  // Masquer le chargement lorsque la page est prête
  window.addEventListener("load", hidePreloader, { once: true });

  // Sécurité : ne jamais rester bloqué sur le chargement
  setTimeout(hidePreloader, 4000);

  /* =========================================
     2. NOTIFICATIONS
  ========================================= */

  function notify(message) {
    let toast = $("#tijara-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "tijara-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  /* =========================================
     3. MENU MOBILE
  ========================================= */

  const menuButton = $("#mobileMenuBtn");
  const mobileMenu = $("#navLinks");

  function closeMobileMenu() {
    if (!mobileMenu || !menuButton) return;

    mobileMenu.classList.remove("active");
    menuButton.classList.remove("active");
    menuButton.setAttribute("aria-expanded", "false");
  }

  if (menuButton && mobileMenu) {

    menuButton.addEventListener("click", () => {
      const opened = mobileMenu.classList.toggle("active");

      menuButton.classList.toggle("active", opened);
      menuButton.setAttribute("aria-expanded", String(opened));
    });

    // CORRECTION : utiliser $$ pour récupérer tous les liens
    $$("a", mobileMenu).forEach(link => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", event => {
      if (
        !mobileMenu.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });

  }

  /* =========================================
     4. NAVIGATION AU SCROLL
  ========================================= */

  const header = $("#header") || $("header");

  function updateHeader() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 35);
    }
  }

  updateHeader();

  window.addEventListener("scroll", updateHeader, {
    passive: true
  });

  /* =========================================
     5. MODALE CONNEXION / INSCRIPTION
  ========================================= */

  const authModal = $("#authModal");
  const authClose = $("#authClose");
  const authOverlay = $("#authOverlay");

  const signupForm = $("#signupForm");
  const loginForm = $("#loginForm");

  const authTabs = $$(".auth-tab");

  function openAuth(mode = "signup") {

    if (!authModal) {
      notify("Formulaire bientôt disponible.");
      return;
    }

    authModal.classList.add("active");
    authModal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");

    authTabs.forEach(tab => {
      const active = tab.dataset.auth === mode;

      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (signupForm) {
      signupForm.classList.toggle("active", mode === "signup");
    }

    if (loginForm) {
      loginForm.classList.toggle("active", mode === "login");
    }
  }

  function closeAuth() {

    if (!authModal) return;

    authModal.classList.remove("active");
    authModal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-open");
  }

  $$(".signup-trigger").forEach(button => {
    button.addEventListener("click", () => {
      openAuth("signup");
    });
  });

  $$(".login-trigger").forEach(button => {
    button.addEventListener("click", () => {
      openAuth("login");
    });
  });

  authTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      openAuth(tab.dataset.auth);
    });
  });

  if (authClose) {
    authClose.addEventListener("click", closeAuth);
  }

  if (authOverlay) {
    authOverlay.addEventListener("click", closeAuth);
  }

  if (authModal) {
    authModal.addEventListener("click", event => {
      if (event.target === authModal) {
        closeAuth();
      }
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeAuth();
    }
  });

  /* =========================================
     6. FORMULAIRES
     MODE DÉMONSTRATION
  ========================================= */

  [signupForm, loginForm].filter(Boolean).forEach(form => {

    form.addEventListener("submit", event => {

      event.preventDefault();

      if (!form.reportValidity()) return;

      const button = $('button[type="submit"]', form);

      const originalText = button
        ? button.textContent
        : "";

      if (button) {
        button.disabled = true;
        button.textContent = "Veuillez patienter...";
      }

      setTimeout(() => {

        if (button) {
          button.disabled = false;
          button.textContent = originalText;
        }

        notify(
          "Mode démonstration : connectez Supabase pour activer les comptes."
        );

      }, 500);

    });

  });

  /* =========================================
     7. TARIFS MENSUELS / TRIMESTRIELS / ANNUELS
  ========================================= */

  const billingButtons = $$("[data-billing]");
  const priceNodes = $$(".price strong[data-monthly]");

  function updateBilling(period) {

    if (!["monthly", "quarterly", "yearly"].includes(period)) {
      period = "monthly";
    }

    billingButtons.forEach(button => {

      const active = button.dataset.billing === period;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));

    });

    priceNodes.forEach(node => {

      const amount =
        node.dataset[period] ||
        node.dataset.monthly ||
        "0";

      node.textContent =
        Number(amount).toLocaleString("fr-FR");

    });

  }

  billingButtons.forEach(button => {

    button.addEventListener("click", () => {
      updateBilling(button.dataset.billing);
    });

  });

  if (billingButtons.length) {

    const activeButton = billingButtons.find(button =>
      button.classList.contains("active")
    );

    updateBilling(
      activeButton
        ? activeButton.dataset.billing
        : "monthly"
    );

  }

  /* =========================================
     8. FAQ
  ========================================= */

  $$("details.faq-item").forEach(item => {

    item.addEventListener("toggle", () => {

      const summary = $("summary", item);

      if (summary) {
        summary.setAttribute(
          "aria-expanded",
          String(item.open)
        );
      }

    });

  });

  /* =========================================
     9. ANIMATIONS AU SCROLL
  ========================================= */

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
      threshold: 0.12
    });

    revealElements.forEach(element => {
      observer.observe(element);
    });

  } else {

    revealElements.forEach(element => {
      element.classList.add("visible");
    });

  }

  /* =========================================
     10. COMPTEURS ANIMÉS
  ========================================= */

  $$("[data-counter]").forEach(counter => {

    const target = Number(counter.dataset.counter);

    if (!Number.isFinite(target)) return;

    function animateCounter() {

      const start = performance.now();
      const duration = 1200;

      function update(now) {

        const progress = Math.min(
          (now - start) / duration,
          1
        );

        const eased = 1 - Math.pow(1 - progress, 3);

        counter.textContent = Math.round(
          target * eased
        ).toLocaleString("fr-FR");

        if (progress < 1) {
          requestAnimationFrame(update);
        }

      }

      requestAnimationFrame(update);

    }

    if ("IntersectionObserver" in window) {

      const observer = new IntersectionObserver(entries => {

        if (entries.some(entry => entry.isIntersecting)) {

          animateCounter();
          observer.disconnect();

        }

      });

      observer.observe(counter);

    } else {

      animateCounter();

    }

  });

  /* =========================================
     11. LIENS ET DÉFILEMENT FLUIDE
  ========================================= */

  $$('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

      const selector = link.getAttribute("href");

      if (!selector || selector === "#") return;

      let target = null;

      try {
        target = $(selector);
      } catch (error) {
        return;
      }

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    });

  });

  /* =========================================
     12. IMAGES
  ========================================= */

  $$("img").forEach(image => {

    if (!image.hasAttribute("loading")) {
      image.loading = "lazy";
    }

    image.decoding = "async";

  });

  /* =========================================
     13. RETOUR EN HAUT
  ========================================= */

  $$("[data-scroll-top]").forEach(button => {

    button.addEventListener("click", () => {

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    });

  });

  /* =========================================
     14. ANNÉE AUTOMATIQUE
  ========================================= */

  $$("[data-current-year]").forEach(element => {

    element.textContent = new Date().getFullYear();

  });

  /* =========================================
     15. FIN DE L'INITIALISATION
  ========================================= */

  hidePreloader();

  console.log(
    "TIJARA : JavaScript initialisé correctement."
  );

});
