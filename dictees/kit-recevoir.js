/* Dictées adaptées 3.7 · « 📥 Ouvrir un fichier reçu » (kit seulement ; chargé après kit-import-eleves.js).
   Un seul bouton pour tout fichier donné par un collègue ou venu d'un autre ordinateur : l'outil reconnaît ce qu'il contient, le dit, puis demande de confirmer.
   - méthode (outil "dictees-classeur") → s'ouvre à côté des autres (K.ui.ouvrirClasseur, qui gère aussi « Tu as déjà cette méthode ») ;
   - dictées seules (outil "dictees-kit") → s'ajoutent à la méthode ouverte, sans doublon de texte ;
   - PDF → importation de PDF de la page. Une méthode n'est donc plus jamais lue comme de simples dictées (groupes et choix perdus avant la 3.7).
   Le sélecteur de fichiers n'a pas de filtre : certains téléphones grisent les .json reçus par message. Boutons : data-kv. */
(function(){
'use strict';
if(!window.MODE_APP)return;
var K=window.KitClasseur, V={}; window.KitRecevoir=V; if(!K)return;
var champ=null;
function pl(n,a,b){return n+" "+(n>1?b:a)}
function norme(s){return String(s||"").replace(/¶/g," ").replace(/\s+/g," ").trim()}
V.bouton=function(cls){return '<button class="btn'+(cls?' '+cls:'')+'" data-kv="ouvrir">📥 Ouvrir un fichier reçu</button>'};

/* ferme la fenêtre ouverte s'il y en a une, puis montre la nouvelle */
function montrer(html){K.ui.puis(function(){ouvrir(html)})}
function dire(html){montrer('<h2 style="margin-top:0">📥 Fichier non reconnu</h2><p>'+html+'</p><div class="row end"><button class="btn" data-kl="fermer">Fermer</button><button class="btn p" data-kv="ouvrir">Choisir un autre fichier</button></div>')}
function puce(ico,t){return '<li style="padding:4px 0"><span aria-hidden="true">'+ico+'</span> '+t+'</li>'}
function liste(l){return '<ul style="list-style:none;margin:8px 0;padding:0">'+l.join("")+'</ul>'}

function methode(p){
  var v=K.verifier(p); if(!v.ok){dire(esc(v.message));return}
  var c=v.classeur, nb=c.dictees.length, el=(c.eleves||[]).length, g=c.groupesVisibles?(c.groupes||[]):[];
  if(K.resume(c.id)){K.ui.ouvrirClasseur(c);return} /* déjà là : la fenêtre « Remplacer / Garder les deux » sert de confirmation */
  montrer('<h2 style="margin-top:0">📚 Une méthode de dictée</h2><p style="margin:0"><b>'+esc(c.nom||"Sans nom")+'</b></p>'
    +liste([puce("📝",pl(nb,"dictée","dictées")+", avec les mots et les choix déjà réglés"),
      puce("👥",g.length?pl(g.length,"groupe","groupes")+" : "+g.map(function(x){return esc(x.nom)}).join(", "):"pas de groupes"),
      puce("🧒",el?pl(el,"élève","élèves")+" (le fichier contient des prénoms)":"aucun élève : tu ajouteras les tiens")])
    +'<p class="small muted">Elle s’ouvre à côté de ce que tu as déjà : rien n’est remplacé. Pour revenir à une autre méthode, touche 📚 en haut.</p>'
    +'<div class="row end"><button class="btn" data-kl="fermer">Annuler</button><button class="btn p" id="kvok">Ouvrir cette méthode</button></div>');
  setTimeout(function(){var b=document.getElementById("kvok"); if(b)b.onclick=function(){K.ui.ouvrirClasseur(c)}},90);
}

function dictees(p){
  var deja={}; S.data.textes.forEach(function(x){deja[norme(x.src)]=1});
  var lues=p.dictees.filter(function(x){return x&&norme(x.src)}), neuves=lues.filter(function(x){var k=norme(x.src); if(deja[k])return false; deja[k]=1; return true}), d=lues.length-neuves.length;
  if(!lues.length){dire("Ce fichier ne contient aucun texte de dictée.");return}
  if(!neuves.length){montrer('<h2 style="margin-top:0">📝 Des dictées</h2><p>'+(lues.length>1?'Les '+lues.length+' dictées de ce fichier sont':'La dictée de ce fichier est')+' déjà dans ta méthode : rien à ajouter.</p><div class="row end"><button class="btn p" data-kl="fermer">OK</button></div>');return}
  var nom=(S.data.cl&&S.data.cl.nom)||"Mes dictées";
  montrer('<h2 style="margin-top:0">📝 '+(neuves.length>1?neuves.length+' dictées':'Une dictée')+'</h2><p style="margin:0">Le fichier contient les textes, les mots et les règles, sans groupes ni élèves.</p>'
    +'<ul class="small" style="margin:8px 0;padding-left:20px;max-height:32vh;overflow:auto">'+neuves.map(function(x){return '<li>'+esc(x.t||"Sans titre")+'</li>'}).join("")+'</ul>'
    +(d?'<p class="small muted">'+(d>1?d+' autres sont déjà dans ta méthode : elles ne seront':'1 autre est déjà dans ta méthode : elle ne sera')+' pas ajoutée'+(d>1?'s':'')+' une deuxième fois.</p>':'')
    +'<p class="small muted">Elles s’ajoutent à la suite dans « '+esc(nom)+' ». Ctrl+Z ou ↶ pour annuler.</p>'
    +'<div class="row end"><button class="btn" data-kl="fermer">Annuler</button><button class="btn p" id="kvok">'+(neuves.length>1?'Ajouter les '+neuves.length+' dictées':'Ajouter la dictée')+'</button></div>');
  setTimeout(function(){var b=document.getElementById("kvok"); if(b)b.onclick=function(){fermer();setTimeout(function(){ajouter(neuves)},60)}},90);
}
function mots(l){return (Array.isArray(l)?l:[]).map(function(w){return nettoyer(w).trim()}).filter(Boolean)}
function ajouter(l){
  l.forEach(function(x){
    var trous=mots(x.trous);
    S.data.textes.push({id:K.nouvelId("d"),t:nettoyer(x.t).trim(),notion:nettoyer(x.notion).trim(),src:nettoyer(String(x.src).split(" ¶ ").join("\n\n")).split(/\n\s*\n/).join(" ¶ "),mots:mots(x.mots),trous:trous,date:""});
    kitPrep(); appliquerTrous(S.data.textes.length,trous,[]);
  });
  modifier(); if(S.ui.tab!=="textes")aller("textes"); else rendre();
  toast(l.length+" dictée"+(l.length>1?"s ajoutées":" ajoutée")+" · touche ✎ pour mettre "+(l.length>1?"leurs dates":"sa date"));
}

/* reconnaître le fichier */
V.lire=function(f){
  var n=(f.name||"").toLowerCase();
  if(/\.pdf$/.test(n)||f.type==="application/pdf"){if(document.querySelector("#ov.on"))fermer(); setTimeout(function(){importerPdf(f)},60);return Promise.resolve()}
  if(/\.(xlsx|xlsm|xls|ods|csv|tsv)$/.test(n)){dire("C’est un tableur. Pour ajouter tes élèves : <b>Réglages › Élèves et groupes › 📥 Importer une liste</b>.");return Promise.resolve()}
  return f.text().then(function(t){
    var p; try{p=JSON.parse(t.replace(/^\uFEFF/,""))}catch(e){dire("Il faut le fichier <b>.json</b> créé par ton collègue dans cet outil (ou un PDF de dictées).");return}
    if(p&&p.outil===K.OUTIL)methode(p);
    else if(p&&p.outil==="dictees-kit"&&Array.isArray(p.dictees))dictees(p);
    else dire("Ce fichier vient d’un autre outil. Demande à ton collègue de toucher <b>Réglages › Partager ou recevoir › 📤 Partager ma méthode</b>.");
  }).catch(function(){dire("Ce fichier est illisible. Demande à ton collègue de te le renvoyer.")});
};
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-kv=ouvrir]"); if(!b)return;
  if(!champ){champ=document.createElement("input");champ.type="file";champ.id="kvfile";champ.hidden=true;document.body.appendChild(champ);
    champ.addEventListener("change",function(){var f=champ.files[0]; champ.value=""; if(f)V.lire(f)})}
  champ.click();
});
})();
