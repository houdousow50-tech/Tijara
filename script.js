/* =========================================================
   TIJARA — APPLICATION JAVASCRIPT
   Interface • Animations • Navigation • Supabase Auth
   ========================================================= */

"use strict";

/* =========================================================
   1. CONFIGURATION SUPABASE
   ========================================================= */

const SUPABASE_URL = "https://quxhosxdfbcksznxvwyp.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable_7dI4MLR54fdXjahIpROBKQ_k5-p1OAH";

let supabaseClient = null;

function initializeSupabase() {
  if (supabaseClient) return supabaseClient;

  if (!window.supabase || !window.supabase.createClient) {
    console.error("La bibliothèque Supabase n'est pas chargée.");
    return null;
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    }
  );

  return supabaseClient;
}

/* =========================================================
   2. OUTILS GÉNÉRAUX
   ========================================================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const wait = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

function showToast(message, duration = 3500) {
  const toast = $("#toast");
  const toastMessage = $("#toastMessage");

  if (!toast || !toastMessage) {
    console.log(message);
    return;
  }

  toastMessage.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timeout);

  showToast.timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

function setFormMessage(element, message, type = "error") {
  if (!element) return;

  element.textContent = message;
  element.className = "form-message " + type;
  element.hidden = false;
}

function clearFormMessage(element) {
  if (!element) return;

  element.textContent = "";
  element.hidden = true;
}

function setButtonLoading(button, loading, originalText) {
  if (!button) return;

  if (loading) {
    button.dataset.originalText =
      button.textContent.trim();

    button.disabled = true;
    button.textContent = "Chargement...";
    button.classList.add("is-loading");
  } else {
    button.disabled = false;
    button.textContent =
      originalText ||
      button.dataset.originalText ||
      "Continuer";

    button.classList.remove("is-loading");
  }
}

/* =========================================================
   3. PRÉCHARGEMENT
   ========================================================= */

function hidePreloader() {
  const preloader = $("#preloader");

  if (!preloader) return;

  preloader.classList.add("loaded");

  setTimeout(() => {
    preloader.style.display = "none";
  }, 600);
}

window.addEventListener("load", () => {
  hidePreloader();
});

setTimeout(() => {
  hidePreloader();
}, 5000);

/* =========================================================
   4. NAVIGATION
   ========================================================= */

function initializeNavigation() {
  const header = $("#header");
  const mobileButton = $("#mobileMenuBtn");
  const navLinks = $("#navLinks");

  window.addEventListener("scroll", () => {
    if (!header) return;

    header.classList.toggle(
      "scrolled",
      window.scrollY > 30
    );
  });

  if (mobileButton && navLinks) {
    mobileButton.addEventListener("click", () => {
      const opened = navLinks.classList.toggle("open");

      mobileButton.classList.toggle("active", opened);

      mobileButton.setAttribute(
        "aria-expanded",
        String(opened)
      );
    });

    $$("#navLinks a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        mobileButton.classList.remove("active");
        mobileButton.setAttribute(
          "aria-expanded",
          "false"
        );
      });
    });
  }

  // Défilement fluide vers les sections
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = $(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });
}

/* =========================================================
   5. ANIMATIONS AU DÉFILEMENT
   ========================================================= */

function initializeRevealAnimations() {
  const elements = $$(".reveal");

  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach(element => {
      element.classList.add("visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  elements.forEach(element => {
    observer.observe(element);
  });
}

/* =========================================================
   6. MODALE AUTHENTIFICATION
   ========================================================= */

function openAuthModal(mode = "signup") {
  const modal = $("#authModal");
  const overlay = $("#authOverlay");

  if (!modal) {
    showToast("La fenêtre de connexion est introuvable.");
    return;
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  if (overlay) {
    overlay.classList.add("open");
  }

  document.body.classList.add("modal-open");

  switchAuthMode(mode);

  setTimeout(() => {
    const input =
      mode === "login"
        ? $("#loginEmail")
        : $("#signupName");

    if (input) input.focus();
  }, 200);
}

function closeAuthModal() {
  const modal = $("#authModal");
  const overlay = $("#authOverlay");

  if (modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  if (overlay) {
    overlay.classList.remove("open");
  }

  document.body.classList.remove("modal-open");
}

function switchAuthMode(mode) {
  const tabs = $$(".auth-tab");
  const forms = $$(".auth-form");

  tabs.forEach(tab => {
    const active = tab.dataset.auth === mode;

    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  forms.forEach(form => {
    const isSignup = form.id === "signupForm";
    const isLogin = form.id === "loginForm";

    form.hidden =
      (mode === "signup" && !isSignup) ||
      (mode === "login" && !isLogin);
  });

  clearFormMessage($("#signupMessage"));
  clearFormMessage($("#loginMessage"));
}

function initializeAuthModal() {
  $$(".signup-trigger").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      openAuthModal("signup");
    });
  });

  $$(".login-trigger").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      openAuthModal("login");
    });
  });

  $$(".auth-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      switchAuthMode(tab.dataset.auth);
    });
  });

  const closeButton = $("#authClose");
  const overlay = $("#authOverlay");

  if (closeButton) {
    closeButton.addEventListener(
      "click",
      closeAuthModal
    );
  }

  if (overlay) {
    overlay.addEventListener(
      "click",
      closeAuthModal
    );
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeAuthModal();
    }
  });
}

/* =========================================================
   7. INSCRIPTION SUPABASE
   ========================================================= */

async function handleSignup(event) {
  event.preventDefault();

  const client = initializeSupabase();

  const form = $("#signupForm");
  const message = $("#signupMessage");

  if (!client) {
    setFormMessage(
      message,
      "Impossible de contacter le service d'inscription. Réessayez plus tard."
    );
    return;
  }

  const name = $("#signupName")?.value.trim();
  const email = $("#signupEmail")?.value.trim();
  const country = $("#signupCountry")?.value;
  const password = $("#signupPassword")?.value;

  const button = $('button[type="submit"]', form);

  clearFormMessage(message);

  if (!name || !email || !country || !password) {
    setFormMessage(
      message,
      "Veuillez remplir tous les champs obligatoires."
    );
    return;
  }

  if (name.length < 2) {
    setFormMessage(
      message,
      "Votre nom doit contenir au moins 2 caractères."
    );
    return;
  }

  if (password.length < 8) {
    setFormMessage(
      message,
      "Le mot de passe doit contenir au moins 8 caractères."
    );
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFormMessage(
      message,
      "Veuillez saisir une adresse e-mail valide."
    );
    return;
  }

  setButtonLoading(button, true);

  try {
    const redirectURL =
      window.location.origin + window.location.pathname;

    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectURL,
        data: {
          full_name: name,
          country: country
        }
      }
    });

    if (error) throw error;

    if (data.session) {
      setFormMessage(
        message,
        "Votre compte a été créé avec succès !",
        "success"
      );

      showToast("Bienvenue sur Tijara !");

      await wait(1200);

      window.location.reload();
    } else {
      setFormMessage(
        message,
        "Inscription réussie ! Consultez votre boîte e-mail pour confirmer votre adresse avant de vous connecter.",
        "success"
      );

      form.reset();
    }

  } catch (error) {
    console.error("Erreur inscription :", error);

    let errorMessage =
      "Une erreur est survenue. Veuillez réessayer.";

    if (
      error.message?.toLowerCase().includes("already registered")
    ) {
      errorMessage =
        "Cette adresse e-mail possède déjà un compte.";
    } else if (
      error.message?.toLowerCase().includes("password")
    ) {
      errorMessage =
        "Le mot de passe ne respecte pas les conditions requises.";
    } else if (
      error.message?.toLowerCase().includes("email")
    ) {
      errorMessage =
        "Vérifiez votre adresse e-mail.";
    } else if (
      error.message?.toLowerCase().includes("rate limit")
    ) {
      errorMessage =
        "Trop de tentatives. Veuillez patienter avant de réessayer.";
    }

    setFormMessage(message, errorMessage);

  } finally {
    setButtonLoading(button, false);
  }
}

/* =========================================================
   8. CONNEXION SUPABASE
   ========================================================= */

async function handleLogin(event) {
  event.preventDefault();

  const client = initializeSupabase();

  const form = $("#loginForm");
  const message = $("#loginMessage");

  if (!client) {
    setFormMessage(
      message,
      "Le service de connexion est momentanément indisponible."
    );
    return;
  }

  const email = $("#loginEmail")?.value.trim();
  const password = $("#loginPassword")?.value;

  const button = $('button[type="submit"]', form);

  clearFormMessage(message);

  if (!email || !password) {
    setFormMessage(
      message,
      "Veuillez renseigner votre e-mail et votre mot de passe."
    );
    return;
  }

  setButtonLoading(button, true);

  try {
    const { data, error } =
      await client.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    if (!data.session) {
      throw new Error("Session non disponible.");
    }

    setFormMessage(
      message,
      "Connexion réussie. Bienvenue sur Tijara !",
      "success"
    );

    showToast("Connexion réussie !");

    await wait(700);

    window.location.reload();

  } catch (error) {
    console.error("Erreur connexion :", error);

    let errorMessage =
      "Impossible de vous connecter. Vérifiez vos informations.";

    if (
      error.message?.toLowerCase().includes("email not confirmed")
    ) {
      errorMessage =
        "Votre adresse e-mail n'est pas encore confirmée.";
    }

    setFormMessage(message, errorMessage);

  } finally {
    setButtonLoading(button, false);
  }
}

/* =========================================================
   9. MOT DE PASSE OUBLIÉ
   ========================================================= */

async function handleForgotPassword() {
  const client = initializeSupabase();

  const email = $("#loginEmail")?.value.trim();
  const message = $("#loginMessage");

  if (!client) {
    setFormMessage(
      message,
      "Le service est indisponible."
    );
    return;
  }

  if (!email) {
    setFormMessage(
      message,
      "Saisissez votre adresse e-mail dans le champ prévu."
    );
    return;
  }

  try {
    const redirectURL =
      window.location.origin + window.location.pathname;

    const { error } =
      await client.auth.resetPasswordForEmail(email, {
        redirectTo: redirectURL
      });

    if (error) throw error;

    setFormMessage(
      message,
      "Si cette adresse est enregistrée, un e-mail de réinitialisation sera envoyé.",
      "success"
    );

  } catch (error) {
    console.error(error);

    setFormMessage(
      message,
      "Impossible d'envoyer le lien pour le moment."
    );
  }
}

/* =========================================================
   10. SESSION ET UTILISATEUR CONNECTÉ
   ========================================================= */

async function initializeUserSession() {
  const client = initializeSupabase();

  if (!client) return;

  try {
    const {
      data: { session },
      error
    } = await client.auth.getSession();

    if (error) throw error;

    updateInterfaceForUser(session?.user || null);

    client.auth.onAuthStateChange((event, session) => {
      updateInterfaceForUser(session?.user || null);

      if (event === "SIGNED_OUT") {
        showToast("Vous êtes déconnecté.");
      }
    });

  } catch (error) {
    console.error(
      "Erreur récupération session :",
      error
    );
  }
}

function updateInterfaceForUser(user) {
  const loginButtons = $$(".login-trigger");
  const signupButtons = $$(".signup-trigger");

  if (user) {
    loginButtons.forEach(button => {
      button.hidden = true;
    });

    signupButtons.forEach(button => {
      button.hidden = true;
    });

    document.body.classList.add("user-connected");

    const email = user.email || "";

    const userEmailElements =
      $$("[data-user-email]");

    userEmailElements.forEach(element => {
      element.textContent = email;
    });

  } else {
    loginButtons.forEach(button => {
      button.hidden = false;
    });

    signupButtons.forEach(button => {
      button.hidden = false;
    });

    document.body.classList.remove("user-connected");
  }
}

/* =========================================================
   11. DÉCONNEXION
   ========================================================= */

async function logoutUser() {
  const client = initializeSupabase();

  if (!client) return;

  try {
    const { error } = await client.auth.signOut();

    if (error) throw error;

    showToast("Déconnexion réussie.");

    await wait(500);

    window.location.reload();

  } catch (error) {
    console.error("Erreur déconnexion :", error);

    showToast(
      "Impossible de vous déconnecter pour le moment."
    );
  }
}

/* =========================================================
   12. FORMULAIRES
   ========================================================= */

function initializeForms() {
  const signupForm = $("#signupForm");
  const loginForm = $("#loginForm");

  if (signupForm) {
    signupForm.addEventListener(
      "submit",
      handleSignup
    );
  }

  if (loginForm) {
    loginForm.addEventListener(
      "submit",
      handleLogin
    );
  }

  const forgotButton =
    $("#forgotPassword");

  if (forgotButton) {
    forgotButton.addEventListener(
      "click",
      handleForgotPassword
    );
  }

  // Support des boutons portant cet attribut
  $$("[data-logout]").forEach(button => {
    button.addEventListener("click", logoutUser);
  });
}

/* =========================================================
   13. AFFICHER / MASQUER LES MOTS DE PASSE
   ========================================================= */

function initializePasswordVisibility() {
  $$("[data-toggle-password]").forEach(button => {
    button.addEventListener("click", () => {
      const targetId =
        button.dataset.togglePassword;

      const input = document.getElementById(targetId);

      if (!input) return;

      const show = input.type === "password";

      input.type = show ? "text" : "password";

      button.setAttribute(
        "aria-label",
        show
          ? "Masquer le mot de passe"
          : "Afficher le mot de passe"
      );
    });
  });
}

/* =========================================================
   14. TARIFICATION — SÉLECTION DES OFFRES
   ========================================================= */

function initializeBilling() {
  const options = $$(".billing-option");

  if (!options.length) return;

  options.forEach(option => {
    option.addEventListener("click", () => {
      options.forEach(item => {
        item.classList.remove("active");
      });

      option.classList.add("active");

      const period = option.dataset.period;

      if (!period) return;

      document.body.dataset.billing = period;

      const priceElements = $$("[data-price]");

      priceElements.forEach(element => {
        const price = element.dataset[period];

        if (price !== undefined) {
          element.textContent = price;
        }
      });
    });
  });
}

/* =========================================================
   15. FAQ
   ========================================================= */

function initializeFAQ() {
  $$(".faq-item").forEach(item => {
    const question = $(".faq-question", item);

    if (!question) return;

    question.addEventListener("click", () => {
      const wasOpen = item.classList.contains("active");

      $$(".faq-item").forEach(other => {
        other.classList.remove("active");
      });

      if (!wasOpen) {
        item.classList.add("active");
      }

      question.setAttribute(
        "aria-expanded",
        String(!wasOpen)
      );
    });
  });
}

/* =========================================================
   16. LANGUE FRANÇAIS / ARABE
   ========================================================= */

const translations = {
  fr: {
    language: "Français",
    direction: "ltr"
  },
  ar: {
    language: "العربية",
    direction: "rtl"
  }
};

function initializeLanguage() {
  const button = $("#languageBtn");

  let currentLanguage =
    localStorage.getItem("tijara-language") || "fr";

  function applyLanguage(language) {
    if (!translations[language]) return;

    currentLanguage = language;

    document.documentElement.lang = language;

    document.documentElement.dir =
      translations[language].direction;

    localStorage.setItem(
      "tijara-language",
      language
    );

    if (button) {
      button.textContent =
        language === "fr" ? "العربية" : "Français";
    }

    $$("[data-fr][data-ar]").forEach(element => {
      element.textContent =
        element.dataset[language];
    });

    $$("[data-placeholder-fr][data-placeholder-ar]")
      .forEach(element => {
        element.placeholder =
          element.dataset[
            "placeholder" + language.toUpperCase()
          ];
      });
  }

  applyLanguage(currentLanguage);

  if (button) {
    button.addEventListener("click", () => {
      applyLanguage(
        currentLanguage === "fr" ? "ar" : "fr"
      );
    });
  }
}

/* =========================================================
   17. ANIMATIONS DES COMPTEURS
   ========================================================= */

function initializeCounters() {
  const counters = $$("[data-counter]");

  if (!counters.length) return;

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const target = Number(element.dataset.counter);

      if (!Number.isFinite(target)) {
        observer.unobserve(element);
        return;
      }

      const duration = 1400;
      const startTime = performance.now();

      function animate(now) {
        const progress = Math.min(
          (now - startTime) / duration,
          1
        );

        const eased =
          1 - Math.pow(1 - progress, 4);

        const value = Math.round(target * eased);

        element.textContent =
          value.toLocaleString("fr-FR");

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      }

      requestAnimationFrame(animate);
      observer.unobserve(element);
    });
  }, {
    threshold: 0.5
  });

  counters.forEach(counter => {
    observer.observe(counter);
  });
}

/* =========================================================
   18. BOUTONS DE DÉMONSTRATION
   ========================================================= */

function initializeDemoButtons() {
  $$("[data-demo]").forEach(button => {
    button.addEventListener("click", () => {
      showToast(
        "Cette fonctionnalité sera disponible dans une prochaine étape."
      );
    });
  });
}

/* =========================================================
   19. PROTECTION CONTRE LES LIENS VIDES
   ========================================================= */

function initializeEmptyLinks() {
  $$('a[href="#"]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
    });
  });
}

/* =========================================================
   20. INITIALISATION GÉNÉRALE
   ========================================================= */

async function initializeTijara() {
  console.log("TIJARA — Initialisation...");

  initializeNavigation();
  initializeRevealAnimations();
  initializeAuthModal();
  initializeForms();
  initializePasswordVisibility();
  initializeBilling();
  initializeFAQ();
  initializeLanguage();
  initializeCounters();
  initializeDemoButtons();
  initializeEmptyLinks();

  await initializeUserSession();

  console.log("TIJARA — Interface initialisée.");
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeTijara
  );
} else {
  initializeTijara();
}
