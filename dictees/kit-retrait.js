/* Dictées adaptées 3.4 · retirer une partie de la dictée (kit seulement ; chargé après kit-plus.js).
   Pinceau 🗑️ « Retirer » dans « Préparer » : une phrase, un paragraphe ou un passage n'est plus dans la dictée (fiches, bandeaux, dictée en ligne, corrigé, mots à apprendre)
   mais reste visible, grisé, dans Préparer pour pouvoir le remettre.
   Donnée : S.data.textes[i].retire = [[clé du premier mot, clé du dernier mot], …] (clés de parse(), stables tant que le texte ne change pas ; remis à zéro si le texte est modifié).
   Le filtre est appliqué par parse() (index.html) : tout le moteur voit le texte sans les parties retirées. */
(function(root){
'use strict';
var KR={};
function cles(paras){var r=[];paras.forEach(function(ps){ps.forEach(function(p){if(p.t!=='x')r.push(p.key)})});return r}
/* ensemble des clés retirées (tableau d'intervalles → {clé:1}) */
KR.ensemble=function(paras,ranges){
  var ks=cles(paras), pos={}, set={}; ks.forEach(function(k,i){pos[k]=i});
  (ranges||[]).forEach(function(r){var a=pos[r[0]],b=pos[r[1]]; if(a===undefined||b===undefined)return; if(a>b){var t=a;a=b;b=t} for(var i=a;i<=b;i++)set[ks[i]]=1});
  return set;
};
/* le texte sans les parties retirées : renvoie de nouveaux tableaux (ne modifie pas ceux du cache) */
KR.filtrer=function(paras,ranges){
  var set=KR.ensemble(paras,ranges), out=[];
  paras.forEach(function(ps){
    var res=[], saut=false;
    ps.forEach(function(p){
      if(p.t==='x'){ if(!saut)res.push(p); return }
      if(set[p.key]){saut=true;return}
      saut=false; res.push(p);
    });
    if(!res.some(function(p){return p.t!=='x'}))return;
    while(res.length&&res[0].t==='x'&&!/\S/.test(res[0].v))res.shift();
    var l=res[res.length-1]; if(l&&l.t==='x'){var v=l.v.replace(/\s+$/,""); if(v!==l.v){res=res.slice(0,-1); if(v)res.push({t:'x',v:v})}}
    out.push(res);
  });
  return out;
};
var FIN=/[.!?…]["»”’)\]]*(\s|$)/;
/* [premier mot, dernier mot] de la phrase qui contient « key » */
KR.phrase=function(paras,key){
  var seq=[]; paras.forEach(function(ps,pi){ps.forEach(function(p){seq.push({p:p,pi:pi})})});
  var debut=null,fin=null,cur=null,found=false;
  for(var i=0;i<seq.length;i++){ var s=seq[i], p=s.p;
    if(p.t!=='x'){ if(cur===null)cur=p.key; if(p.key===key)found=true; fin=p.key; }
    var coupe=(p.t==='x'&&FIN.test(p.v)&&cur!==null)||(i+1>=seq.length)||(seq[i+1].pi!==s.pi);
    if(coupe&&cur!==null){ if(found)return [cur,fin]; cur=null; fin=null; }
  }
  return null;
};
KR.paragraphe=function(paras,key){
  for(var i=0;i<paras.length;i++){var k=cles([paras[i]]); if(k.indexOf(key)>=0)return [k[0],k[k.length-1]]} return null;
};
KR.nombre=function(ranges,paras){var s=KR.ensemble(paras,ranges), n=0; Object.keys(s).forEach(function(){n++}); return n};

if(typeof module==="object"&&module.exports){module.exports=KR;return}
if(!root.MODE_APP)return;
root.KitRet=KR;
function $(s){return document.querySelector(s)}
var st=document.createElement("style");
st.textContent=".rm{opacity:.38;text-decoration:line-through}.tk.rm,.cg.rm{opacity:.38}.rdeb{outline:3px solid var(--ko,#C0392B);outline-offset:1px;border-radius:6px}";
document.head.appendChild(st);
KR.pinceau=function(){return ["R","🗑️","Retirer du texte","Retire une phrase, un paragraphe ou un passage qui n’est pas à faire"]};
KR.ranges=function(n){var x=S.data.textes[n-1]; return (x&&x.retire)||[]};
KR.brut=function(n){return parse(n,"v",true)};
KR.nbRetires=function(n){return KR.ranges(n).length?KR.nombre(KR.ranges(n),KR.brut(n)):0};
KR.note=function(n){var k=KR.nbRetires(n); return k?'<p class="small muted" style="margin:6px 0">🗑️ '+k+' mot'+(k>1?'s':'')+' retiré'+(k>1?'s':'')+' du texte de cette dictée (non dictés, non imprimés). Pinceau 🗑️ pour les revoir ou les remettre.</p>':""};
KR.aide=function(n){
  var mode=S.ui.retMode||"phrase", k=KR.nbRetires(n), deb=S.ui.retDebut;
  return '<div class="card" style="border-color:var(--ko)"><p style="margin:0 0 8px"><b>🗑️ Retirer du texte.</b> '+(mode==="passage"?(deb?'Touche maintenant le <b>dernier mot</b> du passage à retirer (ou touche le même mot pour annuler).':'Touche le <b>premier mot</b> du passage à retirer, puis son dernier mot.'):'Touche un mot : '+(mode==="phrase"?'sa phrase':'son paragraphe')+' est retiré de la dictée.')+' Touche une partie grisée pour la remettre.</p>'
   +'<div class="chips" role="group" aria-label="Quoi retirer">'+[["phrase","une phrase"],["paragraphe","un paragraphe"],["passage","un passage (début puis fin)"]].map(function(x){return '<button class="chip sm" data-kret="mode" data-m="'+x[0]+'" aria-pressed="'+(mode===x[0])+'">'+x[1]+'</button>'}).join("")+(k?'<button class="chip sm" data-kret="tout">↺ Tout remettre ('+k+' mot'+(k>1?'s':'')+')</button>':'')+'</div></div>';
};
KR.peindre=function(n,key){
  var x=S.data.textes[n-1]; if(!x)return true; var paras=KR.brut(n), ks=cles(paras), rs=(x.retire||[]).slice(), mode=S.ui.retMode||"phrase";
  var pos=ks.indexOf(key); if(pos<0)return true;
  var dedans=rs.filter(function(r){var a=ks.indexOf(r[0]),b=ks.indexOf(r[1]); return a>=0&&b>=0&&pos>=Math.min(a,b)&&pos<=Math.max(a,b)});
  if(dedans.length){ rs=rs.filter(function(r){return dedans.indexOf(r)<0}); S.ui.retDebut=null; }
  else if(mode==="passage"){
    if(!S.ui.retDebut){S.ui.retDebut=key; sauverLocal(); rafraichir(); return true}
    if(S.ui.retDebut===key){S.ui.retDebut=null; sauverLocal(); rafraichir(); return true}
    var a=ks.indexOf(S.ui.retDebut), b=pos; rs.push([ks[Math.min(a,b)],ks[Math.max(a,b)]]); S.ui.retDebut=null;
  } else { var r=(mode==="phrase")?KR.phrase(paras,key):KR.paragraphe(paras,key); if(!r)return true; rs.push(r); }
  if(rs.length)x.retire=rs; else delete x.retire;
  var reste=KR.filtrer(paras,rs); if(!reste.length&&rs.length){toast("Il doit rester au moins un mot dans la dictée");delete x.retire; if(rs.length>1)x.retire=rs.slice(0,-1); if(!(x.retire||[]).length)delete x.retire; return true}
  modifier(); rafraichir(); return true;
};
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kret]"); if(!b)return; var a=b.dataset.kret, n=S.ui.cur+1;
  if(a==="mode"){S.ui.retMode=b.dataset.m;S.ui.retDebut=null;sauverLocal();rafraichir();return}
  if(a==="tout"){var x=S.data.textes[n-1]; if(x){delete x.retire; S.ui.retDebut=null; modifier(); rafraichir(); toast("Tout le texte est remis")}return}
});
})(typeof window!=="undefined"?window:globalThis);
