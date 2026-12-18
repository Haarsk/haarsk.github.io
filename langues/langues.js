/* UCineGrip · module de langues commun à toutes les applis (18/12).
   Principe : la page reste écrite en français ; la clé d'un texte est le texte français lui-même.
   Les traductions vivent À PART, dans un fichier par langue et par appli, chargé seulement si la langue est choisie :
     <script src="langues/langues.js" data-textes="langues/commun,langues/portail"></script>
     → charge langues/commun.en.js et langues/portail.en.js quand on passe en anglais (rien en français).
     Chaque fichier contient : Langues.ajouter('en',{"texte français":"traduction", …});
     choisir(code) renvoie une promesse tenue quand les dictionnaires sont arrivés et la page retraduite.
   Global `Langues` :
     liste, code, choisir(code), t('texte français'), traduire(element), ajouter(code, dictionnaire),
     globe(element) = pose le bouton globe + menu ; évènement window « langue » après chaque changement.
   Traduit les nœuds texte et les attributs title, placeholder, aria-label ; un texte « A · B » est traduit morceau par morceau.
   Zones exclues : attribut data-sans-traduction (ou translate="no").
   Choix gardé dans localStorage (ugt_lang) et, si un compte est connecté (window.__ugtSb), dans le compte (ugt_lang). */
(function(){
 if(window.Langues)return;
 const LISTE=[
  {code:'fr',nom:'Français'},{code:'en',nom:'English'},{code:'es',nom:'Español'},{code:'de',nom:'Deutsch'},
  {code:'it',nom:'Italiano'},{code:'pt',nom:'Português'},{code:'zh',nom:'中文'},{code:'ja',nom:'日本語'},{code:'ar',nom:'العربية'}
 ];
 const CLE='ugt_lang',ok=c=>LISTE.some(l=>l.code===c),ATTRS=['title','placeholder','aria-label'];
 const moi=document.currentScript;
 const BASES=((moi&&moi.getAttribute('data-textes'))||'').split(',').map(s=>s.trim()).filter(Boolean).map(b=>new URL(b,document.baseURI).href);
 const DICO={};            /* code → { français: traduction } */
 const charge={};          /* code → promesse de chargement */
 const NOEUDS=new WeakMap();/* nœud texte → { src: français, out: texte posé } */
 const ATT=new WeakMap();  /* élément → { attribut: { src, out } } */
 let code='fr';
 try{const s=localStorage.getItem(CLE)||localStorage.getItem('glang');
  if(ok(s))code=s;else{const n=(navigator.language||'fr').slice(0,2).toLowerCase();if(ok(n))code=n;}}catch(e){}

 function t(txt){
  if(code==='fr'||txt==null)return txt;
  const d=DICO[code];if(!d)return txt;
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(String(txt)),c=m[2];
  if(!c)return txt;
  if(d[c]!=null)return m[1]+d[c]+m[3];
  if(c.includes(' · ')){let vu=false;const r=c.split(' · ').map(p=>{if(d[p]!=null){vu=true;return d[p];}return p;}).join(' · ');if(vu)return m[1]+r+m[3];}
  return txt;
 }
 const exclu=el=>!!(el&&el.closest&&el.closest('[data-sans-traduction],[translate=no],script,style,textarea,code,pre'));
 function noeud(n){
  const v=n.nodeValue;if(!v||!v.trim())return;
  let r=NOEUDS.get(n);
  if(!r){r={src:v,out:v};NOEUDS.set(n,r);}else if(v!==r.out){r.src=v;}
  const o=t(r.src);r.out=o;if(o!==v)n.nodeValue=o;
 }
 function attributs(el){
  let r=ATT.get(el);
  for(const a of ATTRS){
   if(!el.hasAttribute(a))continue;
   const v=el.getAttribute(a);if(!r){r={};ATT.set(el,r);}
   if(!r[a])r[a]={src:v,out:v};else if(v!==r[a].out)r[a].src=v;
   const o=t(r[a].src);r[a].out=o;if(o!==v)el.setAttribute(a,o);
  }
 }
 function traduire(racine){
  racine=racine||document.body;if(!racine)return;
  if(racine.nodeType===3){if(!exclu(racine.parentElement))noeud(racine);return;}
  if(racine.nodeType!==1||exclu(racine))return;
  attributs(racine);
  const w=document.createTreeWalker(racine,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&(n.hasAttribute('data-sans-traduction')||n.getAttribute('translate')==='no'||/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(n.tagName))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let n=w.nextNode();n;n=w.nextNode()){if(n.nodeType===3)noeud(n);else attributs(n);}
 }
 function charger(c){
  if(c==='fr')return Promise.resolve();
  /* dictionnaires en .js (Langues.ajouter('en',{…})) chargés par balise script : marche aussi en file:// et en artefact */
  if(!charge[c])charge[c]=Promise.all(BASES.map(b=>new Promise(fin=>{const s=document.createElement('script');s.src=b+'.'+c+'.js';s.async=true;s.onload=s.onerror=()=>fin();document.head.appendChild(s);})));
  return charge[c];
 }
 function ajouter(c,dico){
  if(!ok(c)||!dico)return;DICO[c]=Object.assign(DICO[c]||{},dico);
  if(c===code&&document.body)traduire();
 }
 function poser(){
  const h=document.documentElement;h.lang=code;h.dir=code==='ar'?'rtl':'ltr';
  document.querySelectorAll('.ugt-lang-code').forEach(e=>e.textContent=code.toUpperCase());
  document.querySelectorAll('.ugt-lang-menu [data-l]').forEach(o=>o.setAttribute('aria-checked',o.dataset.l===code));
 }
 async function choisir(c,opt){
  if(!ok(c))return;code=c;API.code=c;
  if(!(opt&&opt.sansGarder)){try{localStorage.setItem(CLE,c);}catch(e){}compte(c);}
  await charger(c);if(code!==c)return;
  poser();traduire();
  window.dispatchEvent(new CustomEvent('langue',{detail:{code:c}}));
 }
 async function compte(c){
  const sb=window.__ugtSb;if(!sb)return;
  try{const {data}=await sb.auth.getSession();if(data&&data.session)await sb.auth.updateUser({data:{ugt_lang:c}});}catch(e){}
 }
 async function lireCompte(){
  for(let i=0;i<20&&!window.__ugtSb;i++)await new Promise(r=>setTimeout(r,250));
  const sb=window.__ugtSb;if(!sb)return;
  try{const {data}=await sb.auth.getSession();const c=data&&data.session&&data.session.user.user_metadata&&data.session.user.user_metadata.ugt_lang;
   if(ok(c)&&c!==code){try{localStorage.setItem(CLE,c);}catch(e){}choisir(c,{sansGarder:true});}}catch(e){}
 }

 /* ---- le globe : même bouton dans toutes les applis ---- */
 const GLOBE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8c2.7 2.6 4 5.700 4 9.200s-1.300 6.600-4 9.200c-2.700-2.600-4-5.700-4-9.200s1.300-6.600 4-9.200zM4.600 7h14.800M4.600 17h14.800"/></svg>';
 const CSS='.ugt-lang{position:relative;display:inline-block;font:500 15px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif}'+
  '.ugt-lang.flot{position:fixed;top:10px;inset-inline-end:10px;z-index:9990}'+
  '.ugt-lang-btn{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;border-radius:22px;border:1.5px solid currentColor;background:rgba(20,20,20,.72);color:#f2f0ea;cursor:pointer;font:inherit;font-weight:700;letter-spacing:.04em}'+
  '.ugt-lang-btn:hover{background:#ff6a00;color:#141414;border-color:#ff6a00}'+
  '.ugt-lang-btn:focus-visible,.ugt-lang-menu button:focus-visible{outline:3px solid #ff6a00;outline-offset:2px}'+
  '.ugt-lang-menu{position:absolute;z-index:9991;top:calc(100% + 8px);inset-inline-end:0;min-width:190px;max-height:70vh;overflow:auto;background:#1b1c1e;color:#eceae4;border:2px solid #4a4e52;border-radius:10px;padding:6px;box-shadow:0 18px 40px rgba(0,0,0,.45)}'+
  '.ugt-lang-menu[hidden]{display:none}'+
  '.ugt-lang-menu button{display:flex;justify-content:space-between;gap:16px;align-items:center;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:6px;background:none;color:inherit;cursor:pointer;font:inherit;text-align:start}'+
  '.ugt-lang-menu button:hover{background:#2b2e31}'+
  '.ugt-lang-menu button[aria-checked=true]{background:#2b2e31;box-shadow:inset 3px 0 0 #ff6a00}'+
  '.ugt-lang-menu small{opacity:.6;font-size:12px;letter-spacing:.06em}';
 let style=false;
 function globe(el){
  if(!style){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);style=true;}
  const w=document.createElement('div');w.className='ugt-lang';w.setAttribute('data-sans-traduction','');
  w.innerHTML='<button type="button" class="ugt-lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Langue / Language" title="Langue / Language">'+GLOBE+'<span class="ugt-lang-code"></span></button>'+
   '<div class="ugt-lang-menu" role="menu" hidden>'+LISTE.map(l=>`<button type="button" role="menuitemradio" data-l="${l.code}" lang="${l.code}" aria-checked="false"><span>${l.nom}</span><small>${l.code.toUpperCase()}</small></button>`).join('')+'</div>';
  if(el)el.appendChild(w);else{w.classList.add('flot');document.body.appendChild(w);}
  const b=w.querySelector('.ugt-lang-btn'),m=w.querySelector('.ugt-lang-menu');
  const fermer=()=>{m.hidden=true;b.setAttribute('aria-expanded','false');};
  b.addEventListener('click',e=>{e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));if(!m.hidden)(m.querySelector('[aria-checked=true]')||m.querySelector('button')).focus();});
  m.addEventListener('click',e=>{const o=e.target.closest('[data-l]');if(o){choisir(o.dataset.l);fermer();b.focus();}});
  m.addEventListener('keydown',e=>{const L=[...m.querySelectorAll('[data-l]')],i=L.indexOf(document.activeElement);
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();L[(i+(e.key==='ArrowDown'?1:L.length-1))%L.length].focus();}
   if(e.key==='Escape'){fermer();b.focus();}});
  document.addEventListener('click',e=>{if(!w.contains(e.target))fermer();});
  poser();return w;
 }

 const API=window.Langues={liste:LISTE,code,choisir,t,traduire,ajouter,globe,charger};

 function demarrer(){
  /* data-globe sur la balise script : "non" = l'appli pose le globe elle-même ; sinon sélecteur CSS de l'endroit (défaut : coin de l'écran) */
  const g=moi&&moi.getAttribute('data-globe');
  if(g!=='non')globe(g?document.querySelector(g):null);
  const obs=new MutationObserver(L=>{if(code==='fr')return;
   for(const m of L){
    if(m.type==='characterData')traduire(m.target);
    else if(m.type==='attributes'){if(!exclu(m.target))attributs(m.target);}
    else m.addedNodes.forEach(n=>traduire(n));
   }});
  obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  API.observateur=obs;
  choisir(code,{sansGarder:true});lireCompte();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',demarrer);else demarrer();
})();
