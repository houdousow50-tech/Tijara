// TIJARA — Application principale

const Tijara = {
  language: localStorage.getItem("tijara_language") || "fr",

  translations: {
    fr: {
      welcome: "Bienvenue sur Tijara",
      description: "Votre commerce, partout en Afrique.",
      start: "Créer ma boutique",
      features: "Tout pour développer votre commerce",
      stores: "Votre propre boutique en ligne",
      orders: "Gestion simple des commandes",
      delivery: "Paiement à la livraison",
      languages: "Français et arabe"
    },
    ar: {
      welcome: "مرحباً بك في تيجارة",
      description: "تجارتك في جميع أنحاء أفريقيا",
      start: "أنشئ متجرك",
      features: "كل ما تحتاجه لتطوير تجارتك",
      stores: "متجرك الإلكتروني الخاص",
      orders: "إدارة سهلة للطلبات",
      delivery: "الدفع عند الاستلام",
      languages: "العربية والفرنسية"
    }
  },

  setLanguage(language) {
    this.language = language;
    localStorage.setItem("tijara_language", language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-translate]").forEach(element => {
      const key = element.dataset.translate;
      element.textContent = this.translations[language][key];
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Tijara.setLanguage(Tijara.language);

  document.querySelectorAll("[data-language]").forEach(button => {
    button.addEventListener("click", () => {
      Tijara.setLanguage(button.dataset.language);
    });
  });
});
