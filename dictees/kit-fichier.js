/* Dictées adaptées 3.0 · fichier partagé (kit seulement ; chargé après kit-classeur.js).
   1) fusionner(L, D, base, choix) : fusion PURE (testée sous Node) de deux classeurs au format fichier, élément par élément (groupes, élèves, dictées, cycle, réglages) :
      - un élément n'existe que d'un côté : s'il n'était pas dans la dernière version commune (base), il est nouveau → gardé ; s'il y était et n'a pas changé de ce côté, c'est l'autre côté qui l'a supprimé → supprimé ;
      - des deux côtés : celui qui n'a pas changé depuis la base cède ; si les deux ont changé, une DICTÉE est un conflit (la page demande lequel garder), le reste prend la date la plus récente.
      base = {clé: maj} de la dernière synchronisation (clés « g:id », « e:id », « d:id », « cycle », « reglages »).
   2) KitFichier : enregistrement dans un fichier choisi par le collègue (Chrome / Edge : showSaveFilePicker, showOpenFilePicker), relecture toutes les 30 s, fusion, écriture.
      Le fichier est rangé comme poignée (FileSystemFileHandle) dans IndexedDB « kit-dictees-fichiers ». La permission après redémarrage exige un clic (requestPermission).
   Ne touche jamais à la copie du navigateur sans avoir fusionné : la copie du navigateur fait foi en attendant. */
(function(root){
'use strict';
function clone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
function sans(el){var o=clone(el); if(o)delete o.maj; return JSON.stringify(o)}

/* ---------- fusion ---------- */
function carte(c){
  var m={}; (c.groupes||[]).forEach(function(g){m["g:"+g.id]=g}); (c.eleves||[]).forEach(function(e){m["e:"+e.id]=e}); (c.dictees||[]).forEach(function(x){m["d:"+x.id]=x});
  m.cycle={maj:c.majCycle||"",v:c.cycle}; m.reglages={maj:c.majReglages||"",v:c.reglages}; return m;
}
function fusionner(L,D,base,choix){
  base=base||{}; choix=choix||{}; var ml=carte(L), md=carte(D), cles={}; Object.keys(ml).concat(Object.keys(md)).forEach(function(k){cles[k]=1});
  var res={}, cote={}, conflits=[];
  Object.keys(cles).forEach(function(k){
    var l=ml[k], d=md[k], b=base[k], dict=k.charAt(0)==="d"&&k.charAt(1)===":", c;
    if(l&&d){
      if(l.maj===d.maj||sans(k==="cycle"||k==="reglages"?l.v:l)===sans(k==="cycle"||k==="reglages"?d.v:d))c="b";
      else if(b!==undefined&&d.maj===b)c="l";
      else if(b!==undefined&&l.maj===b)c="d";
      else if(dict){ var id=k.slice(2); if(choix[id]==="l")c="l"; else if(choix[id]==="d")c="d"; else {conflits.push(id);c="l"} }
      else c=(d.maj>l.maj)?"d":"l";
    } else if(l){ c=(b===undefined||l.maj!==b)?"l":null; }
    else { c=(b===undefined||d.maj!==b)?"d":null; }
    if(c){cote[k]=c; res[k]=(c==="d")?md[k]:ml[k]}
  });
  var topD=(D.maj||"")>(L.maj||""), tete=topD?D:L, autre=topD?L:D;
  var out=clone(tete); out.id=L.id||D.id;
  function liste(cle,pref,ordreTete,ordreAutre){
    var vus={},r=[]; (ordreTete||[]).concat(ordreAutre||[]).forEach(function(x){var k=pref+x.id; if(res[k]&&!vus[k]){vus[k]=1;r.push(clone(res[k]))}});
    Object.keys(res).forEach(function(k){if(k.indexOf(pref)===0&&!vus[k]){vus[k]=1;r.push(clone(res[k]))}}); return r; }
  out.groupes=liste("groupes","g:",tete.groupes,autre.groupes); out.eleves=liste("eleves","e:",tete.eleves,autre.eleves);
  var di=liste("dictees","d:",(tete.dictees||[]).slice().sort(function(a,b){return (a.ordre||0)-(b.ordre||0)}),(autre.dictees||[]).slice().sort(function(a,b){return (a.ordre||0)-(b.ordre||0)}));
  /* l'ordre : celui de l'ordinateur qui a la version la plus récente de la liste ; les dictées nouvelles de l'autre côté sont ajoutées à leur place relative */
  di.forEach(function(x,i){x.ordre=i}); out.dictees=di;
  if(res.cycle){out.cycle=clone(res.cycle.v);out.majCycle=res.cycle.maj} if(res.reglages){out.reglages=clone(res.reglages.v);out.majReglages=res.reglages.maj}
  var egalL=true, egalD=true;
  Object.keys(cles).forEach(function(k){ var c=cote[k];
    if(ml[k]&&c!=="l"&&c!=="b")egalL=false; if(!ml[k]&&c)egalL=false;
    if(md[k]&&c!=="d"&&c!=="b")egalD=false; if(!md[k]&&c)egalD=false; });
  if(egalL&&JSON.stringify(out.groupes.map(function(g){return g.id}))!==JSON.stringify((L.groupes||[]).map(function(g){return g.id})))egalL=false;
  if(egalD&&JSON.stringify(out.groupes.map(function(g){return g.id}))!==JSON.stringify((D.groupes||[]).map(function(g){return g.id})))egalD=false;
  var ordL=(L.dictees||[]).slice().sort(function(a,b){return (a.ordre||0)-(b.ordre||0)}).map(function(x){return x.id}).join(), ordD=(D.dictees||[]).slice().sort(function(a,b){return (a.ordre||0)-(b.ordre||0)}).map(function(x){return x.id}).join(), ordO=out.dictees.map(function(x){return x.id}).join();
  if(ordO!==ordL)egalL=false; if(ordO!==ordD)egalD=false;
  ["nom","methode","groupesVisibles"].forEach(function(p){ if(out[p]!==L[p])egalL=false; if(out[p]!==D[p])egalD=false });
  out.maj=(L.maj||"")>(D.maj||"")?L.maj:D.maj;
  return {classeur:out,conflits:conflits,egalL:egalL,egalD:egalD};
}
/* {clé: maj} d'un classeur : la « base » de la prochaine fusion */
function baseDe(c){var m=carte(c),b={}; Object.keys(m).forEach(function(k){b[k]=m[k].maj}); return b}

var KF={fusionner:fusionner,baseDe:baseDe,possible:false};
if(typeof module==="object"&&module.exports){module.exports=KF;return}
if(typeof window==="undefined"||!window.KitClasseur)return;

/* ---------- le fichier du collègue (navigateur) ---------- */
var K=root.KitClasseur, DBN="kit-dictees-fichiers", ST=null;
KF.possible=!!(root.showSaveFilePicker&&root.showOpenFilePicker);
/* stockage des poignées : IndexedDB (remplaçable : les tests y mettent un faux) */
KF.stockage=root.__kitFichierStockage||{
  ouvrir:function(){return new Promise(function(ok,ko){var r=indexedDB.open(DBN,1); r.onupgradeneeded=function(){r.result.createObjectStore("h")}; r.onsuccess=function(){ok(r.result)}; r.onerror=function(){ko(r.error)}})},
  lire:function(id){return this.ouvrir().then(function(db){return new Promise(function(ok,ko){var q=db.transaction("h").objectStore("h").get(id); q.onsuccess=function(){ok(q.result||null)}; q.onerror=function(){ko(q.error)}})})},
  ecrire:function(id,v){return this.ouvrir().then(function(db){return new Promise(function(ok,ko){var t=db.transaction("h","readwrite"); t.objectStore("h").put(v,id); t.oncomplete=function(){ok()}; t.onerror=function(){ko(t.error)}})})},
  effacer:function(id){return this.ouvrir().then(function(db){return new Promise(function(ok){var t=db.transaction("h","readwrite"); t.objectStore("h").delete(id); t.oncomplete=function(){ok()}; t.onerror=function(){ok()}})})}
};
var rec=null, etat="aucun", occ=false, timer=null, autreA="", ecritA="", conflitOuvert=false;
function hhmm(iso){var d=iso?new Date(iso):new Date(); return d.getHours()+" h "+String(d.getMinutes()).padStart(2,"0")}
function paint(){ if(root.afficherSync)root.afficherSync(); var b=document.getElementById("klbandeau"); if(b&&root.rendre&&etat==="reprendre"){} }
KF.etat=function(){return etat};
KF.lie=function(){return !!rec};
KF.nomFichier=function(){return rec?rec.nom:""};
KF.texte=function(){
  if(!rec)return "";
  if(etat==="reprendre")return "🔒 Fichier « "+rec.nom+" » à reconnecter : touche « Reprendre »";
  if(etat==="attente"||etat==="occupe")return "⏳ Pas encore enregistré dans le fichier « "+rec.nom+" »";
  if(etat==="conflit")return "⚠ Un choix est attendu pour le fichier « "+rec.nom+" »";
  return "✓ Enregistré dans le fichier « "+rec.nom+" »"+(ecritA?" · "+hhmm(ecritA):"")+(autreA?" · mis à jour par l’autre ordinateur à "+hhmm(autreA):"");
};
function sauverRec(){ return KF.stockage.ecrire(K.id(),rec).catch(function(){}) }
function permission(h,demander){
  if(!h.queryPermission)return Promise.resolve(true);
  return h.queryPermission({mode:"readwrite"}).then(function(p){ if(p==="granted")return true; if(!demander||!h.requestPermission)return false; return h.requestPermission({mode:"readwrite"}).then(function(q){return q==="granted"}) });
}
function lireFichier(h){
  return h.getFile().then(function(f){return f.text().then(function(t){
    if(!t.trim())return {c:null,lm:f.lastModified};
    var p=JSON.parse(t), v=K.verifier(p); if(!v.ok)throw new Error(v.message); return {c:v.classeur,lm:f.lastModified}; })});
}
function ecrireFichier(h,c){
  return h.createWritable().then(function(w){return w.write(JSON.stringify(c,null,1)).then(function(){return w.close()})}).then(function(){return h.getFile()}).then(function(f){return f.lastModified});
}
function appliquer(c){
  var ui=root.S.ui, d=root.migrer(K.depuisClasseur(c)); root.S.data=d;
  if(root.KitG)root.KitG.reset(); root.kitPrep();
  root.S.ui.cur=Math.max(0,Math.min(ui.cur||0,Math.max(0,d.textes.length-1)));
  if(root.histReset)root.histReset(); else if(root.HIST){root.HIST.u=[];root.HIST.r=[]}
  if(root.HIST)root.HIST.last=JSON.stringify(root.S.data);
  root.sauverLocal(); root.rendre.garder=true; root.rendre();
}
/* un tour : relire, fusionner, écrire. force : même si rien n'a l'air d'avoir changé */
KF.synchroniser=function(force,choix){
  if(!rec||occ||conflitOuvert||!K.actif())return Promise.resolve(false);
  occ=true; var h=rec.handle;
  return permission(h,false).then(function(ok){
    if(!ok){etat="reprendre";return false}
    return h.getFile().then(function(f){
      var sale=root.S.data.maj!==rec.majLocal;
      if(!force&&!sale&&f.lastModified===rec.lecture){ if(etat!=="ok"&&etat!=="aucun"){etat="ok"} return true }
      return lireFichier(h).then(function(r){
        var v=K.versClasseur(root.S.data); root.S.data.cl.suivi=v.suivi;
        var m=r.c?(function(){ if(r.c.id!==v.classeur.id)throw new Error("autre"); return fusionner(v.classeur,r.c,rec.base,choix)})():{classeur:v.classeur,conflits:[],egalL:true,egalD:false};
        if(m.conflits.length){ etat="conflit"; conflitOuvert=true; if(root.KitFichierUI)root.KitFichierUI.conflits(m.conflits,v.classeur,r.c); return false }
        var suite=Promise.resolve(f.lastModified);
        if(!m.egalL){ appliquer(m.classeur); autreA=new Date().toISOString(); if(root.toast)root.toast("Modifié par l’autre ordinateur : tes dictées sont à jour") }
        if(!m.egalD){ suite=h.getFile().then(function(f2){ /* juste avant d'écrire : le fichier a-t-il bougé depuis la lecture ? alors on recommence plutôt que d'écraser */
          if(f2.lastModified!==f.lastModified){var e=new Error("bouge");throw e}
          return ecrireFichier(h,m.classeur) }) }
        return suite.then(function(lm){ rec.lecture=lm; rec.base=baseDe(m.classeur); rec.majLocal=root.S.data.maj; ecritA=new Date().toISOString(); etat="ok"; return sauverRec().then(function(){return true}) });
      });
    });
  }).catch(function(e){ if(e&&e.message==="bouge"&&(KF._essais=(KF._essais||0)+1)<4){occ=false;return KF.synchroniser(true,choix)} etat=(e&&e.message==="autre")?"autre":"attente"; if(e&&e.message==="autre"&&root.toast)root.toast("Ce fichier contient un autre classeur : il n’est pas utilisé."); return false })
    .then(function(r){occ=false;KF._essais=0;paint();return r});
};
KF.conflitFini=function(){conflitOuvert=false;etat="attente"};
KF.planifier=function(){
  if(!rec)return; if(etat==="ok")etat="attente"; paint(); clearTimeout(timer);
  timer=setTimeout(function(){KF.synchroniser(false)},3500);
};
KF.reprendre=function(){
  if(!rec)return Promise.resolve(false);
  return permission(rec.handle,true).then(function(ok){ if(!ok){etat="reprendre";paint();return false} etat="attente"; return KF.synchroniser(true) });
};
/* lie le classeur ouvert à un fichier : poignée + premier tour (force) */
KF.lier=function(h,base){
  rec={handle:h,nom:h.name||"classeur.json",base:base||{},lecture:0,majLocal:""}; etat="attente"; autreA=""; ecritA="";
  return sauverRec().then(function(){return KF.synchroniser(true)});
};
KF.lierPour=function(id,h){ /* lie un classeur qui n'est pas (encore) ouvert : la fusion se fera au rechargement */
  return KF.stockage.ecrire(id,{handle:h,nom:h.name||"classeur.json",base:{},lecture:0,majLocal:""});
};
KF.delier=function(){ var id=K.id(); rec=null; etat="aucun"; clearTimeout(timer); return KF.stockage.effacer(id).then(paint) };
KF.demarrer=function(){
  if(!K.actif())return Promise.resolve();
  return KF.stockage.lire(K.id()).then(function(r){
    if(!r||!r.handle)return; rec=r; etat="attente";
    return KF.synchroniser(true);
  }).catch(function(){}).then(function(){
    setInterval(function(){ if(rec&&document.visibilityState==="visible")KF.synchroniser(false) },30000);
    document.addEventListener("visibilitychange",function(){ if(rec&&document.visibilityState==="visible")KF.synchroniser(false) });
    window.addEventListener("online",function(){ if(rec)KF.synchroniser(false) });
  });
};
root.KitFichier=KF;
})(typeof window!=="undefined"?window:globalThis);
