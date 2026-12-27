// 1) Colle ici tes clés Supabase (URL + clé "anon" uniquement, jamais la clé secrète)
const SUPABASE_URL = "", SUPABASE_KEY = "";
// 2) Tes offres en MRU/mois. Le 1er chiffre (commandes incluses) est un EXEMPLE à ajuster.
const PLANS = [[50,"Gratuit","مجاني",0],[300,"Starter","Starter",299],[1500,"Business","Business",599],[Infinity,"Pro","Pro",1199]];
// Options et remises : EXEMPLES
const PACKS = [["Nom de domaine","اسم نطاق",300],["Messages aux clients","رسائل للعملاء",400],["Statistiques avancées","إحصائيات متقدمة",250],["Plusieurs vendeurs","عدة بائعين",500]];
const BILLS = [[1,0,"Mensuel","شهري"],[3,.1,"Trimestriel −10%","فصلي −10%"],[12,.2,"Annuel −20%","سنوي −20%"]];

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const store = { get(k){ try { return localStorage.getItem(k) } catch { return null } }, set(k,v){ try { localStorage.setItem(k,v) } catch {} } };
let lang = store.get("lang") === "ar" ? "ar" : "fr", bill = 0, frame = 0;
const tr = (fr, ar) => lang === "ar" ? ar : fr;

// Tarifs : toggle, curseur et pack à composer
$("#bill").innerHTML = BILLS.map((b,i) => `<button data-i="${i}" data-fr="${b[2]}" data-ar="${b[3]}"></button>`).join("");
$("#packs").innerHTML = PACKS.map((p,i) => `<label class="pack"><input type="checkbox" value="${i}"><span data-fr="${p[0]}" data-ar="${p[1]}"></span><b>+${p[2]} MRU</b></label>`).join("");
function price(){
  const orders = +$("#usage").value, [months, off] = BILLS[bill];
  const [, fr, ar, base] = PLANS.find(p => orders <= p[0]), custom = orders >= 3000;
  let month = base;
  $$("#packs input:checked").forEach(c => month += PACKS[c.value][2]);
  const n = v => Math.round(v).toLocaleString("fr-FR"), name = custom ? tr("Entreprise","المؤسسات") : tr(fr, ar);
  const total = custom ? tr("Sur mesure","حسب الطلب") : `${n(month * (1-off))} MRU`;
  $("#usageOut").textContent = n(orders);
  $("#total").textContent = total;
  const saving = off && month && !custom ? tr(` · tu économises ${n(month*off*months)} MRU sur ${months} mois`, ` · توفر ${n(month*off*months)} أوقية خلال ${months} أشهر`) : "";
  $("#save").textContent = tr(`Offre ${name}, par mois`, `باقة ${name}، شهرياً`) + saving;
  const options = [...$$("#packs input:checked")].map(c => PACKS[c.value][0]).join(", ");
  $("#wa").href = "https://wa.me/22241375308?text=" + encodeURIComponent(`Bonjour Tijara, je veux l'offre ${custom ? "Entreprise" : fr} (${bill ? BILLS[bill][2] : "Mensuel"}) : ${total}${options ? ". Options : " + options : ""}`);
  $$("#bill button").forEach((b,i) => b.classList.toggle("on", i === bill));
}
const schedulePrice = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(price); };
$("#usage").addEventListener("input", schedulePrice);
$("#packs").addEventListener("change", price);
$("#bill").addEventListener("click", e => { if (e.target.dataset.i) { bill = +e.target.dataset.i; price(); } });

// Langue et couleurs
const PH = {"E-mail":"البريد الإلكتروني","Mot de passe":"كلمة المرور","Nom complet":"الاسم الكامل","Mot de passe (8 min.)":"كلمة المرور (8 أحرف على الأقل)"};
function setLanguage(l){
  lang = l; store.set("lang", l);
  document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  $$("[data-fr][data-ar]").forEach(el => { if (el.innerHTML !== el.dataset[l]) el.innerHTML = el.dataset[l]; });
  $$(".pane input").forEach(i => { i.dataset.ph ||= i.placeholder; i.placeholder = l === "ar" ? PH[i.dataset.ph] || i.dataset.ph : i.dataset.ph; });
  $("#languageBtn").textContent = l === "fr" ? "عربي" : "FR";
  price();
}
$("#languageBtn").onclick = () => setLanguage(lang === "fr" ? "ar" : "fr");
const themes = ["lime","violet","nuit"];
document.documentElement.dataset.theme = store.get("theme") || "lime";
$("#themeBtn").onclick = () => {
  const t = themes[(themes.indexOf(document.documentElement.dataset.theme) + 1) % 3];
  document.documentElement.dataset.theme = t; store.set("theme", t);
};

// Connexion / inscription
const modal = $("#authModal"), auth = $("#auth"), msg = $("#demoMessage");
$$(".pane,.hello").forEach(p => [...p.children].forEach((c,i) => c.style.setProperty("--i", i)));
let client, loading, opener;
function loadSupabase(){ // chargé seulement quand on ouvre la fenêtre
  if (!SUPABASE_URL || !SUPABASE_KEY) return Promise.resolve(null);
  return loading ||= new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
    s.onload = () => ok(client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY));
    s.onerror = () => { loading = null; s.remove(); fail(new Error("network")); };
    document.head.append(s);
  });
}
function show(tab){ auth.classList.toggle("reg", tab === "signup"); msg.textContent = ""; }
function close(){ modal.classList.remove("open"); modal.setAttribute("aria-hidden","true"); document.body.style.overflow = ""; opener?.focus(); }
$$("[data-open]").forEach(b => b.addEventListener("click", () => {
  opener = b; show(b.dataset.open); modal.classList.add("open"); modal.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden"; $("#modalClose").focus(); loadSupabase().catch(() => {});
}));
$$(".switch").forEach(b => b.onclick = () => show(auth.classList.contains("reg") ? "login" : "signup"));
$("#modalClose").onclick = close;
modal.addEventListener("click", e => { if (e.target === modal) close(); });
addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) close(); });
$$(".pane").forEach(form => form.addEventListener("submit", async e => {
  e.preventDefault();
  const btn = form.querySelector("[type=submit]"), f = new FormData(form), signup = form.id === "signupForm";
  if (btn.disabled) return;           // pas de double envoi
  btn.disabled = true; msg.textContent = tr("Un instant…","لحظة…"); // réponse immédiate
  let timer;
  try {
    const request = (async () => {
      if (!await loadSupabase()) return "demo";
      const email = f.get("email"), password = f.get(signup ? "new-password" : "current-password");
      const { error } = signup
        ? await client.auth.signUp({ email, password, options: { data: { name: f.get("name"), phone: f.get("tel") } } })
        : await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return "ok";
    })();
    const result = await Promise.race([request, new Promise((_, no) => timer = setTimeout(() => no(new Error("timeout")), 10000))]);
    msg.textContent = result === "demo" ? tr("Mode démo : aucun compte créé. Ajoute tes clés Supabase dans script.js.","وضع تجريبي: لم يتم إنشاء أي حساب.")
      : signup ? tr("Compte créé. Vérifie tes e-mails.","تم إنشاء الحساب. تحقق من بريدك.") : tr("Tu es connecté.","تم تسجيل الدخول.");
  } catch (err) {
    msg.textContent = tr("Échec : ","تعذر: ") + (err.message === "timeout" ? tr("le serveur ne répond pas, réessaie.","الخادم لا يستجيب.") : err.message);
  } finally { clearTimeout(timer); btn.disabled = false; }
}));

// Menus
$("#menuToggle").onclick = () => $("#navLinks").classList.toggle("show");
$$(".nav-links a").forEach(a => a.addEventListener("click", () => $("#navLinks").classList.remove("show")));
const links = [...$$("#dock a")], pill = $("#dock i");
const move = i => pill.style.transform = `translateX(${i*100}%)`;
links.forEach((a,i) => a.addEventListener("click", () => move(i)));
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) move(Math.max(0, links.findIndex(a => a.hash === "#" + e.target.id)));
}), { rootMargin: "-45% 0px -45% 0px" });
$$(".hero,#solutions,#tarifs,#comment").forEach(s => spy.observe(s));

// Apparition au défilement
const reveal = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("visible"); reveal.unobserve(e.target); }
}), { threshold: .12 });
$$(".reveal").forEach(el => reveal.observe(el));

setLanguage(lang);

