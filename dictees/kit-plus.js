/* Dictées adaptées 3.3 · aides du kit (kit seulement ; chargé après kit-reglages.js) :
   - guide « Que faire maintenant ? » en haut de « Mes dictées » ;
   - aperçu des pages avant de télécharger le PDF ;
   - homophones « à la main » : tout un homophone en choix (ou aucun) en un clic, dans « Préparer » ;
   - lien « Signaler un problème ou proposer une idée ».
   Boutons : attribut data-kp. */
(function(){
'use strict';
if(!window.MODE_APP)return;
var P={}; window.KitPlus=P;
function $(s){return document.querySelector(s)}
var st=document.createElement("style");
st.textContent=".kgd ol{margin:6px 0 0;padding-left:0;list-style:none}.kgd li{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}"
 +".kgd li.ok{color:var(--muted)}.kgd li.ok b{text-decoration:line-through}.kgd li.next{font-weight:600}.kgd .kgdn{display:inline-flex;width:26px;height:26px;border-radius:50%;align-items:center;justify-content:center;border:2px solid var(--line);font-size:14px}"
 +".kgd li.ok .kgdn{background:var(--ok-bg);border-color:var(--ok)}.kgd li.next .kgdn{border-color:var(--ink)}"
 +".kap{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-height:70vh;overflow:auto;padding:6px;background:var(--bg);border-radius:12px}"
 +".kapw{width:357px;height:505px;overflow:hidden;flex:none;box-shadow:0 1px 6px rgba(0,0,0,.25);background:#fff}.kaps{transform:scale(.45);transform-origin:0 0;width:794px}"
 +"@media(max-width:520px){.kapw{width:286px;height:404px}.kaps{transform:scale(.36)}}"
 +".kpb{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin:8px 0;padding:8px 10px;border:1px dashed var(--blue-b);border-radius:12px}";
document.head.appendChild(st);

/* ---------- 1. guide ---------- */
function etapes(){
  var d=S.data, T=d.textes, el=d.eleves, ui=S.ui, l=[];
  l.push({ok:T.length>0,t:"Ajoute tes dictées",x:"un PDF avec plusieurs dictées, ou une par une",b:'<label class="btn sm p">📄 Importer un PDF<input type="file" id="kpdf" accept="application/pdf,.pdf" hidden></label><button class="btn sm" data-ka="ajout">＋ Ajouter une dictée</button><label class="btn sm">📥 Ouvrir une méthode reçue d’un collègue<input type="file" id="klopen" accept=".json,application/json" hidden></label>'});
  l.push({ok:el.length>0||!!ui.guideSansEleves,t:"Ajoute tes élèves",x:"prénoms ou initiales ; sinon, des fiches sans prénom",b:'<button class="btn sm p" data-kr-go="eleves">👥 Mes élèves</button><button class="btn sm" data-kp="sanseleves">Je n’en mets pas</button>'});
  if(window.KitG&&KitG.visible(d))l.push({ok:el.length>0&&el.every(function(e){return !!e.groupe}),t:"Range tes élèves dans leurs groupes",x:"Réglages › Élèves et groupes",b:'<button class="btn sm p" data-kr-go="eleves">👥 Ranger</button>'});
  l.push({ok:!!ui.vuPrep,t:"Prépare ta dictée",x:"choisis les mots à apprendre, à écrire, à choisir",b:'<button class="btn sm p" data-tab="mots">🖌️ Préparer</button>'});
  l.push({ok:!!ui.imprime,t:"Imprime les fiches ou fais la dictée en ligne",x:"fiche, bandeau des mots, corrigé",b:'<button class="btn sm p" data-tab="imprimer">🖨️ Imprimer</button>'});
  return l;
}
P.guide=function(){
  if(S.ui.guideMasque)return "";
  var l=etapes(), faits=l.filter(function(e){return e.ok}).length; if(faits===l.length)return "";
  var suivant=l.findIndex(function(e){return !e.ok});
  return '<div class="card kgd"><div class="row" style="justify-content:space-between"><h2 style="margin:0">🧭 Que faire maintenant ? <span class="muted small">'+faits+' / '+l.length+'</span></h2><button class="btn sm" data-kp="masquer">Masquer</button></div><ol>'
   +l.map(function(e,i){return '<li class="'+(e.ok?'ok':i===suivant?'next':'')+'"><span class="kgdn" aria-hidden="true">'+(e.ok?'✓':i+1)+'</span><span style="flex:1;min-width:180px"><b>'+e.t+'</b>'+(e.ok?' <span class="small">· fait</span>':'')+'<br><small class="muted">'+e.x+'</small></span>'+(i===suivant?'<span class="row" style="gap:6px">'+e.b+'</span>':'')+'</li>'}).join("")+'</ol></div>';
};
P.vuPrep=function(){ if(!S.ui.vuPrep){S.ui.vuPrep=1;sauverLocal()} };

/* ---------- 2. aperçu avant le PDF ---------- */
var AP=null;
P.apercu=function(pages,nom){
  AP={pages:pages,nom:nom};
  ouvrir('<h2 style="margin-top:0">👀 Aperçu · '+pages.length+' page'+(pages.length>1?'s':'')+'</h2><p class="small muted" style="margin-top:0">Vérifie les pages, puis télécharge le PDF à imprimer.</p><div class="kap">'
    +pages.map(function(p){return '<div class="kapw"><div class="kaps">'+p+'</div></div>'}).join("")+'</div>'
    +'<div class="row end" style="margin-top:10px"><button class="btn" data-kp="apfermer">Fermer</button><button class="btn p" data-kp="apdl">⬇ Télécharger le PDF</button></div>');
  $("#dlg").style.maxWidth="980px";
};

/* ---------- 4. homophones « à la main » : tout ou rien ---------- */
function candidats(n){
  var par={}, ov=S.data.ov[n]||{};
  parse(n,"v").forEach(function(ps){ps.forEach(function(p){ var hc=homoCand(n,p); if(!hc)return;
    var g=par[hc.notion]=par[hc.notion]||{keys:[],choix:0,ex:{}}; g.keys.push(p.key); g.ex[p.key]=hc; if(ov[p.key]&&typeof ov[p.key]==="object")g.choix++; })});
  return par;
}
P.homoBar=function(n){
  var par=candidats(n), ks=Object.keys(par); if(!ks.length)return "";
  return '<div class="kpb"><span class="small"><b>Homophones « à la main »</b> dans ce texte :</span>'+ks.map(function(k){var g=par[k], nt=NOTIONS.find(function(x){return x[0]===k}), nom=nt?nt[1]:k;
    return '<span class="row" style="gap:6px"><span class="small">'+esc(nom)+' : '+g.keys.length+' mot'+(g.keys.length>1?'s':'')+(g.choix?' ('+g.choix+' en choix)':'')+'</span><button class="btn sm" data-kp="htous" data-nk="'+esc(k)+'" '+(g.choix===g.keys.length?'disabled':'')+'>Tous en choix</button><button class="btn sm" data-kp="haucun" data-nk="'+esc(k)+'" '+(g.choix?'':'disabled')+'>Aucun</button></span>'}).join("")+'</div>';
};

/* ---------- 7. mots à apprendre : automatique ou manuel ---------- */
var TXT_MM={auto:"l’outil complète ta liste avec des mots du texte (mots du livre, mots utiles) jusqu’au nombre voulu, et en propose si ta liste est vide ; tu peux les retirer ✕ ou les remplacer.",manuel:"seuls les mots que tu choisis (pinceau 📘) sont à apprendre ; l’outil n’en ajoute aucun."};
P.modeMots=function(n){
  var x=S.data.textes[n-1]; if(!x)return ""; var loc=x.motsMode||"", glob=S.data.motsMode||"auto", eff=loc||glob, nom={auto:"Automatique",manuel:"Manuel"};
  return '<div class="kpb" style="flex-direction:column;align-items:stretch"><div class="row" style="gap:6px"><span class="small"><b>Choisir les mots :</b></span>'
   +'<button class="chip sm" data-kmm="loc" data-v="" aria-pressed="'+(!loc)+'">Comme mes réglages ('+nom[glob]+')</button>'
   +'<button class="chip sm" data-kmm="loc" data-v="auto" aria-pressed="'+(loc==="auto")+'">Automatique</button>'
   +'<button class="chip sm" data-kmm="loc" data-v="manuel" aria-pressed="'+(loc==="manuel")+'">Manuel</button></div>'
   +'<span class="small muted"><b>'+nom[eff]+'</b> pour cette dictée : '+TXT_MM[eff]+'</span></div>';
};
P.modeMotsGlobal=function(){
  var glob=S.data.motsMode||"auto";
  return '<p class="small muted">Pour chaque dictée, les mots à apprendre peuvent être choisis <b>à la main</b> ou <b>automatiquement</b>. Ce réglage vaut pour toutes les dictées ; tu peux le changer pour une seule dictée dans « Préparer ».</p>'
   +'<div class="chips" role="group" aria-label="Mots à apprendre">'+[["auto","Automatique"],["manuel","Manuel"]].map(function(m){return '<button class="chip" data-kmm="glob" data-v="'+m[0]+'" aria-pressed="'+(glob===m[0])+'">'+m[1]+'</button>'}).join("")+'</div>'
   +'<p class="small" style="margin:8px 0 0"><b>Automatique</b> : '+TXT_MM.auto+'</p><p class="small" style="margin:4px 0 0"><b>Manuel</b> : '+TXT_MM.manuel+'</p>';
};
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kmm]"); if(!b)return; var v=b.dataset.v;
  if(b.dataset.kmm==="glob"){S.data.motsMode=v}
  else {var x=S.data.textes[S.ui.cur]; if(!x)return; if(v)x.motsMode=v; else delete x.motsMode}
  if(window.KitG)KitG.reset(); modifier(); rafraichir();
});

/* ---------- 6. signaler un problème ---------- */
/* formulaire Google de l'auteur : sans compte, sans adresse affichée ; XVERSIONX est remplacé par la version de l'outil */
var FORM="https://docs.google.com/forms/d/e/1FAIpQLScRmFUJgJ4kNZ6jwvz7tZdnRL4aFQwQHmkFy_baqGI9o-Ufcg/viewform?usp=pp_url&entry.847240816=XVERSIONX";
var DEPOT="https://github.com/xaviergougaud1-netizen/outils-classe/issues/new";
function corps(){return "Outil : Dictées adaptées "+VERSION+"\nNavigateur : "+navigator.userAgent+"\n\nCe qui se passe (ou mon idée) :\n\n\nCe que j'attendais :\n\n(Merci de n'écrire aucun prénom d'élève.)"}
P.signaler=function(){
  var url=FORM.replace("XVERSIONX",encodeURIComponent("Dictées adaptées "+VERSION));
  var gh=DEPOT+"?title="+encodeURIComponent("Dictées adaptées : ")+"&body="+encodeURIComponent(corps());
  return '<div class="hrow" style="margin-top:8px"><span>Un problème, une idée, une question ?<br><small class="muted">Un petit formulaire, sans compte. N’y écris aucun prénom d’élève. Il faut internet pour l’envoyer.</small></span><a class="btn sm" href="'+url+'" target="_blank" rel="noopener">💬 Signaler / proposer</a></div>'
   +'<p class="small muted" style="margin:4px 0 0">Tu as un compte GitHub ? Tu peux aussi utiliser la <a href="'+gh+'" target="_blank" rel="noopener">page de suivi publique</a>.</p>';
};

/* ---------- 3. listes de mots par groupe (« Coche les mots que tu as appris ») ---------- */
function groupesListe(){
  if(window.KitG&&KitG.visible(S.data))return KitG.groupes(S.data).map(function(g){return {id:g.id,nom:g.nom,cc:KitG.couleur(g.couleur)}});
  return [{id:"v",nom:"",cc:"#5B6878"}];
}
P.carteListes=function(){
  if(!D.length)return "";
  var u=S.ui, a=Math.min(u.lstA||1,D.length), b=Math.min(u.lstB||D.length,D.length), gs=groupesListe(), gid=u.lstG||"tous";
  function opts(sel){return D.map(function(d,i){return '<option value="'+(i+1)+'"'+((i+1)===sel?" selected":"")+'>Dictée '+(i+1)+' · '+esc(d.t)+'</option>'}).join("")}
  return '<div class="card"><h2 style="margin-top:0">📋 Liste des mots à apprendre, par groupe</h2><p class="small muted">Une feuille à cocher par groupe (une case devant chaque mot), pour les élèves. Choisis les dictées à mettre dessus.</p>'
   +'<div class="row"><label class="small" style="flex:1 1 100%">De<br><select id="klA" style="max-width:100%" aria-label="Première dictée">'+opts(a)+'</select></label><label class="small" style="flex:1 1 100%">à<br><select id="klB" style="max-width:100%" aria-label="Dernière dictée">'+opts(b)+'</select></label>'
   +(gs.length>1?'<label class="small">Pour<select id="klG" aria-label="Groupe"><option value="tous">Tous les groupes</option>'+gs.map(function(g){return '<option value="'+esc(g.id)+'"'+(g.id===gid?" selected":"")+'>'+esc(g.nom)+'</option>'}).join("")+'</select></label>':'')
   +'<button class="btn p" data-kp="listes">Préparer le PDF</button></div></div>';
};
P.pagesListes=function(a,b,gid){
  var gs=groupesListe().filter(function(g){return gid==="tous"||g.id===gid}), pages=[];
  gs.forEach(function(g){
    var items=[]; for(var n=a;n<=b;n++){
      var nb=(g.id==="v")?S.data.nbDefaut:KitG.nbGroupe(S.data,g.id,n), m=motsEl(n,g.id).slice(0,nb), ord=(D[n-1].mots||[]).map(cle);
      /* ordre de la liste de la méthode (et non celui du groupe) */
      var rg=function(w){var k=cle(w),i=ord.findIndex(function(o){return o===k||pluriel(o)===k||pluriel(k)===o});return i<0?999:i};
      m=m.map(function(w,i){return {w:w,i:i}}).sort(function(a,b){return rg(a.w)-rg(b.w)||a.i-b.i}).map(function(x){return x.w});
      items.push({n:n,m:m}); }
    var i=0, tot=0, lots=[];
    while(i<items.length){ var par=15, ch=items.slice(i,i+par); if(ch.some(function(x){return x.m.length>17})){par=10;ch=items.slice(i,i+par)} lots.push(ch); i+=par; }
    tot=lots.length;
    lots.forEach(function(ch,pi){
      var blocs=ch.map(function(it){
        return '<div style="break-inside:avoid;min-width:0"><div style="background:'+g.cc+';color:#fff;font-weight:700;font-size:13px;padding:3px 8px;border-radius:5px">Dictée '+it.n+'</div>'
         +'<div style="font-size:9.5px;line-height:1.2;color:#5B6878;margin:2px 0 4px;height:23px;overflow:hidden">'+esc(D[it.n-1].t)+'</div>'
         +it.m.map(function(w){return '<div style="font-size:12px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">☐ '+esc(lib(w))+'</div>'}).join("")+'</div>'}).join("");
      pages.push('<div class="page"><div class="ph" style="border-bottom-color:'+g.cc+'"><b>Mots à apprendre'+(g.nom?' · '+esc(g.nom):'')+'</b><span>Prénom : ………………………'+(tot>1?' · '+(pi+1)+'/'+tot:'')+'</span></div>'
        +'<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px 10px;margin-top:8px;align-content:start;flex:1">'+blocs+'</div>'
        +'<div class="foot">Coche les mots que tu as appris · Dictée adaptée · Outils de classe partagés</div></div>');
    });
  });
  return pages;
};

/* ---------- clics ---------- */
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kp]"); if(!b)return; var a=b.dataset.kp, n=S.ui.cur+1;
  if(a==="masquer"){S.ui.guideMasque=1;sauverLocal();rafraichir();toast("Guide masqué · Réglages › Affichage et aide pour le revoir");return}
  if(a==="montrer"){S.ui.guideMasque=0;sauverLocal();toast("Le guide est revenu dans « Mes dictées »");return}
  if(a==="sanseleves"){S.ui.guideSansEleves=1;sauverLocal();rafraichir();return}
  if(a==="listes"){ var A=+$("#klA").value, B=+$("#klB").value, G=($("#klG")||{}).value||"tous"; if(A>B){var t=A;A=B;B=t}
    S.ui.lstA=A;S.ui.lstB=B;S.ui.lstG=G; sauverLocal(); var pg=P.pagesListes(A,B,G); if(!pg.length){toast("Rien à imprimer");return}
    P.apercu(pg,"Mots_a_apprendre_dictees_"+A+"_a_"+B+(G==="tous"?"":"_"+slug((groupesListe().filter(function(g){return g.id===G})[0]||{}).nom||"groupe"))+".pdf"); return; }
  if(a==="apfermer"){fermer();return}
  if(a==="apdl"){var x=AP; fermer(); S.ui.imprime=1; sauverLocal(); if(x)setTimeout(function(){versPdf(x.pages,x.nom)},80); return}
  if(a==="htous"||a==="haucun"){ var g=candidats(n)[b.dataset.nk]; if(!g)return;
    g.keys.forEach(function(k){ if(a==="htous"){var hc=g.ex[k]; setOv(n,k,{o:hc.o,k:hc.k})} else {var o=(S.data.ov[n]||{})[k]; if(o&&typeof o==="object")setOv(n,k,undefined)} });
    modifier(); rafraichir(); toast(a==="htous"?g.keys.length+" mot"+(g.keys.length>1?"s":"")+" en choix":"Plus aucun choix pour cet homophone"); return; }
});
})();
