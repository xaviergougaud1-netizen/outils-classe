/* Dictées adaptées 3.2 · Réglages du kit, rangés en sections repliables (kit seulement ; chargé en dernier).
   Sections : méthode et fichier partagé · élèves et groupes · cycle · notions · partager des dictées · impression et périodes · affichage et aide.
   Chaque section se replie ; « Tout réduire » / « Tout déplier » ; l'état est gardé dans S.ui.regOuv. Boutons : data-kr. */
(function(){
'use strict';
if(!window.MODE_APP)return;
var R={}; window.KitReglages=R;
function pl(n,a,b){return n+" "+(n>1?b:a)}
function ouv(id){var o=S.ui.regOuv||{}; return !!o[id]}
function section(id,ico,titre,resume,corps){
  return '<details class="card kreg" data-sec="'+id+'" id="kr-'+id+'"'+(ouv(id)?' open':'')+'><summary><span class="krt"><span aria-hidden="true">'+ico+'</span> '+titre+'</span><span class="krs">'+resume+'</span></summary><div class="krb">'+corps+'</div></details>';
}
var st=document.createElement("style");
st.textContent=".kreg{padding:0}.kreg>summary{list-style:none;cursor:pointer;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;padding:14px 16px}.kreg>summary::-webkit-details-marker{display:none}"
 +".kreg>summary::after{content:'›';margin-left:auto;font-size:22px;line-height:1;transition:transform .15s;color:var(--muted)}.kreg[open]>summary::after{transform:rotate(90deg)}"
 +".krt{font-size:19px;font-weight:700}.krs{font-size:14px;color:var(--muted)}.krb{padding:0 16px 14px}"
 +".kreg .card{border:0;box-shadow:none;padding:0;margin:0 0 10px;background:none}.kreg #klcarte>h2{display:none}.kreg .card h2{font-size:17px}"
 +".krbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}.krbar h2{margin:0;flex:1}"
 +".kia{display:inline-block;font-size:13px;font-weight:600;padding:1px 8px;border-radius:999px;border:1px solid var(--line);background:var(--bg)}";
document.head.appendChild(st);

/* ---------- les morceaux ---------- */
function eleves(){
  var d=S.data, ext=ELEVES_CLASSE&&ELEVES_CLASSE.filter(function(x){return !d.eleves.some(function(e){return e.prenom===x.p})});
  return (gk()?KitG.carteGroupes():'')
   +'<div class="card"><h2 style="margin-top:0">Élèves et nombre de mots à apprendre</h2><p class="small muted">Prénom ou initiales. Ces réglages restent sur cet appareil (et dans le fichier de ta méthode si tu l’enregistres).</p>'
   +(gk()?KitG.enteteEleves():'')
   +d.eleves.map(function(e){return (gk()?KitG.ligneEleve(e):'<div class="el"><input type="text" value="'+esc(e.prenom)+'" data-pre="'+e.id+'" aria-label="Prénom" placeholder="Prénom"><span class="step"><button class="btn sq" data-nb="'+e.id+'" data-d="-1" aria-label="Un mot de moins">−</button><b>'+e.nb+'</b><button class="btn sq" data-nb="'+e.id+'" data-d="1" aria-label="Un mot de plus">+</button></span><button class="btn sq danger" data-delel="'+e.id+'" aria-label="Supprimer">🗑</button></div>')
     +'<div class="chips" style="margin:0 0 8px 4px"><button class="chip sm" data-opt="det" data-el="'+e.id+'" aria-pressed="'+(e.det!==false)+'">Déterminants à écrire</button><button class="chip sm" data-opt="pro" data-el="'+e.id+'" aria-pressed="'+(e.pro!==false)+'">Pronoms sujets à écrire</button></div>'}).join("")
   +'<div class="row" style="margin-top:8px"><button class="btn" data-act="addel">＋ Ajouter un élève</button></div>'
   +(ext&&ext.length?'<p class="small muted" style="margin:12px 0 4px">Ajouter depuis « Ma classe » :</p><div class="chips">'+ext.map(function(x){return '<button class="chip" data-addp="'+esc(x.p)+'">＋ '+esc(x.p)+' <small class="muted">'+esc(x.g)+'</small></button>'}).join("")+'</div>':"")
   +(gv()?'':'<div class="hrow" style="margin-top:10px"><span>Fiche sans prénom<br><small class="muted">pour un élève qui n’est pas dans la liste</small></span><button class="tog'+(d.ficheBase?'':' off')+'" data-act="fbase" aria-pressed="'+!!d.ficheBase+'">'+(d.ficheBase?'✓ Affichée':'Masquée')+'</button></div>'
     +(d.ficheBase?'<div class="hrow"><span>Nombre de mots de la fiche sans prénom</span><span class="step"><button class="btn sq" data-nb="base" data-d="-1" aria-label="Un mot de moins">−</button><b>'+d.nbDefaut+'</b><button class="btn sq" data-nb="base" data-d="1" aria-label="Un mot de plus">+</button></span></div>'
     +'<div class="chips" style="margin:6px 0 0 4px"><button class="chip sm" data-opt="det" data-el="base" aria-pressed="'+(d.detBase!==false)+'">Déterminants à écrire</button><button class="chip sm" data-opt="pro" data-el="base" aria-pressed="'+(d.proBase!==false)+'">Pronoms sujets à écrire</button></div>':''))
   +'<p class="small muted" style="margin:8px 0 0">Déterminants : le, la, les, un, une, des, du, au, aux, ce, cet, cette, ces, mon, ton, son… nos, vos, leur, leurs. Les déterminants difficiles (plusieurs, certains, chaque, quelques…) ne sont à écrire que s’ils sont dans la liste à apprendre. Pronoms sujets : je, tu, il, elle, on, nous, vous, ils, elles.</p></div>';
}
function notions(){
  var d=S.data, nb=S.data.textes.length;
  var ligne=function(x){var v=d.notions[x[0]], sel=function(c){return c?" selected":""}, s=debutNotion(x[0]);
    var opts='<option value="0"'+sel(!(v==="main")&&!(+v>0))+'>Jamais</option><option value="main"'+sel(v==="main")+'>À la main : je choisis les mots (pinceau 🔵)</option>'
      +Array.from({length:Math.max(nb,1)},function(_,i){return '<option value="'+(i+1)+'"'+sel(v!=="main"&&+v===i+1)+'>'+(i?'Automatique dès la dictée '+(i+1):'Automatique dès la 1re dictée')+'</option>'}).join("");
    var etat=v==="main"?"à la main : les mots sont signalés en pointillés dans « Préparer »":s?"proposé tout seul à partir de la dictée "+s:"jamais proposé";
    return '<div class="hrow"><span>'+esc(x[1])+'<br><small class="muted">'+etat+'</small></span><select data-notion="'+x[0]+'" aria-label="'+esc(x[1])+'">'+opts+'</select></div>'};
  var homo=NOTIONS.filter(function(x){return x[0].indexOf("/")>0&&x[0]!=="é/er"}), autres=NOTIONS.filter(function(x){return !(x[0].indexOf("/")>0&&x[0]!=="é/er")});
  return '<p class="small muted"><b>Automatique</b> : à partir de la dictée choisie, chaque mot de la notion devient un choix pour l’élève (ex. « a » → a / à). <b>À la main</b> : l’outil signale ces mots en pointillés dans « Préparer » et tu décides, mot par mot, avec le pinceau 🔵. <b>Jamais</b> : les mots restent écrits dans le texte.</p>'
   +'<h3 style="margin:10px 0 4px;font-size:16px">Homophones grammaticaux (cycle 3)</h3>'+homo.map(ligne).join("")
   +'<h3 style="margin:14px 0 4px;font-size:16px">Accords</h3><p class="small muted" style="margin:0 0 4px">Ces notions servent aux choix déjà marqués dans un texte importé ; sinon, choisis les mots avec 🔵.</p>'+autres.map(ligne).join("")
   +'<div class="row" style="margin-top:8px"><button class="btn sm" data-kr="tousmain">Tout « à la main »</button><button class="btn sm" data-kr="tousjamais">Tout à « Jamais »</button></div>';
}
function impression(){
  var d=S.data;
  return '<div class="hrow"><span>Bandeaux par page pour un seul élève</span><span class="step"><button class="btn sq" data-cop="-1" aria-label="Moins">−</button><b>'+d.copies+'</b><button class="btn sq" data-cop="1" aria-label="Plus">+</button></span></div>'
   +'<h3 style="margin:12px 0 4px;font-size:16px">Périodes</h3><p class="small muted" style="margin:0 0 4px">Servent à imprimer « Mots d’une période ».</p>'
   +[0,1,2,3,4].map(function(i){return '<div class="hrow"><span>Période '+(i+1)+' : à partir de la dictée</span><input type="number" min="1" max="30" value="'+d.periodes[i]+'" data-per="'+i+'" style="width:90px" aria-label="Début de la période '+(i+1)+'"></div>'}).join("");
}
function affichage(){
  return '<div class="hrow"><span>Thème</span><select id="th" aria-label="Thème"><option value="auto">Automatique</option><option value="light">Clair</option><option value="dark">Sombre</option></select></div>'
   +'<p class="small muted">Raccourcis clavier : <b>Ctrl+Z</b> annuler · <b>Ctrl+Maj+Z</b> ou <b>Ctrl+Y</b> rétablir · <b>← →</b> dictée précédente / suivante · <b>1 à 4</b> pinceaux (Préparer) · <b>D P I R</b> onglets · <b>Échap</b> fermer une fenêtre. Sur téléphone, la touche Retour revient à l’écran précédent.</p>'
   +'<p class="small muted"><span class="kia">🤖 Compte IA</span> : ce badge marque ce qui demande un assistant d’intelligence artificielle (Claude, ChatGPT…) avec un compte. Tout le reste fonctionne sans compte.</p>'
   +'<p class="small muted">Dictées adaptées · version '+VERSION+' · <span id="sync2"></span></p>';
}

/* ---------- la page ---------- */
R.vue=function(){
  var d=S.data, nbG=gv()?KitG.groupes(d).length:0, c=d.cycle||{etapes:[]}, nbNo=NOTIONS.filter(function(x){var v=d.notions[x[0]];return v==="main"||+v>0}).length;
  var fichier=window.KitFichier&&KitFichier.lie()?"fichier « "+KitFichier.nomFichier()+" »":"sur cet ordinateur";
  var nomM=(d.cl&&d.cl.nom)||"Ma méthode";
  var h='<div class="krbar"><h2>⚙️ Réglages</h2><button class="btn sm" data-kr="tout0">⊟ Tout réduire</button><button class="btn sm" data-kr="tout1">⊞ Tout déplier</button></div>';
  h+=section("methode","📚","Ma méthode de dictée","« "+esc(nomM)+" » · "+esc(fichier),(window.KitClasseur?KitClasseur.carte():""));
  h+=section("eleves","👥","Élèves et groupes",pl(d.eleves.length,"élève","élèves")+(nbG?" · "+nbG+" groupes":" · pas de groupes"),eleves());
  h+=section("cycle","🔁","Mon cycle de dictée",(c.etapes||[]).filter(function(e){return e.on}).length+" étapes · "+(c.rythme==2?"toutes les 2 semaines":"chaque semaine"),cycleHtml());
  h+=section("notions","🔵","Notions proposées en choix",nbNo?pl(nbNo,"notion utilisée","notions utilisées"):"aucune pour l’instant",notions());
  h+=section("partage","📤","Partager des dictées","avec un collègue : textes, mots et règles",partageHtml());
  h+=section("impression","🖨️","Impression et périodes",d.copies+" bandeaux par page",impression());
  h+=section("affichage","🎨","Affichage et aide","thème, raccourcis, version "+VERSION,affichage());
  return h;
};
function garder(id,o){S.ui.regOuv=S.ui.regOuv||{}; if(o)S.ui.regOuv[id]=1; else delete S.ui.regOuv[id]; sauverLocal()}
document.addEventListener("toggle",function(e){var t=e.target; if(t&&t.classList&&t.classList.contains("kreg"))garder(t.dataset.sec,t.open)},true);
/* au clic sur un titre : l'état est noté tout de suite (un nouvel affichage peut arriver avant l'événement « toggle ») */
document.addEventListener("click",function(e){var sm=e.target.closest&&e.target.closest("details.kreg>summary"); if(sm){var dt=sm.parentNode; garder(dt.dataset.sec,!dt.open)}},true);
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kr],[data-kr-go]"); if(!b)return;
  if(b.dataset.krGo){ var id=b.dataset.krGo; garder(id,true); aller("reglages"); setTimeout(function(){var el=document.getElementById("kr-"+id); if(el){el.open=true;el.scrollIntoView({block:"start"})}},60); return; }
  var a=b.dataset.kr;
  if(a==="tout0"||a==="tout1"){ document.querySelectorAll("details.kreg").forEach(function(x){x.open=(a==="tout1");garder(x.dataset.sec,x.open)}); return; }
  if(a==="tousmain"||a==="tousjamais"){ NOTIONS.forEach(function(x){if(x[0].indexOf("/")>0&&x[0]!=="é/er")S.data.notions[x[0]]=(a==="tousmain")?"main":0}); modifier(); rafraichir(); toast(a==="tousmain"?"Homophones « à la main » : les mots sont signalés dans « Préparer »":"Homophones à « Jamais »"); return; }
});
})();
