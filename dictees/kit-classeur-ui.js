/* Dictées adaptées 3.0 · écrans du classeur (kit seulement, chargé par dictees/index.html quand MODE_APP, après kit-classeur.js).
   Utilise, au moment des clics seulement, les fonctions de la page : S, HIST, esc, fdate, toast, ouvrir, fermer, confirmer, enregistrer, modifier, rendre, sauverLocal.
   Boutons : attribut data-kl (jamais data-act, réservé à la page). */
(function(){
'use strict';
var K=window.KitClasseur; if(!K)return;
var MSG=K.cles.MSG;
function $(s){return document.querySelector(s)}
function nom(){return (window.S&&S.data&&S.data.cl&&S.data.cl.nom)||"Ma méthode"}
function quand(iso){return iso?fdate(iso):"jamais"}
function pluriel(n,m,p){return n+" "+(n>1?p:m)}
function message(html){ouvrir('<p style="margin-top:0">'+html+'</p><div class="row end"><button class="btn p" data-kl="fermer">OK</button></div>')}
/* fermer la fenêtre en cours puis en ouvrir une autre (la page empile l'historique à chaque fenêtre) */
function puis(fn){fermer();setTimeout(fn,60)}
function relancer(texte){try{sessionStorage.setItem(MSG,texte)}catch(e){} location.reload()}

/* ---------- ce que la page affiche ---------- */
K.enTete=function(){
  if(K.actif())return '<button class="chip sm" data-kl="accueil" title="Mes méthodes de dictée" aria-label="Méthode « '+esc(nom())+' ». Changer de méthode">📚 '+esc(nom())+' ▾</button>';
  return '<button class="chip sm" data-kl="accueil" aria-label="Méthodes de dictée">📚 Pas encore de méthode</button>';
};
K.etat=function(){ if(window.KitFichier&&KitFichier.lie())return "Méthode « "+nom()+" » · "+KitFichier.texte(); return "✓ Méthode « "+nom()+" » · enregistrée sur cet ordinateur · "+fdate(S.data.maj)};
K.bandeau=function(){
  if(window.KitFichierUI&&KitFichierUI.bandeau()&&!K.ancien())return KitFichierUI.bandeau();
  if(!K.ancien())return ""; try{if(sessionStorage.getItem("kit-dictees-plustard"))return ""}catch(e){}
  return '<div class="card" style="border-color:var(--yel-b);background:var(--yel);color:var(--ink)"><p style="margin:0 0 8px"><b>Tes dictées sont toujours là.</b> Range-les dans une méthode de dictée pour les retrouver sur un autre ordinateur, ou les partager avec un collègue.</p>'
    +'<div class="row"><button class="btn p" data-kl="migrer">📚 Créer ma méthode de dictée</button><button class="btn" data-kl="plustard">Plus tard</button></div></div>';
};
K.carte=function(){
  var h='<div class="card" id="klcarte"><h2 style="margin-top:0">📚 Ma méthode de dictée</h2>';
  if(!K.actif()){
    return h+'<p class="small muted">Tes dictées sont enregistrées seulement dans ce navigateur. Dans une méthode de dictée, tu pourras les exporter, les retrouver sur un autre ordinateur et en avoir plusieurs.</p>'
      +'<div class="row"><button class="btn p" data-kl="migrer">📚 Créer ma méthode de dictée</button><button class="btn" data-kl="accueil">Ouvrir une méthode…</button></div></div>';
  }
  var sec=K.listeSecours();
  h+='<label class="small" style="display:block">Nom de la méthode<input type="text" id="klnom2" value="'+esc(nom())+'" style="display:block;margin-top:4px;width:100%;max-width:420px" aria-label="Nom de la méthode"></label>'
   +'<p class="small muted">'+pluriel(S.data.textes.length,"dictée","dictées")+' · '+pluriel(S.data.eleves.length,"élève","élèves")+' · enregistrée sur cet ordinateur. '
   +'Pour continuer sur un autre ordinateur : <b>exporte la méthode</b>, puis ouvre le fichier là-bas (📚 Mes méthodes › Ouvrir une méthode).</p>'
   +'<div class="row"><button class="btn p" data-kl="export">💾 Exporter la méthode</button><button class="btn" data-kl="accueil">📚 Mes méthodes…</button></div>';
  if(sec.length)h+='<details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700">Copies de sécurité ('+sec.length+')</summary><p class="small muted">Faites automatiquement avant de remplacer une méthode par un fichier. « Rouvrir » en fait une nouvelle méthode ; la tienne n’est pas touché.</p>'
    +sec.map(function(c){return '<div class="drow"><span class="t">'+esc(c.nom)+'<small>'+esc(quand(c.date))+' · '+pluriel(c.dictees,"dictée","dictées")+'</small></span><button class="btn sm" data-kl="secours" data-cle="'+esc(c.cle)+'">Rouvrir</button></div>'}).join("")+'</details>';
  return h+(window.KitFichierUI?KitFichierUI.carte()+KitFichierUI.carteAide():'')+'</div>';
};

/* ---------- Ressources : méthodes prêtes, rangées dans dictees/ressources/ ---------- */
var RESSOURCES=[
  {f:"histoire-des-arts-retz.json",nom:"Dictées Histoire des arts (Retz)",note:"26 dictées · 3 groupes (jaune, vert, violet)"},
  {f:"en-route-pour-la-dictee-cm.json",nom:"En route pour la dictée CM",note:"30 dictées"}
];

/* ---------- Mes classeurs ---------- */
function accueil(){
  var h='<h2 style="margin-top:0">📚 Mes méthodes de dictée</h2>'
   +'<p class="small muted">Une méthode de dictée contient tes dictées, tes élèves, tes groupes et tes réglages. Tu peux en avoir plusieurs (une par classe, une par manuel…) et en ouvrir une à la fois.</p>';
  if(K.ancien())h+='<div class="card" style="border-color:var(--yel-b)"><p style="margin:0 0 8px">Tes dictées actuelles ne sont pas encore dans une méthode de dictée.</p><button class="btn p" data-kl="migrer">📚 Créer ma méthode de dictée</button></div>';
  var L=K.liste();
  h+=L.map(function(c){var ouvert=c.id===K.id();
    return '<div class="drow"><span class="t">'+esc(c.nom)+(ouvert?' <small style="display:inline">· ouvert</small>':'')+'<small>'+pluriel(c.dictees,"dictée","dictées")+' · '+pluriel(c.eleves,"élève","élèves")+' · modifié '+esc(quand(c.maj))+'</small></span>'
      +'<span class="row" style="gap:4px;flex-wrap:nowrap">'+(ouvert?'':'<button class="btn sm" data-kl="ouvrir" data-id="'+esc(c.id)+'">Ouvrir</button><button class="btn sm" data-kl="retirer" data-id="'+esc(c.id)+'" aria-label="Retirer cette méthode de cet ordinateur">🗑</button>')+'</span></div>'}).join("");
  h+='<details style="margin-top:12px"><summary class="small" style="cursor:pointer;font-weight:700">📖 Ressources : méthodes toutes prêtes ('+RESSOURCES.length+')</summary><p class="small muted">Des méthodes déjà remplies, sans élèves. « Ouvrir » en fait une méthode à toi, que tu peux modifier ; le fichier d’origine ne change pas.</p>'
    +RESSOURCES.map(function(r){return '<div class="drow"><span class="t">'+esc(r.nom)+'<small>'+esc(r.note)+'</small></span><button class="btn sm" data-kl="ressource" data-f="'+esc(r.f)+'">Ouvrir</button></div>'}).join("")+'</details>';
  h+='<div class="row" style="margin-top:12px"><button class="btn p" data-kl="nouveau">＋ Nouvelle méthode</button><label class="btn">📥 Ouvrir une méthode (fichier)<input type="file" id="klopen" accept=".json,application/json" hidden></label><button class="btn" data-kl="fermer">Fermer</button></div>';
  ouvrir(h);
}
function demanderNom(titre,defaut,ok,suite,avecRetz){
  ouvrir('<h2 style="margin-top:0">'+titre+'</h2><label class="small" style="display:block">Nom de la méthode<input type="text" id="klnom" value="'+esc(defaut)+'" style="width:100%" aria-label="Nom de la méthode"></label>'
    +(avecRetz?'<label class="small" style="display:block;margin-top:10px"><input type="checkbox" id="klretz"> J’utilise les dictées « Histoire des arts » de Retz (3 groupes : jaune, vert, violet)</label><p class="small muted" style="margin:4px 0 0">Les textes du livre ne sont pas remplis : pour les avoir tout prêts, ouvre « Ressources » dans « Mes méthodes de dictée » ; sinon tape-les ou importe ton PDF.</p>':'')
    +'<div class="row end" style="margin-top:12px"><button class="btn" data-kl="fermer">Annuler</button><button class="btn p" id="klok">'+ok+'</button></div>');
  var f=$("#klnom"); setTimeout(function(){f.focus();f.select()},50);
  var go=function(){suite((f.value||"").trim()||defaut,!!($("#klretz")&&$("#klretz").checked))}; $("#klok").onclick=go; f.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();go()}};
}
/* dictées d'avant, jamais encore rangées dans un classeur : on les range avant de changer de classeur, pour qu'elles ne disparaissent pas de la vue */
function ranger(){
  if(!K.ancien())return true;
  var id=K.creerDepuis(S.data,"Mes dictées d’avant","libre",S.ui); return !!id;
}
/* le classeur créé tout seul au premier lancement, resté vide, ne reste pas à côté de celui qu'on ouvre */
function quitter(idCible){ if(K.actif()&&K.id()!==idCible&&S.data.cl&&S.data.cl.auto&&!S.data.textes.length&&!S.data.eleves.length)K.retirer(K.id()) }
var PLEIN="Il n’y a plus assez de place dans le navigateur. Exporte d’abord ta méthode actuelle (Réglages › Ma méthode de dictée), retire une méthode dont tu n’as plus besoin, puis réessaie.";
function migrer(){
  demanderNom("Créer ma méthode de dictée","Ma méthode","Créer la méthode",function(n){
    var id=K.creerDepuis(S.data,n,"libre",S.ui); if(!id){puis(function(){message(PLEIN)});return}
    K.activer(id); relancer("Méthode « "+n+" » créée : toutes tes dictées y sont.");
  });
}
function nouveau(){
  demanderNom("Nouvelle méthode de dictée","Ma méthode","Créer la méthode",function(n,retz){
    if(!ranger()){puis(function(){message(PLEIN)});return}
    var id=K.creerDepuis({theme:S.data.theme},n,retz?"retz":"libre"); if(!id){puis(function(){message(PLEIN)});return}
    quitter(id); K.activer(id); relancer("Méthode « "+n+" » créée.");
  },true);
}
function ouvrirLocal(id){
  if(!ranger()){message(PLEIN);return}
  var r=K.resume(id); if(!r){message("Cette méthode n’est plus sur cet ordinateur.");return}
  quitter(id); K.activer(id); K.noter(id); relancer("Méthode « "+r.nom+" » ouverte.");
}

/* ---------- exporter ---------- */
function exporter(){
  if(!K.actif()){message("Crée d’abord ta méthode : 📚 Créer ma méthode de dictée.");return}
  var faire=function(){
    var v=K.versClasseur(S.data); S.data.cl.suivi=v.suivi; HIST.last=JSON.stringify(S.data); sauverLocal();
    var f=K.slugNom(S.data.cl.nom)+"-"+K.jour()+".json";
    Promise.resolve(enregistrer(f,new Blob([JSON.stringify(v.classeur,null,1)],{type:"application/json"}))).then(function(ok){if(ok)toast("Méthode exportée : "+f)});
  };
  if(!S.data.eleves.length){faire();return}
  ouvrir('<h2 style="margin-top:0">💾 Exporter la méthode</h2><p>Ce fichier contient <b>les prénoms de tes élèves</b>. Garde-le pour toi ou pour le collègue qui a la même classe : ne le diffuse pas.</p>'
    +'<div class="row end"><button class="btn" data-kl="fermer">Annuler</button><button class="btn p" id="klgo">Exporter</button></div>');
  $("#klgo").onclick=function(){fermer();setTimeout(faire,60)};
}

/* méthode à partager : tout sauf les élèves (groupes, coupures, mots, choix, homophones, cycle), avec un nouvel identifiant */
function exporterModele(){
  if(!K.actif()){message("Crée d’abord ta méthode : 📚 Créer ma méthode de dictée.");return}
  ouvrir('<h2 style="margin-top:0">📤 Partager ma méthode</h2><p>Le fichier contient tes dictées, tes groupes, les mots à apprendre et à choisir, les homophones et le cycle. <b>Aucun élève</b> : ton collègue ajoutera les siens.</p>'
    +'<p class="small muted">Ne le donne qu’à des collègues qui ont le droit d’utiliser les textes (par exemple ceux qui ont le même livre).</p>'
    +'<div class="row end"><button class="btn" data-kl="fermer">Annuler</button><button class="btn p" id="klgo2">Créer le fichier</button></div>');
  $("#klgo2").onclick=function(){fermer();setTimeout(function(){
    var v=K.versClasseur(S.data), c=JSON.parse(JSON.stringify(v.classeur));
    c.eleves=[]; c.id=K.nouvelId("c"); c.partage=true;
    (c.dictees||[]).forEach(function(x){x.nbEleve={}});
    var f=K.slugNom(c.nom)+"-methode-"+K.jour()+".json";
    Promise.resolve(enregistrer(f,new Blob([JSON.stringify(c,null,1)],{type:"application/json"}))).then(function(ok){if(ok)toast("Méthode créée : "+f)});
  },60)};
}

/* ---------- ouvrir un fichier ---------- */
function depuisFichier(c,copie,libelle){
  var d=K.depuisClasseur(c);
  if(copie){d.cl.id=K.nouvelId("c");d.cl.nom=(d.cl.nom||"Méthode")+(libelle||" (copie)")}
  if(!K.poser(d))return false;
  quitter(d.cl.id); K.activer(d.cl.id); relancer("Méthode « "+d.cl.nom+" » ouverte : "+pluriel(d.textes.length,"dictée","dictées")+", "+pluriel(d.eleves.length,"élève","élèves")+"."); return true;
}
function remplacer(c){
  var id=c.id, actif=(id===K.id()), env=actif?{data:S.data,ui:S.ui}:JSON.parse(localStorage.getItem(K.cles.PRE+id)||"null");
  if(env&&env.data&&!K.secours(env.data)){message(PLEIN);return}
  var d=K.depuisClasseur(c); if(!K.poser(d,env&&env.ui)){message(PLEIN);return}
  quitter(id); K.activer(id); relancer("Méthode « "+d.cl.nom+" » remplacée par le fichier. Une copie de sécurité de l’ancienne est gardée (Réglages › Ma méthode de dictée).");
}
function ouvrirFichier(f){ f.text().then(ouvrirTexte).catch(function(){message("Ce fichier est illisible.")}) }
function ouvrirRessource(nom){
  fetch("ressources/"+encodeURIComponent(nom)).then(function(r){if(!r.ok)throw 0; return r.text()}).then(ouvrirTexte)
   .catch(function(){message("Cette ressource n’a pas pu être chargée (vérifie ta connexion).")});
}
function ouvrirTexte(t){
  Promise.resolve(t).then(function(t){
    var p; try{p=JSON.parse(t)}catch(e){message("Ce fichier est illisible.");return}
    var v=K.verifier(p); if(!v.ok){puis(function(){message(esc(v.message))});return}
    var c=v.classeur, local=K.resume(c.id);
    if(!ranger()){puis(function(){message(PLEIN)});return}
    if(!local){fermer();if(!depuisFichier(c,false))setTimeout(function(){message(PLEIN)},60);return}
    puis(function(){ouvrir('<h2 style="margin-top:0">Tu as déjà cette méthode</h2><p>« <b>'+esc(local.nom)+'</b> » est déjà sur cet ordinateur (modifié '+esc(quand(local.maj))+'). Le fichier date du '+esc(quand(c.maj))+'.</p>'
      +'<p class="small muted">« Remplacer » met le contenu du fichier à la place de celui de cet ordinateur ; une copie de sécurité de l’ancienne est faite automatiquement. « Garder les deux » ouvre le fichier comme une autre méthode.</p>'
      +'<div class="row end"><button class="btn" data-kl="fermer">Annuler</button><button class="btn" id="klcopie">Garder les deux</button><button class="btn p" id="klrempl">Remplacer</button></div>');
      $("#klcopie").onclick=function(){fermer();setTimeout(function(){if(!depuisFichier(c,true))message(PLEIN)},60)};
      $("#klrempl").onclick=function(){fermer();setTimeout(function(){remplacer(c)},60)}; });
  }).catch(function(){message("Ce fichier est illisible.")});
}

/* ---------- clics ---------- */
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kl]"); if(!b)return;
  var a=b.dataset.kl;
  if(a==="fermer")fermer();
  else if(a==="accueil")puis(accueil);
  else if(a==="migrer")puis(migrer);
  else if(a==="nouveau")puis(nouveau);
  else if(a==="export")exporter();
  else if(a==="exportmodele")exporterModele();
  else if(a==="ressource"){var fr=b.dataset.f; fermer(); setTimeout(function(){ouvrirRessource(fr)},60)}
  else if(a==="plustard"){try{sessionStorage.setItem("kit-dictees-plustard","1")}catch(x){} rendre()}
  else if(a==="ouvrir"){var id=b.dataset.id; fermer(); setTimeout(function(){ouvrirLocal(id)},60)}
  else if(a==="retirer"){var id2=b.dataset.id, r=K.resume(id2); if(!r)return;
    puis(function(){confirmer("Retirer la méthode « "+r.nom+" » de cet ordinateur ? Exporte-le d’abord si tu veux pouvoir le retrouver.","Retirer",function(){K.retirer(id2);toast("Méthode retirée de cet ordinateur");setTimeout(accueil,80)})})}
  else if(a==="secours"){var o=null; try{o=JSON.parse(localStorage.getItem(b.dataset.cle))}catch(x){}
    if(!o||!o.classeur){toast("Copie introuvable");return}
    fermer(); setTimeout(function(){if(!ranger()||!depuisFichier(o.classeur,true," (copie de sécurité)"))message(PLEIN)},60)}
});
document.addEventListener("change",function(e){
  var s=e.target; if(!s)return;
  if(s.id==="klopen"&&s.files&&s.files[0]){var f=s.files[0]; s.value=""; ouvrirFichier(f)}
  else if(s.id==="klnom2"&&K.actif()){var n=(s.value||"").trim(); if(!n){s.value=nom();return} if(n!==nom()){S.data.cl.nom=n;modifier();rendre();toast("Méthode renommée")}}
});

K.ui={ranger:ranger,quitter:quitter,relancer:relancer,message:message,puis:puis,PLEIN:PLEIN};
K.apresDemarrage=function(){
  if(K.actif())K.noter(K.id());
  if(window.KitFichierUI)KitFichierUI.demarrer();
  try{var m=sessionStorage.getItem(MSG); if(m){sessionStorage.removeItem(MSG);toast(m)}}catch(e){}
};
})();
