/* Dictées adaptées 3.0 · écrans du fichier partagé et des premiers pas (kit seulement ; chargé après kit-fichier.js).
   Boutons : attribut data-kf. Utilise, au moment des clics, les fonctions de la page : S, esc, fdate, toast, ouvrir, fermer, modifier, rendre, kitPrep. */
(function(){
'use strict';
var K=window.KitClasseur, KF=window.KitFichier; if(!K||!KF)return;
var UI={}; window.KitFichierUI=UI;
function $(s){return document.querySelector(s)}
function nomCl(){return (S.data.cl&&S.data.cl.nom)||"Ma méthode"}
var TYPES=[{description:"Méthode de dictée",accept:{"application/json":[".json"]}}];

/* ---------- la carte « Mon classeur » : où est enregistré le classeur ---------- */
UI.carte=function(){
  var h='<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)"><h3 style="margin:0 0 6px;font-size:16px">🗂️ Enregistrer dans un fichier partagé</h3>';
  if(!KF.possible)return h+'<p class="small muted" style="margin:0">Ton navigateur ne peut pas enregistrer directement dans un fichier (Chrome ou Edge sur ordinateur le permettent). Pour continuer sur un autre ordinateur ou avec un collègue : <b>exporte la méthode</b>, puis ouvre le fichier là-bas (« 📥 Ouvrir un fichier reçu »).</p></div>';
  if(!KF.lie())return h+'<p class="small muted">Place le fichier dans un dossier synchronisé (apps.education, Nextcloud, Drive pour ordinateur, OneDrive) : tes dictées se retrouvent sur tes autres ordinateurs, et deux collègues peuvent travailler sur la même méthode.</p>'
    +'<div class="row"><button class="btn p" data-kf="sous">💾 Enregistrer dans un fichier…</button><button class="btn" data-kf="ouvrir">📂 Ouvrir un fichier partagé…</button></div></div>';
  return h+'<p class="small" style="margin:0 0 6px">Fichier : <b>'+esc(KF.nomFichier())+'</b><br><span class="muted">'+esc(KF.texte())+'</span></p>'
    +'<div class="row">'+(KF.etat()==="reprendre"?'<button class="btn p" data-kf="reprendre">Reprendre cette méthode</button>':'<button class="btn" data-kf="sync">↻ Mettre à jour maintenant</button>')+'<button class="btn" data-kf="delier">Ne plus utiliser ce fichier</button></div>'
    +'<p class="small muted" style="margin:8px 0 0">Si Nextcloud ou Drive crée une copie « conflit », ouvre-la avec « 📂 Ouvrir un fichier partagé » : les deux versions sont fusionnées.</p></div>';
};
UI.bandeau=function(){
  if(!KF.lie()||KF.etat()!=="reprendre")return "";
  return '<div class="card" style="border-color:var(--yel-b);background:var(--yel);color:var(--ink)"><p style="margin:0 0 8px"><b>Ta méthode est reliée au fichier « '+esc(KF.nomFichier())+' ».</b> Le navigateur demande un clic pour le rouvrir.</p><button class="btn p" data-kf="reprendre">Reprendre cette méthode</button></div>';
};

/* ---------- conflit : la même dictée modifiée des deux côtés ---------- */
var CH={};
UI.conflits=function(ids,loc,dist){
  CH={}; var tit=function(c,id){var x=(c.dictees||[]).filter(function(d){return d.id===id})[0]; return x?x:{t:"?",maj:""}};
  var h='<h2 style="margin-top:0">Deux versions d’une même dictée</h2><p class="small muted">Cette dictée a été modifiée sur cet ordinateur <b>et</b> sur un autre. Choisis la version à garder (l’autre n’est pas gardée).</p>';
  ids.forEach(function(id){var a=tit(loc,id),b=tit(dist,id);
    h+='<div class="kgex" data-kfid="'+esc(id)+'"><span style="width:100%"><b>'+esc(a.t||b.t||"Dictée")+'</b></span>'
     +'<button class="chip" data-kf="ch" data-id="'+esc(id)+'" data-v="l" aria-pressed="false">Garder ma version · '+esc(a.maj?fdate(a.maj):"")+'</button>'
     +'<button class="chip" data-kf="ch" data-id="'+esc(id)+'" data-v="d" aria-pressed="false">Garder celle de l’autre ordinateur · '+esc(b.maj?fdate(b.maj):"")+'</button></div>'; });
  h+='<div class="row end" style="margin-top:12px"><button class="btn" data-kf="plustard">Plus tard</button><button class="btn p" id="kfval" data-kf="valider" disabled>Valider</button></div>';
  window.ouvrir(h,true);
  UI._ids=ids;
};

/* ---------- clics ---------- */
function choisirFichierSous(){
  var nom=K.slugNom(nomCl())+".json";
  return window.showSaveFilePicker({suggestedName:nom,types:TYPES}).then(function(h){
    return KF.lier(h).then(function(){
      if(KF.etat()==="autre"){return KF.delier().then(function(){toast("Ce fichier contient une autre méthode : choisis un autre nom.")})}
      toast("Méthode enregistrée dans « "+h.name+" ».");
    });
  }).catch(function(e){ if(e&&e.name==="AbortError")return; toast("Impossible d’enregistrer dans ce fichier.") }).then(function(){rendre.garder=true;rendre()});
}
function ouvrirPartage(){
  return window.showOpenFilePicker({types:TYPES,multiple:false}).then(function(hs){
    var h=hs[0]; return h.getFile().then(function(f){return f.text()}).then(function(t){
      var p; try{p=JSON.parse(t)}catch(e){toast("Ce fichier est illisible.");return}
      var v=K.verifier(p); if(!v.ok){K.ui.message(esc(v.message));return}
      var c=v.classeur;
      if(c.id===K.id()){return KF.lier(h).then(function(){rendre.garder=true;rendre();toast("Fichier relié : les deux versions sont fusionnées.")})}
      if(!K.ui.ranger()){K.ui.message(K.ui.PLEIN);return}
      if(!K.resume(c.id)){var d=K.depuisClasseur(c); if(!K.poser(d)){K.ui.message(K.ui.PLEIN);return}}
      return KF.lierPour(c.id,h).then(function(){K.ui.quitter(c.id);K.activer(c.id);K.ui.relancer("Méthode « "+(c.nom||"méthode")+" » ouverte depuis le fichier partagé.")});
    });
  }).catch(function(e){ if(e&&e.name==="AbortError")return; toast("Impossible d’ouvrir ce fichier.") });
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kf]"); if(!b)return; var a=b.dataset.kf;
  if(a==="sous"){choisirFichierSous();return}
  if(a==="ouvrir"){ouvrirPartage();return}
  if(a==="sync"){KF.synchroniser(true).then(function(ok){toast(ok?"Méthode à jour.":"Pas encore enregistré dans le fichier : réessaie dans un instant.");rendre.garder=true;rendre()});return}
  if(a==="reprendre"){KF.reprendre().then(function(ok){toast(ok?"Méthode reprise.":"Le navigateur n’a pas donné l’accès au fichier.");rendre.garder=true;rendre()});return}
  if(a==="delier"){KF.delier().then(function(){toast("La méthode n’est plus reliée à ce fichier (elle reste sur cet ordinateur).");rendre.garder=true;rendre()});return}
  if(a==="ch"){CH[b.dataset.id]=b.dataset.v; document.querySelectorAll('[data-kf=ch][data-id="'+b.dataset.id+'"]').forEach(function(x){x.setAttribute("aria-pressed",x===b)});
    var tout=(UI._ids||[]).every(function(i){return CH[i]}); var v=$("#kfval"); if(v)v.disabled=!tout; return}
  if(a==="valider"){var ch=Object.assign({},CH); fermer(); KF.conflitFini(); setTimeout(function(){KF.synchroniser(true,ch).then(function(){rendre.garder=true;rendre()})},60); return}
  if(a==="plustard"){fermer(); KF.conflitFini(); return}
  pas(a,b);
});

/* ---------- premiers pas ---------- */
var FLAG="kit-dictees-premiers-pas", P={etape:1,retz:false,nbg:1,noms:""};
function dejaVu(){try{return !!localStorage.getItem(FLAG)}catch(e){return true}}
function marquerVu(){try{localStorage.setItem(FLAG,"1")}catch(e){}}
function lirePas(){var t=$("#kfnoms"); if(t)P.noms=t.value}
var AIDE='<details style="margin:8px 0"><summary class="small" style="cursor:pointer;font-weight:700">C’est quoi une dictée adaptée ?</summary><p class="small muted" style="margin:6px 0 0">Tous les élèves ont le même texte, mais n’écrivent pas tout : certains mots sont <b>donnés</b> (déjà écrits), d’autres sont <b>à écrire</b> (les mots appris), d’autres <b>à choisir</b> entre plusieurs formes (a / à, et / est…). Tu règles tout cela mot par mot, et l’outil prépare la fiche, le bandeau des mots et le corrigé.</p></details>';
function ecran(){
  var n=P.etape, h='<p class="small muted" style="margin:0">Premiers pas · '+n+" / 4 · tu pourras tout changer dans Réglages</p>";
  if(n===1){
    h+='<h2 style="margin:4px 0 8px">Ma méthode</h2>'+AIDE
     +'<div class="chips" role="group" aria-label="Méthode"><button class="chip" data-kf="pas-m" data-v="libre" aria-pressed="'+!P.retz+'">Mes propres dictées</button><button class="chip" data-kf="pas-m" data-v="retz" aria-pressed="'+P.retz+'">Dictées Histoire des arts de Retz</button></div>'
     +(P.retz?'<p class="small muted">Trois groupes seront créés : jaune, vert, violet. Les textes du livre ne sont pas fournis : tape-les, importe ton PDF, ou ouvre la méthode d’un collègue ci-dessous.</p>':'')
     +'<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><p class="small" style="margin:0 0 6px"><b>Un collègue t’a donné un fichier ?</b> Pas besoin de remplir la suite.</p>'+KitRecevoir.bouton()+'</div>';
  } else if(n===2){
    h+='<h2 style="margin:4px 0 8px">Groupes</h2><p class="small muted">Des groupes permettent des dictées plus ou moins longues, avec plus ou moins de mots à apprendre. Chaque élève est rangé dans un groupe.</p>';
    if(P.retz)h+='<p>🟡 Jaune · 🟢 Vert · 🟣 Violet</p>';
    else h+='<div class="chips" role="group" aria-label="Groupes">'+[[1,"Pas de groupes"],[2,"2 groupes"],[3,"3 groupes"],[4,"4 groupes"]].map(function(x){return '<button class="chip" data-kf="pas-g" data-v="'+x[0]+'" aria-pressed="'+(P.nbg===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>';
  } else if(n===3){
    var cl=(window.MaClasse&&MaClasse.charger().eleves)||[];
    h+='<h2 style="margin:4px 0 8px">Élèves</h2><p class="small muted">Un prénom (ou des initiales) par ligne. Ils restent sur cet ordinateur ; ne les mets que si tu en as besoin.</p>'
     +(cl.length?'<button class="btn sm" data-kf="pas-classe">Reprendre « Ma classe » ('+cl.length+' élèves)</button>':'')
     +'<textarea id="kfnoms" rows="6" style="width:100%;margin-top:6px;font:inherit;border:2px solid var(--line);border-radius:12px;padding:8px" aria-label="Prénoms, un par ligne">'+esc(P.noms)+'</textarea>'
     +(P.nbg>1||P.retz?'<p class="small muted">Tu les rangeras dans leurs groupes ensuite : Réglages › Élèves.</p>':'');
  } else {
    h+='<h2 style="margin:4px 0 8px">Où enregistrer ?</h2>'
     +(KF.possible?'<p class="small muted">Pour retrouver ta méthode sur un autre ordinateur ou la partager, enregistre-la dans un fichier, dans un dossier synchronisé (apps.education, Nextcloud, Drive, OneDrive).</p><div class="row"><button class="btn p" data-kf="pas-fichier">💾 Choisir un fichier…</button></div>'
       :'<p class="small muted">Ton navigateur ne peut pas enregistrer directement dans un fichier (Chrome ou Edge sur ordinateur le permettent). Tu pourras toujours exporter la méthode et l’ouvrir ailleurs : Réglages › Ma méthode de dictée.</p>');
  }
  h+='<div class="row end" style="margin-top:12px">'+(n>1?'<button class="btn" data-kf="pas-prec">← Retour</button>':'')+'<button class="btn" data-kf="'+(n<4?"pas-passer":"pas-fin")+'">'+(n<4?"Passer":"Seulement sur cet ordinateur pour l’instant")+'</button>'+(n<4?'<button class="btn p" data-kf="pas-suiv">Suivant →</button>':'')+'</div>';
  return h;
}
function appliquer(){
  var d=S.data, retz=P.retz;
  if(retz){var g=K.nouveauCl("","retz",d.nbDefaut||8); d.cl.methode="retz"; d.cl.groupes=g.groupes; d.cl.groupesVisibles=true; d.nbDefaut=g.groupes[0].nb;}
  else if(P.nbg>1&&window.KitG){KitG.activer(d,true); while(d.cl.groupes.length<P.nbg)KitG.ajouterGroupe(d); while(d.cl.groupes.length>P.nbg)KitG.retirerGroupe(d,d.cl.groupes[d.cl.groupes.length-1].id);}
  var noms=String(P.noms||"").split(/\n+/).map(function(x){return x.trim()}).filter(Boolean).slice(0,60);
  noms.forEach(function(p,i){d.eleves.push({id:"e"+Date.now().toString(36)+i,prenom:p,nb:(window.KitG?null:d.nbDefaut),det:true,pro:true,niv:"v"})});
  if(d.cl)d.cl.auto=false;
  if(window.KitG)KitG.reset(); modifier(); rendre();
  if(noms.length&&(P.nbg>1||retz))toast("Range maintenant tes élèves dans leurs groupes : Réglages › Élèves.");
}
function pas(a,b){
  if(a.indexOf("pas")!==0||a==="pas-rev")return;
  if(a==="pas-m")P.retz=(b.dataset.v==="retz");
  else if(a==="pas-g")P.nbg=+b.dataset.v;
  else if(a==="pas-classe"){var cl=(window.MaClasse&&MaClasse.charger().eleves)||[]; lirePas(); P.noms=cl.map(function(x){return x.prenom}).join("\n")}
  else if(a==="pas-prec"){lirePas();P.etape=Math.max(1,P.etape-1)}
  else if(a==="pas-suiv"||a==="pas-passer"){lirePas();P.etape=Math.min(4,P.etape+1)}
  else if(a==="pas-fin"){lirePas();fermer();appliquer();return}
  else if(a==="pas-fichier"){lirePas();fermer();appliquer();setTimeout(choisirFichierSous,80);return}
  $("#dlg").innerHTML=ecran();
}
UI.premiersPas=function(){P={etape:1,retz:false,nbg:1,noms:""}; marquerVu(); window.ouvrir(ecran())};
UI.carteAide=function(){return '<div class="row" style="margin-top:10px"><button class="btn sm" data-kf="pas-rev">🧭 Revoir les premiers pas</button></div>'};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-kf=pas-rev]"); if(b){if(S.data.textes.length||S.data.eleves.length){toast("Les premiers pas servent à une méthode vide : crée une nouvelle méthode (📚 Mes méthodes).");return} UI.premiersPas()}});

/* ---------- au démarrage ---------- */
UI.demarrer=function(){
  var attendre=KF.demarrer();
  var cl=S.data&&S.data.cl;
  if(K.actif()&&cl&&cl.auto&&!S.data.textes.length&&!S.data.eleves.length&&!dejaVu()&&!K.ancien())setTimeout(function(){if(!document.querySelector("#ov.on"))UI.premiersPas()},400);
  return attendre;
};
})();
