const db=supabase.createClient('https://kmjtmxtssmjbqcbktmcb.supabase.co','sb_publishable_fsrtf1Ztq82HIyd1EpE-eg_XUoKsaNK');
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mru=n=>Number(n).toLocaleString('fr-FR')+' MRU';
const say=m=>{$('msg').textContent=m||''};
const val=f=>Object.fromEntries(new FormData(f));
