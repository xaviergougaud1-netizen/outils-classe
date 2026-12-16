/* Dictées adaptées 3.0 · dictées de groupes nominaux et de phrase (kit seulement ; chargé après kit-fichier-ui.js).
   Pour chaque dictée : 5 groupes nominaux (accords : adjectifs, compléments du nom) + 1 phrase, qui reprennent les mots appris (ceux du premier groupe d'abord).
   L'outil ne les invente pas (il fonctionne hors ligne, sans assistant intégré) : il prépare la demande à copier dans un assistant, range la réponse collée, et imprime la fiche à dicter.
   Données : S.data.textes[i].gn = {gn:[5 textes], phrase:""} (rangé aussi dans le fichier classeur). Boutons : attribut data-kn. */
(function(){
'use strict';
if(!window.MODE_APP)return;
var GN={}; window.KitGN=GN;
function $(s){return document.querySelector(s)}
function T(n){return S.data.textes[n-1]}
/* les mots à reprendre : ceux du premier groupe, puis ceux des groupes suivants (sans doublon) */
GN.mots=function(n){
  var out=[], vu={}, add=function(l){l.forEach(function(w){var k=cle(w); if(!vu[k]){vu[k]=1;out.push(w)}})};
  if(window.KitG&&KitG.visible(S.data)){ KitG.groupes(S.data).forEach(function(g){add(motsEl(n,g.id).slice(0,KitG.nbGroupe(S.data,g.id,n)))}); }
  else add(motsDe(n).slice(0,S.data.nbDefaut));
  return out;
};
GN.premier=function(n){ if(window.KitG&&KitG.visible(S.data)){var g=KitG.groupes(S.data)[0]; return motsEl(n,g.id).slice(0,KitG.nbGroupe(S.data,g.id,n))} return motsDe(n).slice(0,S.data.nbDefaut) };
GN.demande=function(n){
  var x=T(n), p=GN.premier(n), tous=GN.mots(n), plus=tous.filter(function(w){return p.indexOf(w)<0});
  return "Tu aides un enseignant de CM1-CM2. Écris une dictée de groupes nominaux et une dictée de phrase pour la dictée « "+(x.t||"")+"»"+(x.notion?" (règle travaillée : "+x.notion+")":"")+".\n\n"
   +"Mots appris à reprendre, en commençant par ceux-ci : "+(p.join(", ")||"(aucun)")+"."+(plus.length?"\nPuis, si besoin : "+plus.join(", ")+".":"")+"\n\n"
   +"Consignes :\n- 5 groupes nominaux courts, avec des adjectifs et, pour certains, un complément du nom (ex. : les grandes tours du château). Ils travaillent les accords : genre et nombre du nom et de l'adjectif, complément du nom invariable.\n"
   +"- Utilise d'abord les mots du premier groupe ; chaque groupe nominal contient au moins un mot appris.\n- 1 seule phrase (une ligne), qui reprend d'autres mots appris et au moins un accord du participe passé ou du verbe avec son sujet.\n- Vocabulaire et orthographe adaptés au CM1-CM2, sans mot rare.\n\n"
   +"Réponds uniquement avec ce format, sans autre texte :\n1. …\n2. …\n3. …\n4. …\n5. …\nPhrase : …";
};
/* range une réponse collée : lignes numérotées = groupes nominaux, ligne « Phrase : » = la phrase */
GN.lire=function(t){
  var lignes=[], ph="";
  String(t||"").split(/\r?\n/).forEach(function(l){
    l=l.replace(/\*\*/g,"").trim(); if(!l)return;
    var m=l.match(/^phrase\s*[:：]\s*(.+)$/i); if(m){ph=m[1].trim();return}
    lignes.push(l); });
  var marque=/^(?:[-•*]\s*)?(?:GN\s*)?\d+\s*[.):\-]\s*/i, num=lignes.filter(function(l){return marque.test(l)});
  var base=num.length?num:lignes.filter(function(l){return !/[:：]\s*$/.test(l)});
  var gn=base.map(function(l){return l.replace(marque,"").replace(/^[-•*]\s*/,"").replace(/^GN\s*\d+\s*[:：]\s*/i,"").trim()}).filter(Boolean).slice(0,5);
  return {gn:gn,phrase:ph};
};
GN.carte=function(n){
  var x=T(n); if(!x)return ""; var g=x.gn||{gn:[],phrase:""}, p=GN.premier(n), tous=GN.mots(n), plus=tous.filter(function(w){return p.indexOf(w)<0}), vide=!(g.gn&&g.gn.some(Boolean))&&!g.phrase;
  var h='<div class="card" id="kncarte"><h2 style="margin-top:0">✍️ Groupes nominaux et phrase <span class="kia" title="Demande un assistant d’intelligence artificielle avec un compte">🤖 Compte IA</span></h2><p class="small" style="margin:0 0 6px;padding:6px 10px;border-radius:10px;background:var(--yel);color:var(--ink)"><b>Il faut un compte sur un assistant d’intelligence artificielle</b> (Claude, ChatGPT, Le Chat…) pour fabriquer ces textes. Sans compte, tu peux les taper toi-même dans les cases ci-dessous.</p><p class="small muted">Une dictée de 5 groupes nominaux (adjectifs, compléments du nom : les accords) et d’une phrase, qui reprennent les mots appris. L’outil ne les invente pas : il prépare la demande à coller dans un assistant (Claude…), range sa réponse, et imprime la fiche à dicter. <b>Relis toujours les textes.</b></p>'
   +'<p class="small" style="margin:0 0 6px">Mots repris : <b>'+(p.length?esc(p.join(", ")):"aucun mot")+'</b>'+(plus.length?'<br><span class="muted">puis : '+esc(plus.join(", "))+'</span>':'')+'</p>'
   +'<div class="row"><button class="btn'+(vide?' p':'')+'" data-kn="copier" '+(p.length?"":"disabled")+'>📋 Copier la demande pour l’assistant IA</button></div>'
   +'<label class="small" style="display:block;margin-top:8px">Colle ici la réponse de l’assistant IA<textarea id="knrep" rows="5" style="width:100%;font:inherit;border:2px solid var(--line);border-radius:12px;padding:8px" placeholder="1. …&#10;2. …&#10;Phrase : …"></textarea></label>'
   +'<div class="row" style="margin-top:6px"><button class="btn" data-kn="ranger">Ranger la réponse</button></div>'
   +'<h3 style="margin:12px 0 4px;font-size:16px">Les 5 groupes nominaux</h3>';
  for(var i=0;i<5;i++)h+='<input type="text" data-knb="'+i+'" value="'+esc((g.gn||[])[i]||"")+'" aria-label="Groupe nominal '+(i+1)+'" placeholder="Groupe nominal '+(i+1)+'" style="width:100%;margin:3px 0">';
  h+='<h3 style="margin:10px 0 4px;font-size:16px">La phrase</h3><input type="text" data-knb="p" value="'+esc(g.phrase||"")+'" aria-label="Phrase" placeholder="Une phrase" style="width:100%">'
   +'<div class="row" style="margin-top:10px"><button class="btn p" data-kn="pdf" '+(vide?"disabled":"")+'>🖨️ Imprimer la fiche à dicter</button>'+(vide?'':'<button class="btn" data-kn="vider">Effacer</button>')+'</div></div>';
  return h;
};
/* la fiche à dicter (A4) */
GN.page=function(n){
  var g=T(n).gn||{gn:[],phrase:""};
  return '<div class="page">'+tete(n,"Groupes nominaux et phrase · à dicter")
   +'<p style="font-size:15px;margin:6px 0 14px;color:#5B6878">Mots repris : '+esc(GN.mots(n).join(", "))+'</p>'
   +'<h2 style="font-size:18px;margin:0 0 8px;color:#2E6DB4">Groupes nominaux</h2><ol style="font-size:24px;line-height:2.1;margin:0 0 18px;padding-left:34px">'+(g.gn||[]).filter(Boolean).map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ol>'
   +(g.phrase?'<h2 style="font-size:18px;margin:0 0 8px;color:#2E6DB4">Phrase</h2><p style="font-size:24px;line-height:1.7;margin:0">'+esc(g.phrase)+'</p>':'')+'</div>';
};
function maj(fn){ var x=T(S.ui.cur+1); if(!x)return; x.gn=x.gn||{gn:[],phrase:""}; fn(x.gn); var v=x.gn; if(!(v.gn||[]).some(Boolean)&&!v.phrase)delete x.gn; modifier(); }
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kn]"); if(!b)return; var a=b.dataset.kn, n=S.ui.cur+1;
  if(a==="copier"){ var t=GN.demande(n);
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast("Demande copiée : colle-la dans ton assistant, puis colle sa réponse ici")}).catch(function(){ouvrir('<p style="margin-top:0">Sélectionne et copie :</p><textarea style="width:100%" rows="10">'+esc(t)+'</textarea><div class="row end"><button class="btn" onclick="fermer()">Fermer</button></div>')}); return; }
  if(a==="ranger"){ var r=GN.lire(($("#knrep")||{}).value); if(!r.gn.length&&!r.phrase){toast("Je n’ai rien reconnu : numérote les groupes nominaux (1. 2. …) et écris « Phrase : … »");return}
    maj(function(g){g.gn=r.gn;g.phrase=r.phrase||g.phrase||""}); rafraichir(); toast(r.gn.length+" groupe"+(r.gn.length>1?"s":"")+" nominal"+(r.gn.length>1?"aux":"")+(r.phrase?" et la phrase rangés":" rangés")+" : relis-les"); return; }
  if(a==="vider"){ confirmer("Effacer les groupes nominaux et la phrase de cette dictée ?","Effacer",function(){maj(function(g){g.gn=[];g.phrase=""});rendre()}); return; }
  if(a==="pdf"){ var r2=(typeof versPdf==="function")?(window.KitPlus?KitPlus.apercu:versPdf)([GN.page(n)],"Groupes_nominaux_"+(typeof slug==="function"?slug(T(n).t||"dictee"):"dictee")+".pdf"):null; return; }
});
document.addEventListener("change",function(e){
  var s=e.target; if(!s||s.dataset.knb===undefined)return; var k=s.dataset.knb, v=s.value.trim();
  maj(function(g){ if(k==="p")g.phrase=v; else {g.gn=(g.gn||[]).slice(); while(g.gn.length<5)g.gn.push(""); g.gn[+k]=v} }); rafraichir();
});
})();
