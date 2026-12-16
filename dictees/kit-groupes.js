/* Dictées adaptées 3.0 · groupes (kit seulement ; chargé par dictees/index.html quand MODE_APP, après kit-classeur-ui.js).
   Principe : un groupe passe par le même canal que les anciens « niveaux » du moteur (parse(n,niv), motsEl(n,niv), construire, profil) :
   profil(pour).niv vaut l'identifiant du groupe quand les groupes sont visibles, « v » sinon (comportement d'avant). Les fiches, bandeaux, étiquettes,
   la dictée en ligne et la liste de mots suivent donc le groupe sans code en double.
   Données (copie de travail, rangées par RANG de dictée comme mots/ov/non ; versClasseur/depuisClasseur les rangent par identifiant dans le fichier) :
   - S.data.cl.groupes = [{id, nom, couleur, nb, hist:[{aPartirDe:idDictée, nb}]}] du plus court au plus long ; S.data.cl.groupesVisibles ;
   - S.data.eleves[i] = {…, groupe (de départ), nb (null = comme le groupe), hist:[{aPartirDe:idDictée, groupe?, nb?}]} ;
   - S.data.coupes[n] = {idGroupe: clé du dernier mot (« » = texte entier)} ; S.data.nbg[n] = {idGroupe: nb} ; S.data.nbe[n] = {idÉlève: nb} (« seulement cette dictée ») ;
   - S.data.ovg[n] = {cléMot: {idGroupe: 'g'|'e'|{o,k}|'n'}} (exception à S.data.ov[n]).
   La partie calcul (sans écran) est testable dans Node : require('./kit-groupes.js'). */
(function(root){
'use strict';
var KG={};
var COULEURS=[["bleu","Bleu","#2E6DB4"],["vert","Vert","#2F8F4E"],["jaune","Jaune","#C9A400"],["violet","Violet","#7A4FC2"],["rose","Rose","#C2417A"],["orange","Orange","#D9730D"]];
KG.COULEURS=COULEURS;
function clone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
function nouvelId(){return "g"+Date.now().toString(36)+Math.random().toString(36).slice(2,4)}

/* ---------- état des groupes ---------- */
KG.actif=function(d){return !!(d&&d.cl&&Array.isArray(d.cl.groupes)&&d.cl.groupes.length)};
KG.visible=function(d){return KG.actif(d)&&d.cl.groupesVisibles===true};
KG.groupes=function(d){return KG.actif(d)?d.cl.groupes:[]};
KG.estGroupe=function(d,niv){return KG.visible(d)&&typeof niv==="string"&&d.cl.groupes.some(function(g){return g.id===niv})};
KG.groupe=function(d,gid){return KG.groupes(d).filter(function(g){return g.id===gid})[0]||null};
KG.couleur=function(id){for(var i=0;i<COULEURS.length;i++)if(COULEURS[i][0]===id)return COULEURS[i][2];return "#5B6878"};
KG.indice=function(d,gid){var g=KG.groupes(d);for(var i=0;i<g.length;i++)if(g[i].id===gid)return i;return -1};

/* ---------- groupe et nombre de mots d'un élève, pour une dictée de rang n (à partir de 1) ---------- */
KG.rangDe=function(d,id){ if(id==null)return 0; var T=d.textes||[]; for(var i=0;i<T.length;i++)if(T[i].id===id)return i+1; return Infinity };
/* dernière valeur de « champ » dans hist (changements « à partir de ») applicable à la dictée n ; undefined s'il n'y en a pas */
KG.suite=function(d,hist,n,champ){
  var l=(hist||[]).map(function(h){return {r:KG.rangDe(d,h.aPartirDe),h:h}}).filter(function(x){return x.r<=n&&x.h[champ]!==undefined}).sort(function(a,b){return a.r-b.r});
  return l.length?l[l.length-1].h[champ]:undefined;
};
KG.groupeDe=function(d,e,n){
  var gs=KG.groupes(d); if(!gs.length)return "";
  var g=KG.suite(d,e.hist,n,"groupe"); if(g==null)g=e.groupe;
  return gs.some(function(x){return x.id===g})?g:gs[0].id;
};
KG.nbGroupe=function(d,gid,n){
  var gs=KG.groupes(d), i=KG.indice(d,gid); if(i<0)i=gs.length-1; var g=gs[i]||{};
  var o=d.nbg&&d.nbg[n]&&d.nbg[n][g.id]; if(o!=null)return o;
  var h=KG.suite(d,g.hist,n,"nb"); if(h!=null)return h;
  return (!KG.visible(d)&&i===0)?(d.nbDefaut||8):(g.nb||d.nbDefaut||8); /* sans groupes, le groupe unique suit « nbDefaut » (réglage d'avant) */
};
KG.nbEleve=function(d,e,n){
  var o=d.nbe&&d.nbe[n]&&d.nbe[n][e.id]; if(o!=null)return o;
  var h=KG.suite(d,e.hist,n,"nb");
  if(h!==undefined&&h!==null)return h;
  if(h===undefined&&e.nb!=null)return e.nb;
  return KG.nbGroupe(d,KG.groupeDe(d,e,n),n);
};
/* l'élève a-t-il un nombre à lui (autre que celui de son groupe) pour cette dictée ? */
KG.nbPerso=function(d,e,n){
  if(d.nbe&&d.nbe[n]&&d.nbe[n][e.id]!=null)return true;
  var h=KG.suite(d,e.hist,n,"nb"); if(h===null)return false; if(h!==undefined)return true; return e.nb!=null;
};
/* pour : identifiant d'élève, « g:<groupe> » (fiche sans prénom d'un groupe) ou « base » (fiche sans prénom d'avant : le groupe le plus long) */
KG.resoudre=function(d,pour,n){
  var gs=KG.groupes(d), last=gs[gs.length-1]||{id:""};
  if(typeof pour==="string"&&pour.indexOf("g:")===0){var gid=pour.slice(2); return {groupe:gid,nb:KG.nbGroupe(d,gid,n)}}
  var e=(d.eleves||[]).filter(function(x){return x.id===pour})[0];
  if(e)return {groupe:KG.groupeDe(d,e,n),nb:KG.nbEleve(d,e,n)};
  return {groupe:last.id,nb:KG.nbGroupe(d,last.id,n)};
};
/* plus grand nombre de mots possible (sert à compléter la liste avec des mots du texte) */
KG.nbMaxGlobal=function(d){
  var m=d.nbDefaut||8, gs=KG.visible(d)?KG.groupes(d):KG.groupes(d).slice(0,1);
  function vals(o){Object.keys(o||{}).forEach(function(n){Object.keys(o[n]).forEach(function(k){if(o[n][k]>m)m=o[n][k]})})}
  gs.forEach(function(g){if(KG.visible(d)&&g.nb>m)m=g.nb; (g.hist||[]).forEach(function(h){if(h.nb>m)m=h.nb})});
  (d.eleves||[]).forEach(function(e){if(e.nb>m)m=e.nb; (e.hist||[]).forEach(function(h){if(h.nb>m)m=h.nb})});
  vals(d.nbg); vals(d.nbe); return Math.max(1,m);
};

/* ---------- coupures : où s'arrête le texte de chaque groupe ---------- */
/* paras = parse(n,"v") : liste de paragraphes de morceaux {t:'x'|'w'|'c', key…} */
KG.cles=function(paras){var r=[];paras.forEach(function(ps){ps.forEach(function(p){if(p.t!=='x')r.push(p.key)})});return r};
KG.finsDePhrase=function(paras){
  var fins=[];
  paras.forEach(function(ps){var last=null,mis=false;
    ps.forEach(function(p){ if(p.t==='x'){ if(last&&!mis&&/[.!?…]/.test(p.v)){fins.push(last);mis=true} return } last=p.key;mis=false });
    if(last&&!mis)fins.push(last); });
  return fins;
};
/* coupures proposées au départ : environ 50 %, puis de plus en plus, jusqu'à 100 % pour le dernier groupe, à la fin de la phrase la plus proche */
KG.coupesDefaut=function(paras,m){
  var fins=KG.finsDePhrase(paras), mots=KG.cles(paras), res=[];
  for(var i=0;i<m-1;i++){
    var f=0.5+0.5*i/(m-1), cible=Math.round(f*mots.length)-1, best="", bd=Infinity;
    fins.forEach(function(k){var dd=Math.abs(mots.indexOf(k)-cible); if(dd<bd){bd=dd;best=k}});
    res.push(best);
  }
  res.push(""); return res;
};
/* clé du dernier mot du texte du groupe ; « » = texte entier. paras : parse(n,"v") (calculé à la demande) */
KG.coupeDe=function(d,n,gid,paras){
  var gs=KG.groupes(d), i=KG.indice(d,gid); if(i<0||i>=gs.length-1)return "";
  var ex=d.coupes&&d.coupes[n]&&d.coupes[n][gid];
  paras=paras||(root.parse?root.parse(n,"v"):null);
  if(ex!==undefined&&(!paras||ex===""||KG.cles(paras).indexOf(ex)>=0))return ex; /* une coupure sur un mot retiré du texte redevient la coupure proposée */
  if(!paras)return "";
  return KG.coupesDefaut(paras,gs.length)[i];
};
/* le texte d'un groupe : les paragraphes jusqu'au mot « key » (compris), avec sa ponctuation */
KG.couper=function(paras,key){
  if(!key)return paras;
  var out=[],trouve=false;
  for(var p=0;p<paras.length&&!trouve;p++){
    var part=paras[p],cur=[];
    for(var i=0;i<part.length;i++){ var x=part[i]; cur.push(x);
      if(x.t!=='x'&&x.key===key){ trouve=true; var nx=part[i+1];
        if(nx&&nx.t==='x'){var v=nx.v.replace(/\s+$/,""); if(v)cur.push({t:'x',v:v})}
        break; } }
    out.push(cur);
  }
  return trouve?out:paras;
};
KG.finPhrase=function(paras,key){ /* dernier mot de la phrase qui contient « key » */
  var ks=KG.cles(paras), pos=ks.indexOf(key), fins=KG.finsDePhrase(paras);
  for(var i=0;i<fins.length;i++)if(ks.indexOf(fins[i])>=pos)return fins[i];
  return ks[ks.length-1]||key;
};
/* règle toutes les coupures de la dictée n d'un coup : le groupe « gid » s'arrête à « key » ; les autres suivent pour que chaque groupe ait au moins le texte du précédent */
KG.fixerCoupe=function(d,n,gid,key,paras){
  var gs=KG.groupes(d), i=KG.indice(d,gid); if(i<0||i>=gs.length-1)return false;
  var ks=KG.cles(paras), pos=function(k){var p=ks.indexOf(k);return (k===""||p<0)?Infinity:p};
  var eff=gs.map(function(g){return KG.coupeDe(d,n,g.id,paras)}); eff[i]=key;
  for(var j=i-1;j>=0;j--)if(pos(eff[j])>pos(eff[j+1]))eff[j]=eff[j+1];
  for(j=i+1;j<gs.length;j++)if(pos(eff[j])<pos(eff[j-1]))eff[j]=eff[j-1];
  d.coupes=d.coupes||{}; var c=d.coupes[n]=d.coupes[n]||{};
  gs.forEach(function(g,k){ if(k<gs.length-1)c[g.id]=eff[k] });
  return true;
};

/* exceptions par groupe : les états du mot (données, à écrire, à choisir) valables pour tout le monde, puis retouchés pour un groupe */
KG.ovGroupe=function(d,n,gid,o){
  var x=d.ovg&&d.ovg[n]; if(!x)return o;
  var r=Object.assign({},o);
  Object.keys(x).forEach(function(k){var v=x[k]&&x[k][gid]; if(v===undefined)return; if(v==='n')delete r[k]; else r[k]=v});
  return r;
};
KG.setException=function(d,n,key,gid,v){ /* v undefined : « comme les autres » */
  d.ovg=d.ovg||{}; var m=d.ovg[n]=d.ovg[n]||{}, e=m[key]=m[key]||{};
  if(v===undefined)delete e[gid]; else e[gid]=v;
  if(!Object.keys(e).length)delete m[key]; if(!Object.keys(m).length)delete d.ovg[n]; if(!Object.keys(d.ovg).length)delete d.ovg;
};
KG.exceptionsDe=function(d,n,key){return (d.ovg&&d.ovg[n]&&d.ovg[n][key])||null};

/* ---------- changements (le code de la page appelle ensuite modifier()) ---------- */
function borne(v){return Math.max(1,Math.min(20,Math.round(v)))}
function nettoyerNb(d,n){ if(d.nbe&&d.nbe[n]&&!Object.keys(d.nbe[n]).length)delete d.nbe[n]; if(d.nbe&&!Object.keys(d.nbe).length)delete d.nbe;
  if(d.nbg&&d.nbg[n]&&!Object.keys(d.nbg[n]).length)delete d.nbg[n]; if(d.nbg&&!Object.keys(d.nbg).length)delete d.nbg; }
function entree(hist,id){var h=hist.filter(function(x){return x.aPartirDe===id})[0]; if(!h){h={aPartirDe:id};hist.push(h)} return h}
function nettoyerHist(o){ o.hist=(o.hist||[]).filter(function(h){return h.groupe!==undefined||h.nb!==undefined}); if(!o.hist.length)delete o.hist }
/* pour : élève, « g:<groupe> » ou « base » ; portee : « cette » (seulement la dictée n) ou « apartir » (à partir de la dictée n) */
KG.changerNb=function(d,pour,n,val,portee){
  val=borne(val); var id=(d.textes[n-1]||{}).id; if(!id)return;
  var e=(d.eleves||[]).filter(function(x){return x.id===pour})[0];
  if(e){
    if(portee==="cette"){d.nbe=d.nbe||{};(d.nbe[n]=d.nbe[n]||{})[e.id]=val}
    else {if(d.nbe&&d.nbe[n])delete d.nbe[n][e.id]; e.hist=e.hist||[]; entree(e.hist,id).nb=val; nettoyerHist(e)}
    nettoyerNb(d,n); return;
  }
  var gs=KG.groupes(d), gid=(typeof pour==="string"&&pour.indexOf("g:")===0)?pour.slice(2):(gs[gs.length-1]||{}).id, g=KG.groupe(d,gid); if(!g)return;
  if(portee==="cette"){d.nbg=d.nbg||{};(d.nbg[n]=d.nbg[n]||{})[gid]=val}
  else {if(d.nbg&&d.nbg[n])delete d.nbg[n][gid]; g.hist=g.hist||[]; entree(g.hist,id).nb=val; nettoyerHist(g)}
  nettoyerNb(d,n);
};
KG.nbRetour=function(d,e,n,portee){ /* l'élève reprend le nombre de son groupe */
  var id=(d.textes[n-1]||{}).id; if(!id)return;
  if(portee==="cette"){if(d.nbe&&d.nbe[n])delete d.nbe[n][e.id]; nettoyerNb(d,n); return}
  if(d.nbe&&d.nbe[n])delete d.nbe[n][e.id]; e.hist=e.hist||[]; entree(e.hist,id).nb=null; nettoyerHist(e); nettoyerNb(d,n);
};
/* l'élève change de groupe à partir de la dictée d'identifiant idDictee (null : depuis le début) */
KG.changerGroupeEleve=function(d,e,idDictee,gid){
  var n=idDictee==null?0:KG.rangDe(d,idDictee);
  if(!e.groupe||n<=1){ e.groupe=gid; e.hist=(e.hist||[]).filter(function(h){return !(h.groupe!==undefined&&KG.rangDe(d,h.aPartirDe)<=1)}).map(function(h){if(h.groupe!==undefined&&KG.rangDe(d,h.aPartirDe)<=1)delete h.groupe; return h}); nettoyerHist(e); return; }
  e.hist=e.hist||[]; entree(e.hist,idDictee).groupe=gid; nettoyerHist(e);
};
KG.groupesDefaut=function(m,nb){
  var out=[]; for(var i=0;i<m;i++)out.push({id:i===0?"g1":nouvelId(),nom:"Groupe "+(i+1),couleur:COULEURS[i%COULEURS.length][0],nb:borne((nb||8)+3*i),hist:[]});
  return out;
};
KG.activer=function(d,oui){
  if(!KG.actif(d))return;
  if(oui){ var gs=d.cl.groupes; gs[0].nb=d.nbDefaut||gs[0].nb||8;
    if(gs.length<2){ var def=KG.groupesDefaut(3,gs[0].nb); gs[0].nom=gs[0].nom||"Groupe 1"; gs[0].couleur=gs[0].couleur||def[0].couleur; d.cl.groupes=[gs[0]].concat(def.slice(1)); }
    d.cl.groupes.forEach(function(g,i){if(!g.couleur)g.couleur=COULEURS[i%COULEURS.length][0]; if(!g.hist)g.hist=[]});
    d.cl.groupesVisibles=true;
  } else { d.nbDefaut=borne(d.cl.groupes[0].nb||d.nbDefaut||8); d.cl.groupesVisibles=false; }
};
KG.ajouterGroupe=function(d){
  var gs=d.cl.groupes; if(gs.length>=5)return null; var last=gs[gs.length-1], i=gs.length;
  var g={id:nouvelId(),nom:"Groupe "+(i+1),couleur:COULEURS[i%COULEURS.length][0],nb:borne((last.nb||8)+2),hist:[]}; gs.push(g); return g;
};
KG.retirerGroupe=function(d,gid){
  var gs=d.cl.groupes; if(gs.length<2)return 0; var i=KG.indice(d,gid); if(i<0)return 0; var ver=gs[i>0?i-1:1].id, deplaces=0;
  (d.eleves||[]).forEach(function(e){ if(e.groupe===gid){e.groupe=ver;deplaces++} (e.hist||[]).forEach(function(h){if(h.groupe===gid)h.groupe=ver}) });
  gs.splice(i,1);
  ["coupes","nbg"].forEach(function(k){ if(d[k])Object.keys(d[k]).forEach(function(n){delete d[k][n][gid]; if(!Object.keys(d[k][n]).length)delete d[k][n]}); if(d[k]&&!Object.keys(d[k]).length)delete d[k] });
  if(d.ovg){ Object.keys(d.ovg).forEach(function(n){Object.keys(d.ovg[n]).forEach(function(k){delete d.ovg[n][k][gid]; if(!Object.keys(d.ovg[n][k]).length)delete d.ovg[n][k]}); if(!Object.keys(d.ovg[n]).length)delete d.ovg[n]}); if(!Object.keys(d.ovg).length)delete d.ovg; }
  return deplaces;
};
KG.deplacerGroupe=function(d,gid,delta){var gs=d.cl.groupes,i=KG.indice(d,gid),j=i+delta; if(i<0||j<0||j>=gs.length)return false; var t=gs[i];gs[i]=gs[j];gs[j]=t; return true};
/* les dictées changent d'ordre ou l'une est retirée : ordre = anciens rangs dans le nouvel ordre (voir renumeroter() de la page) */
KG.renumeroter=function(d,ordre){
  ["coupes","nbg","nbe","ovg"].forEach(function(k){ if(!d[k])return; var m={}; ordre.forEach(function(ancien,i){ if(ancien&&d[k][ancien])m[i+1]=d[k][ancien] }); if(Object.keys(m).length)d[k]=m; else delete d[k] });
};
/* le texte d'une dictée a changé : ce qui dépendait de ses mots est remis à zéro */
KG.texteChange=function(d,n){ if(d.coupes)delete d.coupes[n]; if(d.ovg)delete d.ovg[n]; };

/* ---------- mots à apprendre d'un groupe (utilise les fonctions du moteur de la page, au moment de l'appel) ---------- */
var GC={};
KG.reset=function(){GC={}};
/* liste cumulative : les mots du groupe précédent d'abord, puis, dans l'ordre de priorité de l'enseignant, les mots du texte de ce groupe, puis des mots du texte ajoutés seuls.
   Le groupe suivant a donc toujours les mêmes mots que le précédent, plus d'autres. Un mot n'est jamais donné à un groupe dont le texte ne le contient pas. */
KG.motsGroupe=function(n,gid){
  var k=n+"|"+gid; if(GC[k])return GC[k];
  var S=root.S, gs=KG.groupes(S.data), i=KG.indice(S.data,gid);
  var prev=i>0?KG.motsGroupe(n,gs[i-1].id).slice(0,KG.nbGroupe(S.data,gs[i-1].id,n)):[];
  var all=root.motsChoisis(n).map(function(w){return root.sing(n,w)}), ws=new Set();
  root.parse(n,gid).forEach(function(ps){ps.forEach(function(p){ if(p.t==='w')ws.add(root.cle(p.w)); else if(p.t==='c')ws.add(root.cle(p.opts[p.ok])) })});
  var base=all.filter(function(w){var c=root.cle(w); return ws.has(c)||ws.has(root.cle(root.pluriel(c)))});
  var plus=root.complementsDe(n,base,root.nbMax()-base.length,root.appris(n),gid);
  var au=root.AUTO[n]||(root.AUTO[n]=new Set()); plus.forEach(function(w){au.add(root.cle(w))});
  var vu=new Set(prev.map(function(w){return root.sg(root.cle(w))}));
  return GC[k]=prev.concat(base.concat(plus).filter(function(w){var c=root.sg(root.cle(w)); if(vu.has(c))return false; vu.add(c); return true}));
};

if(typeof module==="object"&&module.exports){module.exports=KG;return}
root.KitG=KG;
})(typeof window!=="undefined"?window:globalThis);
