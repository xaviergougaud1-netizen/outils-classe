/* Dictées adaptées 3.0 · écrans des groupes (kit seulement ; chargé après kit-groupes.js).
   Fonctions de la page utilisées au moment des clics : S, esc, modifier, rendre, rafraichir, sauverLocal, toast, ouvrir, fermer, confirmer, parse, proposer, profil, nomPour, motsEl, ovDe, choixDe.
   Boutons : attribut data-kg (jamais data-act, réservé à la page). */
(function(){
'use strict';
var KG=window.KitG; if(!KG)return;
function $(s){return document.querySelector(s)}
function d(){return S.data}
function nCur(){return S.ui.cur+1}
function dot(g){return '<i class="gdot" style="background:'+KG.couleur(g.couleur)+'"></i>'}
function pl(n,a,b){return n+" "+(n>1?b:a)}

var st=document.createElement("style");
st.textContent=".gdot{display:inline-block;width:.8em;height:.8em;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid rgba(0,0,0,.3)}"
 +".gcut{display:inline-block;margin:0 4px;padding:1px 8px;border-radius:999px;border:2px solid var(--c);font-size:13px;font-weight:700;background:var(--paper);color:var(--ink);vertical-align:middle}"
 +".hg{opacity:.38}.xgd{display:inline-block;width:.55em;height:.55em;border-radius:50%;margin-left:2px;vertical-align:super;border:1px solid rgba(0,0,0,.35)}"
 +".brush.Z[aria-pressed=true]{border-color:var(--ok);background:var(--ok-bg)}.brush.X[aria-pressed=true]{border-color:var(--entete-on);background:var(--entete)}"
 +".kgrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.kgrow input[type=text]{flex:1;min-width:130px}"
 +".sw{width:28px;height:28px;border-radius:50%;border:3px solid transparent;cursor:pointer;padding:0}.sw[aria-pressed=true]{border-color:var(--ink)}"
 +".kgex{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}";
document.head.appendChild(st);

/* ---------- groupe d'un élève, pastille ---------- */
KG.pastille=function(e){ var g=KG.groupe(d(),KG.groupeDe(d(),e,nCur())); return g?' · '+dot(g)+esc(g.nom):""; };
KG.garderPinceau=function(){ if(!KG.visible(d())&&(S.ui.brush==="Z"||S.ui.brush==="X"))S.ui.brush="L"; };

/* ---------- qui est choisi : un élève ou la fiche sans prénom d'un groupe ---------- */
KG.pourOk=function(){
  var D=d(), el=D.eleves, gs=KG.groupes(D), ok=function(id){return el.some(function(e){return e.id===id})||gs.some(function(g){return "g:"+g.id===id||"gt:"+g.id===id})};
  if(!ok(S.ui.pour))S.ui.pour=el.length?el[0].id:"g:"+gs[gs.length-1].id;
  var q=S.ui.qui||"tous"; if(q!=="tous"&&!ok(q))q="tous"; if(q==="tous"&&!el.length)q="g:"+gs[gs.length-1].id; S.ui.qui=q;
};
KG.choixPour=function(){
  var D=d(), n=nCur(), h='<div class="chips" role="group" aria-label="Pour quel groupe ou quel élève">';
  KG.groupes(D).forEach(function(g){h+='<button class="chip" data-pour="g:'+g.id+'" aria-pressed="'+(S.ui.pour==="g:"+g.id)+'" title="Fiche sans prénom du groupe">'+dot(g)+esc(g.nom)+' ('+KG.nbGroupe(D,g.id,n)+' mots)</button>'});
  D.eleves.forEach(function(e){var r=KG.resoudre(D,e.id,n), g=KG.groupe(D,r.groupe);
    h+='<button class="chip" data-pour="'+e.id+'" aria-pressed="'+(S.ui.pour===e.id)+'">'+(g?dot(g):'')+esc(e.prenom||"Sans prénom")+' · '+r.nb+'</button>'});
  return h+'</div>';
};
KG.chipsQui=function(){ /* chips de l'onglet Imprimer */
  var D=d(), n=nCur(), qui=S.ui.qui||"tous", h="";
  if(D.eleves.length)h+='<button class="chip" data-qui="tous" aria-pressed="'+(qui==="tous")+'">Tous les élèves ('+D.eleves.length+')</button>';
  KG.groupes(D).forEach(function(g){h+='<button class="chip" data-qui="g:'+g.id+'" aria-pressed="'+(qui==="g:"+g.id)+'">Fiche sans prénom · '+dot(g)+esc(g.nom)+'</button>'});
  if(D.eleves.length)KG.groupes(D).forEach(function(g){var k=D.eleves.filter(function(e){return KG.groupeDe(D,e,n)===g.id}).length; if(k)h+='<button class="chip" data-qui="gt:'+g.id+'" aria-pressed="'+(qui==="gt:"+g.id)+'">Les '+pl(k,"élève","élèves")+' · '+dot(g)+esc(g.nom)+'</button>'});
  D.eleves.forEach(function(e){var r=KG.resoudre(D,e.id,n), g=KG.groupe(D,r.groupe);
    h+='<button class="chip" data-qui="'+e.id+'" aria-pressed="'+(qui===e.id)+'">'+(g?dot(g):'')+esc(e.prenom||"Sans prénom")+' · '+r.nb+'</button>'});
  return h;
};

/* ---------- Réglages : les groupes ---------- */
function carteDepuis(){ /* « un changement de groupe vaut à partir de… » */
  var T=d().textes; if(!T.length)return "";
  var cur=S.ui.depuis!==undefined?S.ui.depuis:(T[S.ui.cur]||{}).id;
  return '<label class="small" style="display:block;margin:8px 0">Un changement de groupe vaut à partir de : <select id="kgdepuis" aria-label="À partir de quelle dictée">'
   +'<option value=""'+(cur===""?" selected":"")+'>le début de l’année</option>'+T.map(function(x,i){return '<option value="'+esc(x.id)+'"'+(x.id===cur?" selected":"")+'>Dictée '+(i+1)+' : '+esc(x.t||"")+'</option>'}).join("")+'</select></label>';
}
KG.carteGroupes=function(){
  var D=d(); if(!KG.actif(D))return "";
  var vis=KG.visible(D), gs=KG.groupes(D);
  var h='<div class="card" id="kgcarte"><h2 style="margin-top:0">👥 Groupes</h2><p class="small muted">Tous tes élèves font la même dictée, ou bien tu prépares des textes plus ou moins longs selon les groupes : le premier groupe apprend quelques mots, le suivant les mêmes plus d’autres, et ainsi de suite.</p>'
   +'<div class="chips" role="group" aria-label="Groupes"><button class="chip" data-kg="vis" data-v="0" aria-pressed="'+!vis+'">Pas de groupes</button><button class="chip" data-kg="vis" data-v="1" aria-pressed="'+vis+'">Des groupes</button></div>';
  if(!vis)return h+'</div>';
  h+='<p class="small muted" style="margin:10px 0 0">Du texte le plus court (en haut) au plus long (en bas). Le dernier groupe a toujours le texte entier. Le nombre de mots est celui d’une dictée ordinaire : tu pourras le changer pour une dictée dans « Préparer ».</p>';
  gs.forEach(function(g,i){
    h+='<div class="kgrow">'+dot(g)+'<input type="text" value="'+esc(g.nom)+'" data-kgnom="'+g.id+'" aria-label="Nom du groupe">'
     +'<span class="step"><button class="btn sq" data-kg="gnb" data-g="'+g.id+'" data-d="-1" aria-label="Un mot de moins">−</button><b>'+g.nb+'</b><button class="btn sq" data-kg="gnb" data-g="'+g.id+'" data-d="1" aria-label="Un mot de plus">+</button></span>'
     +'<button class="btn sq" data-kg="gup" data-g="'+g.id+'" aria-label="Monter" '+(i?"":"disabled")+'>↑</button><button class="btn sq" data-kg="gdn" data-g="'+g.id+'" aria-label="Descendre" '+(i<gs.length-1?"":"disabled")+'>↓</button>'
     +'<button class="btn sq danger" data-kg="gdel" data-g="'+g.id+'" aria-label="Retirer le groupe" '+(gs.length>1?"":"disabled")+'>🗑</button>'
     +'<span class="row" style="gap:4px;width:100%" role="group" aria-label="Couleur">'+KG.COULEURS.map(function(c){return '<button class="sw" data-kg="gcol" data-g="'+g.id+'" data-c="'+c[0]+'" aria-pressed="'+(g.couleur===c[0])+'" aria-label="'+c[1]+'" title="'+c[1]+'" style="background:'+c[2]+'"></button>'}).join("")+'</span></div>';
  });
  h+='<div class="row" style="margin-top:8px"><button class="btn" data-kg="ajg" '+(gs.length>=5?"disabled":"")+'>＋ Ajouter un groupe</button></div>';
  return h+'</div>';
};
/* la ligne d'un élève dans Réglages › Élèves (remplace celle d'avant dans un classeur) */
KG.ligneEleve=function(e){
  var D=d(), vis=KG.visible(D), g0=KG.groupe(D,e.groupe), base=e.nb!=null?e.nb:(g0?KG.nbGroupe(D,g0.id,0):D.nbDefaut||8), n=nCur();
  var h='<div class="el"><input type="text" value="'+esc(e.prenom)+'" data-pre="'+e.id+'" aria-label="Prénom" placeholder="Prénom">'
   +'<span class="step" title="'+(e.nb!=null?"nombre de mots de cet élève":"comme son groupe")+'"><button class="btn sq" data-kg="enb" data-el="'+e.id+'" data-d="-1" aria-label="Un mot de moins">−</button><b style="'+(e.nb!=null?"":"font-weight:400;opacity:.75")+'">'+base+'</b><button class="btn sq" data-kg="enb" data-el="'+e.id+'" data-d="1" aria-label="Un mot de plus">+</button></span>'
   +(e.nb!=null?'<button class="btn sq sm" data-kg="enbr" data-el="'+e.id+'" title="Reprendre le nombre de son groupe" aria-label="Reprendre le nombre de son groupe">↺</button>':'')
   +'<button class="btn sq danger" data-delel="'+e.id+'" aria-label="Supprimer">🗑</button></div>';
  if(vis){
    var T=D.textes, ref=S.ui.depuis!==undefined?S.ui.depuis:(T[S.ui.cur]||{}).id, rn=ref===""?1:(KG.rangDe(D,ref)||n), gid=KG.groupeDe(D,e,rn);
    h+='<div class="chips" role="group" aria-label="Groupe de '+esc(e.prenom||"cet élève")+'" style="margin:0 0 8px 4px">'+KG.groupes(D).map(function(g){return '<button class="chip sm" data-kg="egr" data-el="'+e.id+'" data-g="'+g.id+'" aria-pressed="'+(!!e.groupe&&gid===g.id)+'">'+dot(g)+esc(g.nom)+'</button>'}).join("")
     +(e.groupe?'':'<span class="small" style="color:var(--ko);align-self:center">← choisis son groupe</span>')+'</div>';
    var ch=(e.hist||[]).filter(function(x){return x.groupe!==undefined}).map(function(x){var r=KG.rangDe(D,x.aPartirDe), g=KG.groupe(D,x.groupe); return r&&r<Infinity&&g?"dès la dictée "+r+" : "+g.nom:""}).filter(Boolean);
    if(ch.length)h+='<p class="small muted" style="margin:-4px 0 8px 4px">Change de groupe : '+esc(ch.join(" · "))+'</p>';
  }
  return h;
};
KG.enteteEleves=function(){return KG.visible(d())?carteDepuis():""};

/* ---------- Préparer ---------- */
KG.pinceaux=function(){ return KG.visible(d())&&KG.groupes(d()).length>1?[["Z","✂️","Longueur","Où s’arrête le texte de chaque groupe"],["X","🎯","Selon le groupe","Exception pour un groupe : ce mot est donné, à écrire ou à choisir autrement pour un groupe"]]:[]; };
KG.stepNb=function(pour,nb){
  var D=d(), n=nCur(), e=D.eleves.filter(function(x){return x.id===pour})[0], por=S.ui.nbPort||"apartir";
  return '<span class="step"><button class="btn sq" data-kg="nb" data-who="'+esc(pour)+'" data-d="-1" aria-label="Un mot de moins">−</button><b>'+nb+'</b><button class="btn sq" data-kg="nb" data-who="'+esc(pour)+'" data-d="1" aria-label="Un mot de plus">+</button></span>'
   +'</div><div class="chips" role="group" aria-label="Ce réglage vaut" style="margin:0 0 8px"><span class="small muted" style="align-self:center">Ce nombre vaut :</span>'
   +'<button class="chip sm" data-kg="portee" data-p="apartir" aria-pressed="'+(por==="apartir")+'">à partir de cette dictée</button><button class="chip sm" data-kg="portee" data-p="cette" aria-pressed="'+(por==="cette")+'">seulement cette dictée</button>'
   +(e&&KG.nbPerso(D,e,n)?'<button class="chip sm" data-kg="nbr" data-who="'+e.id+'" title="Reprendre le nombre de son groupe">↺ comme son groupe</button>':'')+'</div>';
};
/* repères dans le texte quand le pinceau ✂ est actif : on voit tout le texte et la fin de chaque groupe */
KG.zMode=function(n,pf){
  if(!KG.visible(d())||S.ui.brush!=="Z")return null;
  var D=d(), gs=KG.groupes(D), full=parse(n,"v"), ks=KG.cles(full), pos=function(k){var p=ks.indexOf(k);return (k===""||p<0)?Infinity:p};
  var fins={}; gs.forEach(function(g,i){ if(i===gs.length-1)return; var c=KG.coupeDe(D,n,g.id,full); if(c)(fins[c]=fins[c]||[]).push(g) });
  var cour=KG.coupeDe(D,n,pf.gid||pf.niv,full);
  return {full:full,marque:function(key){return (fins[key]||[]).map(function(g){return '<span class="gcut" style="--c:'+KG.couleur(g.couleur)+'" title="Fin du texte de '+esc(g.nom)+'">✂ '+esc(g.nom)+'</span>'}).join("")},
          apres:function(key){return pos(key)>pos(cour)}};
};
KG.aideZ=function(n,pf){
  var D=d(), g=KG.groupe(D,pf.gid||pf.niv), gs=KG.groupes(D), dernier=g&&g.id===gs[gs.length-1].id, mode=S.ui.cutMode||"phrase";
  return '<div class="card" style="border-color:var(--ok)"><p style="margin:0 0 8px"><b>✂ Longueur des groupes.</b> '+(dernier?'Le dernier groupe a toujours le texte entier : choisis un autre groupe ci-dessous.':'Touche le mot où le texte de '+dot(g)+'<b>'+esc(g.nom)+'</b> s’arrête.')+' Chaque groupe a au moins le texte du groupe d’avant.</p>'
   +'<div class="chips" role="group" aria-label="Où couper"><button class="chip sm" data-kg="cutm" data-m="phrase" aria-pressed="'+(mode==="phrase")+'">à la fin de la phrase</button><button class="chip sm" data-kg="cutm" data-m="mot" aria-pressed="'+(mode==="mot")+'">au mot touché</button><span class="small muted" style="align-self:center">(Maj + clic : l’autre)</span></div></div>';
};
KG.pointsX=function(n,key){var x=KG.exceptionsDe(d(),n,key); if(!x)return ""; return Object.keys(x).map(function(gid){var g=KG.groupe(d(),gid); return g?'<i class="xgd" style="background:'+KG.couleur(g.couleur)+'" title="Exception pour '+esc(g.nom)+'"></i>':""}).join("")};
KG.dim=function(zk,key){return zk&&zk.apres(key)?" hg":""};

/* liste des mots : un trait « ✂ jusqu'ici pour… » par groupe, à la place du dernier mot qu'il apprend */
KG.reperesListe=function(n,mots){
  var D=d(), par={}, tous=mots.map(function(w){return window.cle(w)});
  KG.groupes(D).forEach(function(g){
    var nb=KG.nbGroupe(D,g.id,n), m=motsEl(n,g.id).slice(0,nb), last=-1;
    m.forEach(function(w){var i=tous.indexOf(window.cle(w)); if(i>last)last=i});
    if(last>=0)(par[last+1]=par[last+1]||[]).push(g.nom+' ('+m.length+')');
  });
  return par;
};
/* « Mots par groupe » : ce que chaque groupe apprend pour cette dictée */
KG.resumeMots=function(n){
  var D=d(); if(!KG.visible(D))return "";
  return '<div class="card"><h2 style="margin-top:0">Mots par groupe · dictée '+n+'</h2><p class="small muted">Chaque groupe apprend les mots du groupe d’avant, plus d’autres. Un mot n’est jamais donné à un groupe dont le texte ne le contient pas.</p>'
   +KG.groupes(D).map(function(g){var nb=KG.nbGroupe(D,g.id,n), m=motsEl(n,g.id).slice(0,nb);
     return '<p style="margin:6px 0">'+dot(g)+'<b>'+esc(g.nom)+'</b> · '+pl(m.length,"mot","mots")+(m.length<nb?' <span class="small" style="color:var(--ko)">(le texte du groupe n’en propose pas plus)</span>':'')+'<br><span class="small">'+(m.length?m.map(esc).join(", "):'<span class="muted">aucun mot</span>')+'</span></p>'}).join("")+'</div>';
};

/* pinceaux ✂ et 🎯 : renvoie true si le clic est traité ici */
KG.peindre=function(n,key,br){
  if(!KG.visible(d()))return false;
  if(br==="Z"){
    var pf=profil(S.ui.pour), D=d(), gs=KG.groupes(D), gid=pf.gid||pf.niv;
    if(gid===gs[gs.length-1].id){toast("Le dernier groupe a toujours le texte entier : choisis un autre groupe.");return true}
    var full=parse(n,"v"), mode=S.ui.cutMode||"phrase"; if(KG.shift)mode=mode==="phrase"?"mot":"phrase";
    var cible=mode==="phrase"?KG.finPhrase(full,key):key;
    KG.fixerCoupe(D,n,gid,cible,full); modifier(); rafraichir(); return true;
  }
  if(br==="X"){ KG.popup(n,key,true); return true; }
  return false;
};
document.addEventListener("click",function(e){KG.shift=!!e.shiftKey},true);

/* fenêtre « Par groupe » : l'état du mot pour chaque groupe */
var ETATS=[["-","Comme les autres"],["g","Donné"],["e","À écrire"],["c","À choisir"],["n","Normal"]];
function partDe(n,key){var ps=parse(n,"v");for(var i=0;i<ps.length;i++)for(var j=0;j<ps[i].length;j++)if(ps[i][j].key===key)return ps[i][j];return null}
KG.popup=function(n,key,neuf){
  var p=partDe(n,key); if(!p)return; var w=p.t==='w'?p.w:p.opts[p.ok], D=d(), ex=KG.exceptionsDe(D,n,key)||{}, tous=(D.ov[n]||{})[key];
  var tx=tous===undefined?"normal":tous==='g'?"donné":tous==='e'?"à écrire":"à choisir";
  var h='<h2 style="margin-top:0">🎯 « '+esc(w)+' » groupe par groupe</h2><p class="small muted">Pour tous les groupes, ce mot est : <b>'+tx+'</b>. Choisis ici ce qui change pour un groupe. « Normal » : ni donné, ni à écrire, ni à choisir.</p>';
  KG.groupes(D).forEach(function(g){
    var v=ex[g.id], cur=v===undefined?"-":(typeof v==="object"?"c":v);
    h+='<div class="kgex"><span style="min-width:120px">'+dot(g)+'<b>'+esc(g.nom)+'</b></span>'+ETATS.map(function(s){return '<button class="chip sm" data-kg="ex" data-g="'+g.id+'" data-v="'+s[0]+'" data-k="'+esc(key)+'" aria-pressed="'+(cur===s[0])+'">'+s[1]+'</button>'}).join("")+'</div>';
  });
  h+='<div class="row end" style="margin-top:10px"><button class="btn p" data-kg="fermer">Terminer</button></div>';
  if(neuf)ouvrir(h); else $("#dlg").innerHTML=h;
};

/* ---------- clics ---------- */
function reperer(id){return d().eleves.filter(function(x){return x.id===id})[0]}
function dicteeDepuis(){ var T=d().textes, ref=S.ui.depuis!==undefined?S.ui.depuis:(T[S.ui.cur]||{}).id; return ref===""?null:ref; }
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kg]"); if(!b)return; var a=b.dataset.kg, D=d();
  if(a==="fermer"){fermer();return}
  if(a==="vis"){ if(b.dataset.v==="1"&&!D.eleves.some(function(x){return x.groupe})){D.eleves.forEach(function(x){if(x.nb===D.nbDefaut)x.nb=null})} KG.activer(D,b.dataset.v==="1"); S.ui.pour=D.eleves.length?D.eleves[0].id:(KG.visible(D)?"g:"+KG.groupes(D).slice(-1)[0].id:"base"); S.ui.qui=D.eleves.length?"tous":(KG.visible(D)?"g:"+KG.groupes(D).slice(-1)[0].id:"base"); KG.reset(); modifier(); rafraichir(); toast(b.dataset.v==="1"?"Groupes activés : range tes élèves dans « Élèves » plus bas":"Groupes masqués (rien n’est perdu)"); return; }
  if(a==="ajg"){var g=KG.ajouterGroupe(D); if(g){KG.reset();modifier();rafraichir()} return}
  if(a==="gnb"){var gg=KG.groupe(D,b.dataset.g); if(gg){gg.nb=Math.max(1,Math.min(20,gg.nb+(+b.dataset.d)));if(KG.indice(D,gg.id)===0)D.nbDefaut=gg.nb;KG.reset();modifier();rafraichir()} return}
  if(a==="gcol"){var gc=KG.groupe(D,b.dataset.g); if(gc){gc.couleur=b.dataset.c;modifier();rafraichir()} return}
  if(a==="gup"||a==="gdn"){KG.deplacerGroupe(D,b.dataset.g,a==="gup"?-1:1);KG.reset();modifier();rafraichir();return}
  if(a==="gdel"){var gd=KG.groupe(D,b.dataset.g); if(!gd)return; var nbEl=D.eleves.filter(function(x){return x.groupe===gd.id}).length;
    confirmer("Retirer le groupe « "+gd.nom+" » ?"+(nbEl?" Ses "+pl(nbEl,"élève","élèves")+" passe"+(nbEl>1?"nt":"")+" dans le groupe voisin.":""),"Retirer",function(){KG.retirerGroupe(D,gd.id);KG.reset();modifier();rendre()}); return; }
  if(a==="egr"){var el=reperer(b.dataset.el); if(el){KG.changerGroupeEleve(D,el,dicteeDepuis(),b.dataset.g);KG.reset();modifier();rafraichir()} return}
  if(a==="enb"){var e1=reperer(b.dataset.el); if(e1){var g0=KG.groupe(D,e1.groupe), bs=e1.nb!=null?e1.nb:(g0?KG.nbGroupe(D,g0.id,0):D.nbDefaut||8); e1.nb=Math.max(1,Math.min(20,bs+(+b.dataset.d)));KG.reset();modifier();rafraichir()} return}
  if(a==="enbr"){var e2=reperer(b.dataset.el); if(e2){e2.nb=null;KG.reset();modifier();rafraichir()} return}
  if(a==="nb"){var n=nCur(), pf=profil(b.dataset.who), nv=Math.max(1,Math.min(20,pf.nb+(+b.dataset.d))); KG.changerNb(D,b.dataset.who,n,nv,S.ui.nbPort||"apartir");KG.reset();modifier();rafraichir();return}
  if(a==="nbr"){var e3=reperer(b.dataset.who); if(e3){KG.nbRetour(D,e3,nCur(),S.ui.nbPort||"apartir");KG.reset();modifier();rafraichir()} return}
  if(a==="portee"){S.ui.nbPort=b.dataset.p;sauverLocal();rafraichir();return}
  if(a==="cutm"){S.ui.cutMode=b.dataset.m;sauverLocal();rafraichir();return}
  if(a==="ex"){ var n2=nCur(), key=b.dataset.k, v=b.dataset.v, val;
    if(v==="-")val=undefined; else if(v==="c"){var p=partDe(n2,key); if(!p)return; var w=p.t==='w'?p.w:p.opts[p.ok], pr=p.t==='c'?{o:p.opts.slice(),k:p.ok}:proposer(w); if(pr.o.length<2){toast("Pas de proposition automatique pour ce mot : utilise le pinceau 🔵 pour la choisir.");return} val={o:pr.o,k:pr.k}}
    else val=v;
    KG.setException(D,n2,key,b.dataset.g,val); KG.reset(); modifier(); KG.popup(n2,key,false); rafraichir(); return; }
});
document.addEventListener("change",function(e){
  var s=e.target; if(!s)return;
  if(s.id==="kgdepuis"){S.ui.depuis=s.value;sauverLocal();rafraichir();return}
  if(s.dataset&&s.dataset.kgnom!==undefined){var g=KG.groupe(d(),s.dataset.kgnom); if(g){g.nom=(s.value||"").trim()||g.nom;modifier();rafraichir()}}
});
})();
