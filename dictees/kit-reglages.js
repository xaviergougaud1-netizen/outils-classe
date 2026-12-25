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
 +".knot{border-top:1px solid var(--line);padding:8px 0}.knot>summary{cursor:pointer;font-weight:700}.knot div{margin:6px 0 0}.knot ul,.knot ol{padding-left:20px;margin:6px 0}.knot li{margin:3px 0}"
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
   +'<div class="row" style="margin-top:8px"><button class="btn" data-act="addel">＋ Ajouter un élève</button><button class="btn" data-kie="ouvrir">📥 Importer une liste (tableur, CSV, texte)</button></div>'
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
   +(window.KitPlus?KitPlus.signaler():'')+'<div class="row" style="margin:8px 0"><button class="btn sm" data-kp="montrer">🧭 Réafficher le guide « Que faire maintenant ? »</button></div>'
   +'<p class="small muted">Dictées adaptées · version '+VERSION+' · <span id="sync2"></span></p>';
}


/* ---------- notice (mode d'emploi) ---------- */
var NOTICE=[
["En deux mots","<p>Une <b>dictée adaptée</b> : tous les élèves ont le même texte, mais chacun n’écrit pas tout. Certains mots sont <b>donnés</b> (déjà écrits), d’autres sont <b>à écrire</b> (les mots appris par cœur, ou des mots à trous), d’autres sont <b>à choisir</b> entre plusieurs formes (a / à, et / est…).</p><p>L’outil prépare pour chaque élève la <b>fiche de dictée</b>, le <b>bandeau des mots à apprendre</b>, les <b>étiquettes-mots</b>, le <b>corrigé</b> et la <b>dictée en ligne</b>.</p>"],
["Démarrer en 5 étapes","<ol><li><b>Ajoute tes dictées</b> (Mes dictées) : un PDF qui en contient plusieurs, ou une par une.</li><li><b>Ajoute tes élèves</b> (Réglages › Élèves et groupes) : un par un, ou <b>📥 Importer une liste</b> depuis un tableur (.xlsx, .ods, .csv), un fichier texte ou une liste collée ; seuls les prénoms sont gardés. Ou travaille avec des fiches sans prénom.</li><li>Si tu veux des textes de longueurs différentes : <b>crée des groupes</b> et range tes élèves.</li><li><b>Prépare</b> la dictée (onglet Préparer) : touche les mots avec les pinceaux.</li><li><b>Imprime</b> (onglet Imprimer) ou fais la dictée en ligne.</li></ol><p>Le cadre « 🧭 Que faire maintenant ? » de « Mes dictées » te guide jusqu’au bout.</p>"],
["Mes dictées","<ul><li><b>📄 Importer un PDF</b> : l’outil lit le fichier (texte ou scan), sépare les dictées et te les montre ; tu gardes celles que tu veux, puis tu ajoutes leurs dates. Relis toujours un PDF scanné.</li><li><b>＋ Ajouter une dictée</b> : titre, règle travaillée, date de la dictée bilan, texte (une ligne vide = nouveau paragraphe), mots à apprendre, mots à trous. Seul le texte est obligatoire.</li><li><b>✎ Modifier</b>, <b>↑</b> pour changer l’ordre, <b>▶</b> pour ouvrir la dictée.</li><li><b>📅 Aujourd’hui</b> : ce qui est prévu selon ton cycle ; copier les devoirs (ENT, cahier de textes), les projeter, imprimer des étiquettes de devoirs.</li></ul>"],
["Préparer : les pinceaux","<p>Choisis un pinceau, puis touche les mots du texte.</p><ul><li><b>📘 À apprendre</b> : le mot entre dans la liste à apprendre. <b>L’ordre de la liste compte</b> : un élève qui apprend 5 mots reçoit les 5 premiers (▲ ▼ pour les ranger).</li><li><b>✍️ À écrire</b> : l’élève écrit le mot sans l’avoir appris.</li><li><b>🔵 À choisir</b> : le mot devient un choix (a / à…) ; touche un choix pour modifier ses propositions.</li><li><b>▫️ Donné</b> : le mot reste écrit dans le texte.</li><li><b>🗑️ Retirer du texte</b> : une phrase, un paragraphe ou un passage (début puis fin) n’est plus dans la dictée (consigne, numéro de page, passage à ne pas faire). Il reste grisé dans « Préparer » : touche-le pour le remettre. Les fiches, bandeaux, dictée en ligne et corrigé ne le contiennent plus.</li><li>Avec des groupes : <b>✂️ Longueur</b> (où s’arrête le texte de chaque groupe) et <b>🎯 Selon le groupe</b> (une exception pour un groupe, marquée d’un point de couleur).</li></ul><p>En haut, choisis l’élève ou le groupe pour voir <b>sa</b> version. « ↺ Revenir à la dictée proposée » efface ce que tu as peint pour cette dictée. <b>Ctrl+Z</b> (ou ↶) annule.</p>"],
["Les mots à apprendre","<p>Pour chaque dictée, tu choisis comment les mots à apprendre sont trouvés (dans « Préparer », ou pour toutes les dictées dans Réglages › Mots à apprendre) :</p><ul><li><b>Automatique</b> : tu peux donner quelques mots ; l’outil complète avec des mots du texte (mots du livre, mots utiles) jusqu’au nombre voulu, et en propose si ta liste est vide. Les mots ajoutés seuls sont marqués « auto » ; retire-les avec ✕ ou remplace-les.</li><li><b>Manuel</b> : seuls les mots que tu choisis (pinceau 📘) sont à apprendre ; l’outil n’en ajoute aucun.</li></ul><p>L’ordre de la liste compte : un élève qui apprend 5 mots reçoit les 5 premiers.</p>"],
["Les groupes","<ul><li><b>Pas de groupes</b> : tout le monde a le même texte. <b>Des groupes</b> (jusqu’à 5) : du texte le plus court au plus long ; le dernier a le texte entier.</li><li>Les mots à apprendre <b>se cumulent</b> : le groupe 2 a les mots du groupe 1, plus d’autres ; un mot absent du texte d’un groupe ne lui est jamais donné.</li><li>Nombre de mots : un par groupe, et si besoin un par élève. Dans « Préparer », tu peux le changer <b>seulement pour cette dictée</b> ou <b>à partir de cette dictée</b>.</li><li>Un élève change de groupe <b>à partir d’une dictée</b> (choisie en haut de la liste des élèves) : les dictées d’avant ne bougent pas.</li></ul>"],
["Les notions proposées en choix","<p>Pour chaque homophone (a / à, et / est, la / là / l’a…) :</p><ul><li><b>Jamais</b> : le mot reste écrit.</li><li><b>À la main</b> : l’outil entoure ces mots de pointillés dans « Préparer » ; tu décides mot par mot avec 🔵, ou d’un coup avec « Tous en choix ».</li><li><b>Automatique dès la dictée n</b> : à partir de cette dictée, chaque mot devient un choix.</li></ul>"],
["Imprimer","<ul><li><b>Pour qui</b> : tous les élèves, les élèves d’un groupe, un élève, ou une fiche sans prénom.</li><li><b>Documents</b> : fiche de dictée, bandeau des mots, étiquettes-mots, corrigé et barème.</li><li>« Préparer le PDF » montre d’abord un <b>aperçu</b> ; « Télécharger le PDF » le crée (une connexion internet est nécessaire la première fois).</li><li><b>Mots d’une période</b> : tous les mots à apprendre de la période (les périodes se règlent dans Réglages).</li></ul>"],
["La dictée en ligne","<p>Choisis l’élève (ou le groupe), puis « ▶ Faire la dictée en ligne ». L’élève touche le mot bien écrit ou écrit dans les cadres, puis « J’ai terminé ». Pour quitter, l’enseignant <b>garde le doigt appuyé</b> sur « Quitter ».</p>"],
["Groupes nominaux et phrase <span class=\"kia\">🤖 Compte IA</span>","<p>Dans « Préparer », pour chaque dictée : 5 groupes nominaux (adjectifs, compléments du nom) et une phrase, qui reprennent les mots appris. « Copier la demande » prépare un texte à coller dans un assistant d’intelligence artificielle (<b>il faut un compte</b> : Claude, ChatGPT, Le Chat…) ; colle sa réponse, relis, corrige, imprime la fiche à dicter. Sans compte, tape-les toi-même dans les cases.</p>"],
["Enregistrer, retrouver, partager","<ul><li>Tout reste <b>sur cet ordinateur</b>, dans ce navigateur : rien n’est envoyé sur internet.</li><li><b>💾 Exporter la méthode</b> : un fichier avec tes dictées, élèves et réglages, à ouvrir sur un autre ordinateur (📥 Ouvrir un fichier reçu). Il contient les prénoms : ne le diffuse pas.</li><li><b>Fichier partagé</b> (Chrome ou Edge sur ordinateur) : enregistre la méthode dans un fichier placé dans un dossier synchronisé (apps.education, Nextcloud, Drive, OneDrive). Tes autres ordinateurs et un collègue de la même classe travaillent alors sur la même méthode ; si la même dictée a été modifiée des deux côtés, l’outil te demande laquelle garder.</li><li><b>Plusieurs méthodes</b> : une par classe ou par manuel (📚 en haut de l’écran).</li><li><b>Partager des dictées</b> : un fichier avec seulement les textes, mots et règles, pour un collègue. Ne partage que des textes que tu as le droit de diffuser.</li><li><b>📤 Partager ma méthode (sans les élèves)</b> : tout sauf les élèves (groupes, coupures, mots, choix, homophones, cycle). Le collègue l’ouvre avec « 📥 Ouvrir un fichier reçu » puis ajoute ses élèves.</li><li><b>🖨️ Imprimer › Liste des mots à apprendre, par groupe</b> : une feuille à cocher par groupe, des dictées que tu choisis.</li><li><b>Copies de sécurité</b> : faites automatiquement avant de remplacer une méthode par un fichier.</li></ul>"],
["Ouvrir le fichier d’un collègue","<ol><li>Ton collègue te donne un fichier (<b>.json</b>) : « 📤 Partager ma méthode (sans les élèves) ». Il ne contient aucun élève.</li><li>Dans « Mes dictées », touche <b>📥 Ouvrir un fichier reçu</b> et choisis le fichier. L’outil te dit ce qu’il contient : une méthode complète, ou des dictées seules (elles s’ajoutent aux tiennes).</li><li>Une méthode s’ouvre à côté des tiennes. Ses groupes, ses coupures, ses mots à apprendre et ses choix sont déjà réglés.</li><li>Ajoute <b>tes élèves</b> (Réglages › Élèves et groupes), range-les dans les groupes, puis imprime.</li></ol><p class=\"small muted\">Ce fichier peut contenir des textes de manuel : ne le diffuse qu’à des collègues qui ont le droit de les utiliser (par exemple le même livre).</p>"],
["Un souci ?","<ul><li>La page semble ancienne : recharge-la avec <b>Ctrl + Maj + R</b>.</li><li>Une erreur, une idée : « 💬 Signaler / proposer » dans Affichage et aide.</li></ul>"]];
function noticeHtml(){ return '<p class="small muted">Touche un titre pour l’ouvrir.</p>'+NOTICE.map(function(x){return '<details class="knot"><summary>'+x[0]+'</summary><div class="small">'+x[1]+'</div></details>'}).join("") }
/* ---------- la page ---------- */
R.vue=function(){
  var d=S.data, nbG=gv()?KitG.groupes(d).length:0, c=d.cycle||{etapes:[]}, nbNo=NOTIONS.filter(function(x){var v=d.notions[x[0]];return v==="main"||+v>0}).length;
  var fichier=window.KitFichier&&KitFichier.lie()?"fichier « "+KitFichier.nomFichier()+" »":"sur cet ordinateur";
  var nomM=(d.cl&&d.cl.nom)||"Ma méthode";
  var h='<div class="krbar"><h2>⚙️ Réglages</h2><button class="btn sm" data-kr="tout0">⊟ Tout réduire</button><button class="btn sm" data-kr="tout1">⊞ Tout déplier</button></div>';
  h+=section("notice","📖","Notice : mode d’emploi","pour démarrer et tout comprendre",noticeHtml());
  h+=section("methode","📚","Ma méthode de dictée","« "+esc(nomM)+" » · "+esc(fichier),(window.KitClasseur?KitClasseur.carte():""));
  h+=section("eleves","👥","Élèves et groupes",pl(d.eleves.length,"élève","élèves")+(nbG?" · "+nbG+" groupes":" · pas de groupes"),eleves());
  h+=section("cycle","🔁","Mon cycle de dictée",(c.etapes||[]).filter(function(e){return e.on}).length+" étapes · "+(c.rythme==2?"toutes les 2 semaines":"chaque semaine"),cycleHtml());
  h+=section("mots","📘","Mots à apprendre","choix des mots : "+((d.motsMode||"auto")==="manuel"?"manuel":"automatique"),(window.KitPlus?KitPlus.modeMotsGlobal():""));
  h+=section("notions","🔵","Notions proposées en choix",nbNo?pl(nbNo,"notion utilisée","notions utilisées"):"aucune pour l’instant",notions());
  h+=section("partage","📤","Partager ou recevoir","avec un collègue : ta méthode ou des dictées",partageHtml());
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
