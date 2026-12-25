/* Dictées adaptées 3.0 · « classeur » (kit des collègues seulement : chargé par dictees/index.html quand MODE_APP).
   Un classeur = un fichier JSON = une méthode + des groupes + des élèves + des dictées (voir dev/PLAN-dictees-3.md, §2).
   Deux formes de données :
   - copie de travail (navigateur) : le format que lit le moteur de la page (S.data : textes, mots/ov/non rangés par RANG de dictée, eleves, cycle…)
     + S.data.cl = {id, nom, methode, groupesVisibles, groupes, suivi, cree} ; clé localStorage « kit-dictees-classeur:<id> », même enveloppe {data, dirty, base, ui} que l'ancien « kit-dictees » ;
   - fichier / export : le format classeur, tout rangé par IDENTIFIANT de dictée, avec une date de dernière modification (maj) par élément.
   versClasseur() et depuisClasseur() sont les deux seules fonctions de passage (pures, sans accès à la page) : toute évolution du format passe par elles.
   Clés de stockage : toutes commencent par « kit-dictees » (règle du dépôt : « kit- »).
   Ne rien perdre : l'ancien « kit-dictees » n'est jamais modifié ni effacé par ce fichier. */
(function(root){
'use strict';
var FORMAT=1, OUTIL="dictees-classeur";
var PTR="kit-dictees-actif", REC="kit-dictees-recents", PRE="kit-dictees-classeur:", SEC="kit-dictees-secours-", LEG="kit-dictees", MSG="kit-dictees-message";
var ACTIF="", LEGACY=false;

/* ---------- outils ---------- */
function clone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
function lire(k){try{var t=localStorage.getItem(k);return t?JSON.parse(t):null}catch(e){return null}}
function ecrire(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function alea(n){return Math.random().toString(36).slice(2,2+(n||5))}
function nouvelId(p){return p+Date.now().toString(36)+alea(3)}
/* empreinte 53 bits (cyrb53) : sert à repérer qu'un élément a changé depuis le dernier export */
function empreinte(s){var h1=0xdeadbeef,h2=0x41c6ce57;for(var i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
function slugNom(t){return String(t||"classeur").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Za-z0-9]+/g,"_").replace(/^_|_$/g,"")||"classeur"}
function jour(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}

/* ---------- le classeur vide, les identifiants ---------- */
function nouveauCl(nom,methode,nb){
  var retz=methode==="retz"; nb=nb||8; /* méthode « Retz » : trois groupes Jaune, Vert, Violet (aucun texte du livre dans ce dépôt) */
  return {id:nouvelId("c"),nom:String(nom||"Ma méthode"),methode:retz?"retz":"libre",groupesVisibles:retz,
    groupes:retz?[{id:"g1",nom:"Jaune",couleur:"jaune",nb:nb,hist:[]},{id:"g2",nom:"Vert",couleur:"vert",nb:nb+3,hist:[]},{id:"g3",nom:"Violet",couleur:"violet",nb:nb+6,hist:[]}]:[{id:"g1",nom:"Groupe 1",couleur:"",nb:nb}],suivi:{},cree:new Date().toISOString()};
}
/* chaque dictée doit avoir un identifiant (les importations plus anciennes n'en donnaient pas toujours) ; modifie data en place */
function assurerIds(d){
  var vus={}; (d.textes=Array.isArray(d.textes)?d.textes:[]).forEach(function(x){ if(!x.id||vus[x.id])x.id=nouvelId("d"); vus[x.id]=1; });
  (Array.isArray(d.eleves)?d.eleves:[]).forEach(function(e){ if(!e.id)e.id=nouvelId("e") });
  return d;
}

/* ---------- passage copie de travail → fichier ---------- */
/* d = S.data ; maintenant = ISO. Renvoie {classeur, suivi} : le suivi (empreinte + date de chaque élément) est à ranger dans d.cl.suivi par l'appelant. */
function versClasseur(d,maintenant){
  maintenant=maintenant||new Date().toISOString(); assurerIds(d);
  var cl=d.cl||nouveauCl("Ma méthode","libre",d.nbDefaut), vieux=cl.suivi||{}, suivi={};
  var groupes=(Array.isArray(cl.groupes)&&cl.groupes.length?cl.groupes:nouveauCl("","libre",d.nbDefaut).groupes);
  function avecMaj(cle,el){ /* el sans maj → el avec maj : date gardée si l'élément n'a pas changé */
    var h=empreinte(JSON.stringify(el)), p=vieux[cle], maj=(p&&p[0]===h&&p[1])?p[1]:maintenant;
    suivi[cle]=[h,maj]; return maj; }
  var gr=groupes.map(function(g){var o={id:g.id,nom:g.nom,couleur:g.couleur||"",nb:g.nb,hist:clone(g.hist||[])}; o.maj=avecMaj("g:"+g.id,o); return o});
  var el=(d.eleves||[]).map(function(e){
    var o={id:e.id,prenom:e.prenom||"",det:e.det!==false,pro:e.pro!==false,hist:[{aPartirDe:null,groupe:e.groupe||null,nb:e.nb==null?null:e.nb}].concat(clone(e.hist||[]))};
    o.maj=avecMaj("e:"+e.id,o); return o});
  var di=d.textes.map(function(x,i){
    var n=i+1, etats={}, ov=(d.ov&&d.ov[n])||{};
    var ovg=(d.ovg&&d.ovg[n])||{};
    Object.keys(ov).forEach(function(k){etats[k]={tous:ov[k]}});
    Object.keys(ovg).forEach(function(k){etats[k]=etats[k]||{}; etats[k].groupes=clone(ovg[k])});
    var o={id:x.id,ordre:i,t:x.t||"",notion:x.notion||"",src:x.src||"",date:x.date||"",
      motsSaisis:(x.mots||[]).slice(),trous:(x.trous||[]).slice(),
      mots:Array.isArray(d.mots&&d.mots[n])?d.mots[n].slice():null,
      non:((d.non&&d.non[n])||[]).slice(),etats:etats,
      gn:clone(x.gn||null),retire:clone(x.retire||null),motsMode:x.motsMode||"",coupes:clone((d.coupes&&d.coupes[n])||{}),nbGroupe:clone((d.nbg&&d.nbg[n])||{}),nbEleve:clone((d.nbe&&d.nbe[n])||{})};
    o.maj=avecMaj("d:"+x.id,o); return o});
  var cycle=clone(d.cycle)||null, reg={};
  Object.keys(d).forEach(function(k){ if(["textes","mots","non","ov","ovg","coupes","nbg","nbe","eleves","cycle","maj","cl"].indexOf(k)<0)reg[k]=clone(d[k]) });
  var majCycle=avecMaj("cycle",cycle), majReglages=avecMaj("reglages",reg);
  return {suivi:suivi,classeur:{outil:OUTIL,format:FORMAT,version:(root.VERSION||""),id:cl.id,nom:cl.nom,methode:cl.methode||"libre",
    maj:d.maj||maintenant,cree:cl.cree||"",groupesVisibles:!!cl.groupesVisibles,groupes:gr,eleves:el,dictees:di,
    cycle:cycle,majCycle:majCycle,reglages:reg,majReglages:majReglages}};
}

/* ---------- passage fichier → copie de travail ---------- */
/* c = classeur lu dans un fichier (déjà vérifié par verifier()). Renvoie S.data prêt (le moteur complète les valeurs manquantes avec migrer()). */
function depuisClasseur(c){
  var d=clone(c.reglages)||{};
  var dic=(c.dictees||[]).slice().sort(function(a,b){return (a.ordre||0)-(b.ordre||0)});
  d.textes=[];d.mots={};d.non={};d.ov={};d.ovg={};d.coupes={};d.nbg={};d.nbe={};
  dic.forEach(function(x,i){var n=i+1;
    d.textes.push({id:x.id,t:x.t||"",notion:x.notion||"",src:x.src||"",mots:(x.motsSaisis||[]).slice(),trous:(x.trous||[]).slice(),date:x.date||""}); if(x.gn)d.textes[d.textes.length-1].gn=clone(x.gn); if(x.retire)d.textes[d.textes.length-1].retire=clone(x.retire); if(x.motsMode)d.textes[d.textes.length-1].motsMode=x.motsMode;
    if(Array.isArray(x.mots))d.mots[n]=x.mots.slice();
    if(x.non&&x.non.length)d.non[n]=x.non.slice();
    var ov={},ovg={}; Object.keys(x.etats||{}).forEach(function(k){var e=x.etats[k]; if(!e)return; if(e.tous!==undefined)ov[k]=clone(e.tous); if(e.groupes&&Object.keys(e.groupes).length)ovg[k]=clone(e.groupes)});
    if(Object.keys(ov).length)d.ov[n]=ov; if(Object.keys(ovg).length)d.ovg[n]=ovg;
    if(x.coupes&&Object.keys(x.coupes).length)d.coupes[n]=clone(x.coupes);
    if(x.nbGroupe&&Object.keys(x.nbGroupe).length)d.nbg[n]=clone(x.nbGroupe);
    if(x.nbEleve&&Object.keys(x.nbEleve).length)d.nbe[n]=clone(x.nbEleve); });
  ["ovg","coupes","nbg","nbe"].forEach(function(k){ if(!Object.keys(d[k]).length)delete d[k] });
  var groupes=(c.groupes||[]).map(function(g){return {id:g.id,nom:g.nom,couleur:g.couleur||"",nb:g.nb,hist:clone(g.hist||[])}});
  d.eleves=(c.eleves||[]).map(function(e){var h0=(e.hist&&e.hist.length&&e.hist[0].aPartirDe==null)?e.hist[0]:{}, suite=(e.hist||[]).filter(function(h){return h.aPartirDe!=null});
    var o={id:e.id,prenom:e.prenom||"",nb:(h0.nb!=null?h0.nb:null),det:e.det!==false,pro:e.pro!==false,niv:"v"};
    if(h0.groupe)o.groupe=h0.groupe; if(suite.length)o.hist=clone(suite); return o});
  if(c.cycle)d.cycle=clone(c.cycle);
  d.maj=c.maj||"";
  d.cl={id:c.id,nom:c.nom||"Ma méthode",methode:c.methode||"libre",groupesVisibles:!!c.groupesVisibles,groupes:groupes,suivi:{},cree:c.cree||""};
  /* le suivi reprend les dates du fichier : un export juste après l'import redonne exactement le même fichier */
  var v=versClasseur(d,"1970-01-01T00:00:00.000Z"), s={};
  function reprendre(cle,maj){ if(v.suivi[cle]&&maj)s[cle]=[v.suivi[cle][0],maj] }
  (c.groupes||[]).forEach(function(g){reprendre("g:"+g.id,g.maj)});
  (c.eleves||[]).forEach(function(e){reprendre("e:"+e.id,e.maj)});
  dic.forEach(function(x){reprendre("d:"+x.id,x.maj)});
  reprendre("cycle",c.majCycle); reprendre("reglages",c.majReglages);
  d.cl.suivi=s; return d;
}

/* vérifie qu'un texte lu dans un fichier est un classeur ; renvoie {ok:true, classeur} ou {ok:false, message} */
function verifier(p){
  if(!p||typeof p!=="object")return {ok:false,message:"Ce fichier n’est pas une méthode de dictée."};
  if(p.outil==="dictees-kit")return {ok:false,message:"Ce fichier ne contient que des textes de dictées : dans « Mes dictées », touche « 📥 Ouvrir un fichier reçu »."};
  if(p.outil!==OUTIL||!Array.isArray(p.dictees))return {ok:false,message:"Ce fichier n’est pas une méthode de dictée."};
  if((+p.format||0)>FORMAT)return {ok:false,message:"Cette méthode vient d’une version plus récente de l’outil. Recharge la page (Ctrl + Maj + R) puis réessaie."};
  if(!p.id)p.id=nouvelId("c");
  return {ok:true,classeur:p};
}

/* ---------- les classeurs gardés dans ce navigateur ---------- */
function ids(){var r=lire(REC);return Array.isArray(r)?r.filter(function(i){return !!localStorage.getItem(PRE+i)}):[]}
function noter(id){var r=ids().filter(function(i){return i!==id});r.unshift(id);ecrire(REC,r.slice(0,12))}
function resume(id){var o=lire(PRE+id),d=o&&o.data,cl=d&&d.cl; if(!cl)return null;
  return {id:id,nom:cl.nom||"Méthode",maj:d.maj||"",dictees:(d.textes||[]).length,eleves:(d.eleves||[]).length}}
function liste(){return ids().map(resume).filter(Boolean)}

/* écrit un classeur (forme copie de travail) sous son identifiant ; false si le navigateur n'a plus de place */
function poser(d,ui){var id=d.cl.id; if(!ecrire(PRE+id,{data:d,dirty:false,base:"",ui:ui||{}}))return false; noter(id); return true}
function activer(id){try{localStorage.setItem(PTR,id)}catch(e){return false}return true}

/* classeur neuf, ou créé à partir de données existantes (migration, importation) */
function creerDepuis(d,nom,methode,ui,auto){
  d=assurerIds(clone(d)||{}); var nb=d.nbDefaut||8;
  d.cl=nouveauCl(nom,methode,nb); if(auto)d.cl.auto=true; /* classeur créé tout seul au premier lancement : retiré s'il reste vide quand on en ouvre un autre */
  if(!d.maj)d.maj=new Date().toISOString();
  if(!poser(d,ui))return "";
  return d.cl.id;
}

/* ---------- au démarrage : quelle copie de travail la page doit-elle lire ? ---------- */
function cle(){
  var id=null; try{id=localStorage.getItem(PTR)}catch(e){}
  if(id&&localStorage.getItem(PRE+id)){ACTIF=id;return PRE+id}
  var leg=lire(LEG), d=leg&&leg.data;
  if(d&&((d.textes&&d.textes.length)||(d.eleves&&d.eleves.length))){LEGACY=true;return LEG} /* dictées d'avant : on les garde telles quelles jusqu'au clic « Créer mon classeur » */
  var neuf=creerDepuis(d||{},"Ma méthode","libre",null,true); /* rien à perdre (ou seulement des réglages) : premier classeur tout de suite */
  if(neuf&&activer(neuf)){ACTIF=neuf;return PRE+neuf}
  return LEG;
}

/* ---------- copies de sécurité (avant de remplacer un classeur) ---------- */
function toutesSecours(){var a=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(SEC)===0)a.push(k)}return a.sort()}
function secours(d,moment){
  var maint=moment||new Date(), k=SEC+jour(maint)+"-"+String(maint.getHours()).padStart(2,"0")+String(maint.getMinutes()).padStart(2,"0")+String(maint.getSeconds()).padStart(2,"0");
  var v=versClasseur(clone(d),maint.toISOString());
  if(!ecrire(k,{date:maint.toISOString(),classeur:v.classeur}))return false;
  var t=toutesSecours(); while(t.length>3)localStorage.removeItem(t.shift());
  return true;
}
function listeSecours(){return toutesSecours().reverse().map(function(k){var o=lire(k);return o&&o.classeur?{cle:k,date:o.date,nom:o.classeur.nom,dictees:(o.classeur.dictees||[]).length}:null}).filter(Boolean)}

/* ---------- ce que la page demande ---------- */
var API={
  FORMAT:FORMAT, OUTIL:OUTIL,
  cle:cle, actif:function(){return !!ACTIF}, ancien:function(){return LEGACY}, id:function(){return ACTIF},
  versClasseur:versClasseur, depuisClasseur:depuisClasseur, verifier:verifier, empreinte:empreinte, assurerIds:assurerIds,
  creerDepuis:creerDepuis, activer:activer, poser:poser, liste:liste, resume:resume, noter:noter, retirer:function(id){try{localStorage.removeItem(PRE+id)}catch(e){} var r=ids().filter(function(i){return i!==id}); ecrire(REC,r)},
  secours:secours, listeSecours:listeSecours, slugNom:slugNom, jour:jour, nouveauCl:nouveauCl, nouvelId:nouvelId, clone:clone,
  cles:{PTR:PTR,REC:REC,PRE:PRE,SEC:SEC,LEG:LEG,MSG:MSG}
};
if(typeof module==="object"&&module.exports)module.exports=API;
else root.KitClasseur=API;
})(typeof window!=="undefined"?window:globalThis);
