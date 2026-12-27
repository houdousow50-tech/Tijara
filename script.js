
const modal = document.getElementById("authModal");
const signupPanel = document.getElementById("signupPanel");
const loginPanel = document.getElementById("loginPanel");
const demoMessage = document.getElementById("demoMessage");
const languageBtn = document.getElementById("languageBtn");

let currentLanguage = "fr";

function openModal(tab = "signup") {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  switchTab(tab);
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  demoMessage.textContent = "";
}

function switchTab(tab) {
  const isSignup = tab === "signup";
  signupPanel.hidden = !isSignup;
  loginPanel.hidden = isSignup;

  document.querySelectorAll(".modal-tab").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  demoMessage.textContent = "";
}

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => openModal(button.dataset.open));
});

document.querySelectorAll(".modal-tab").forEach(button => {
  button.addEventListener("click", () => switchTab(button.dataset.tab));
});

document.getElementById("modalClose").addEventListener("click", closeModal);

modal.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

document.getElementById("signupForm").addEventListener("submit", event => {
  event.preventDefault();
  demoMessage.textContent = currentLanguage === "fr"
    ? "Interface de démonstration : les vrais comptes seront activés avec Supabase."
    : "واجهة تجريبية: سيتم تفعيل الحسابات الحقيقية عبر Supabase.";
});

document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  demoMessage.textContent = currentLanguage === "fr"
    ? "La connexion réelle sera disponible après la configuration de Supabase."
    : "سيكون تسجيل الدخول متاحاً بعد إعداد Supabase.";
});

// Menu mobile
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("show");
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navLinks").classList.remove("show");
  });
});

// Français / arabe
function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-fr][data-ar]").forEach(element => {
    element.innerHTML = element.dataset[language];
  });

  languageBtn.textContent = language === "fr" ? "عربي" : "FR";
}

languageBtn.addEventListener("click", () => {
  setLanguage(currentLanguage === "fr" ? "ar" : "fr");
});

// Animations au défilement
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => observer.observe(element));
} else {
  revealElements.forEach(element => element.classList.add("visible"));
}

setLanguage("fr");
