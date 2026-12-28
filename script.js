// Clé PUBLIQUE (publishable). Ne jamais mettre ici une clé secrète ou service_role.
const SUPABASE_KEY = 'sb_publishable_7dI4MLR54fdXjahIpROBKQ_k5-p1OAH';
const SUPABASE_URL = 'https://quxhosxdfbcksznxvwyp.supabase.co';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
// Lu avant Supabase, qui efface ces paramètres
const back = new URLSearchParams(location.hash.slice(1));
const redirect = location.origin + location.pathname;
const form = $('#form'), dialog = $('#auth');
let db = null, session = null, mode = 'login';

try {
  if (window.supabase && !SUPABASE_KEY.startsWith('COLLE'))
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
} catch (e) { console.error(e.message); }

function say(text, ok) {
  $('#msg').textContent = text;
  $('#msg').className = ok ? 'ok' : '';
}

function openAuth(m) {
  if (session && m !== 'newpass') { location.hash = '#/app'; return; }
  mode = m;
  const texts = {
    login: ['Connexion', 'Se connecter'],
    signup: ['Créer mon compte', 'Créer mon compte'],
    reset: ['Mot de passe oublié', 'Recevoir le lien'],
    newpass: ['Nouveau mot de passe', 'Enregistrer']
  }[m];
  $('#title').textContent = texts[0];
  $('#send').textContent = texts[1];
  $$('[data-m]').forEach(el => {
    el.hidden = !el.dataset.m.split(' ').includes(m);
    el.querySelectorAll('input,select').forEach(i => i.disabled = el.hidden);
  });
  say('');
  if (!dialog.open) dialog.showModal();
}

function french(message) {
  if (/invalid login/i.test(message)) return 'E-mail ou mot de passe incorrect.';
  if (/not confirmed/i.test(message)) return 'Confirme d’abord ton adresse avec l’e-mail reçu.';
  if (/rate limit|security purposes/i.test(message)) return 'Trop d’essais. Patiente quelques minutes.';
  if (/fetch|network/i.test(message)) return 'Pas de connexion. Vérifie Internet et réessaie.';
  return 'L’opération a échoué : ' + message;
}

async function run(action, success) {
  if (!db) return say('Connexion indisponible : vérifie la clé dans script.js et ta connexion Internet.');
  $('#send').disabled = true;
  say('Un instant…', true);
  try {
    const { error } = await action();
    if (error) throw error;
    success();
  } catch (e) { say(french(e.message)); }
  finally { $('#send').disabled = false; }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  if (f.confirm !== undefined && f.confirm !== f.password)
    return say('Les deux mots de passe sont différents.');
  const enter = () => { dialog.close(); location.hash = '#/app'; };
  if (mode === 'login')
    run(() => db.auth.signInWithPassword({ email: f.email, password: f.password }), enter);
  else if (mode === 'signup')
    run(() => db.auth.signUp({ email: f.email, password: f.password, options: {
      emailRedirectTo: redirect,
      data: { full_name: f.full_name, phone: f.phone, country: f.country }
    } }), () => say('Si cette adresse est nouvelle, un e-mail de confirmation vient de partir.', true));
  else if (mode === 'reset')
    run(() => db.auth.resetPasswordForEmail(f.email, { redirectTo: redirect }),
      () => say('Si un compte existe, tu vas recevoir un lien.', true));
  else
    run(() => db.auth.updateUser({ password: f.password }), enter);
});

$('#resend').onclick = () => {
  const email = form.elements.email.value;
  if (!email) return say('Écris d’abord ton adresse e-mail.');
  run(() => db.auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirect } }),
    () => say('E-mail renvoyé. Vérifie aussi les spams.', true));
};

async function count(table, storeId, status) {
  let q = db.from(table).select('*', { count: 'exact', head: true }).eq('store_id', storeId);
  if (status) q = q.eq('status', status);
  const { count: n, error } = await q;
  return error ? '—' : n;
}

async function loadApp() {
  const meta = session.user.user_metadata || {};
  $('#hello').textContent = meta.full_name ? 'Bonjour ' + meta.full_name : 'Mon espace';
  const ids = ['#nProducts', '#nOrders', '#nPending'];
  ids.forEach(id => $(id).textContent = '…');
  try {
    const { data, error } = await db.from('stores').select('*').eq('owner_id', session.user.id).limit(1);
    if (error) throw error;
    const store = data[0];
    $('#store').textContent = store ? 'Boutique : ' + (store.name || 'sans nom') : 'Tu n’as pas encore de boutique.';
    const values = store ? await Promise.all([
      count('products', store.id), count('orders', store.id), count('orders', store.id, 'pending')
    ]) : [0, 0, 0];
    ids.forEach((id, i) => $(id).textContent = values[i]);
  } catch (e) {
    $('#store').textContent = french(e.message);
    ids.forEach(id => $(id).textContent = '—');
  }
}

function render() {
  const inApp = Boolean(session) && location.hash === '#/app';
  $('#site').hidden = inApp;
  $('#app').hidden = !inApp;
  $('nav [data-open="login"]').textContent = session ? 'Mon espace' : 'Connexion';
  if (inApp) loadApp();
}
addEventListener('hashchange', render);

if (db) db.auth.onAuthStateChange((event, s) => {
  // setTimeout évite un blocage de supabase-js (chargement infini)
  setTimeout(() => {
    const changed = session?.user.id !== s?.user.id;
    session = s;
    if (event === 'PASSWORD_RECOVERY') openAuth('newpass');
    else if (event === 'INITIAL_SESSION' && s && back.get('type') === 'signup') location.hash = '#/app';
    if (changed || event === 'SIGNED_OUT') render();
  }, 0);
});

$('#logout').onclick = async () => {
  await db.auth.signOut();
  location.hash = '#top';
};

// Interface
const menu = $('#menu'), burger = $('#burger');
const toggle = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => toggle(!menu.classList.contains('open'));
menu.onclick = () => toggle(false);
$$('[data-open]').forEach(b => b.addEventListener('click', () => openAuth(b.dataset.open)));
$('.close').onclick = () => dialog.close();
$('#eye').onchange = e => ['password', 'confirm'].forEach(n => form.elements[n].type = e.target.checked ? 'text' : 'password');

if (back.get('error') || back.get('error_code')) {
  openAuth('login');
  say('Ce lien a expiré ou n’est plus valide. Écris ton e-mail puis demande un nouveau lien.');
}

// Démonstration animée de l’accueil (chiffres fictifs)
const total = $('[data-count]'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const format = n => Math.round(n).toLocaleString('fr-FR');
if (calm) total.textContent = format(total.dataset.count);
else {
  let start;
  requestAnimationFrame(function step(t) {
    start ??= t;
    const p = Math.min((t - start) / 1400, 1);
    total.textContent = format(total.dataset.count * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(step);
  });
  const orders = [['Nouakchott', '3 200'], ['Nouadhibou', '1 750'], ['Rosso', '980'], ['Kiffa', '2 400']];
  let i = 0;
  setInterval(() => {
    const [city, price] = orders[++i % orders.length], box = $('#order');
    box.firstElementChild.textContent = 'Nouvelle commande, ' + city;
    box.lastElementChild.textContent = price + ' MRU';
    box.classList.remove('in');
    void box.offsetWidth;
    box.classList.add('in');
  }, 3200);
}
