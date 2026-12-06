/* Parcours élève : texte riche des bilans de réunion.
   Rôle : éditeur (gras, italique, souligné, barré, couleur de police, surligneur, paragraphes, retours à la ligne,
          listes, titre, alignement, retrait) + nettoyage du HTML (liste blanche) + affichage.
   Stockage : dans la même colonne Texte de Grist ; le préfixe <!--r--> distingue le texte riche du texte brut
          (les anciens textes restent tels quels et s'affichent avec leurs retours à la ligne).
   Colonnes concernées : Rencontres.Important, Dit, Decisions, Resume.
   Réglages communs : riche_couleurs, riche_surligneurs (listes de couleurs séparées par « ; »).
   Sécurité : tout HTML passe par nettoyerHtml() à l'enregistrement ET à l'affichage (balises et styles autorisés en liste fermée). */
const RICHE_MARQUE="<!--r-->";
const COULEURS_TEXTE_DEF=["#C62828","#E65100","#2E7D32","#1565C0","#6A1B9A","#546E7A"];
const COULEURS_FOND_DEF=["#FFF176","#A5D6A7","#F8BBD0","#81D4FA","#FFCC80","#E0E0E0"];
const RICHE={zone:null,sel:null,minuteur:null};
const NOMS_COULEURS=new Set(["red","blue","green","orange","purple","yellow","pink","brown","gray","grey","navy","teal","maroon","olive","lime","aqua","fuchsia","silver","gold","violet","magenta","cyan","crimson"]);

/* Couleur acceptée, ou "" (noir et blanc par défaut, transparent, noms inconnus : ignorés). */
function couleurSure(c,fond){
  c=String(c||"").trim().toLowerCase().replace(/\s+/g,"");
  if(!c)return "";
  if(!/^(#[0-9a-f]{3,8}|rgba?\(\d{1,3},\d{1,3},\d{1,3}(,[\d.]+)?\)|[a-z]{3,20})$/.test(c))return "";
  if(/^[a-z]+$/.test(c)&&!NOMS_COULEURS.has(c))return "";
  if(/^rgba\(.*,0(\.0+)?\)$/.test(c))return "";
  const noir=/^(#000|#000000|rgb\(0,0,0\)|rgba\(0,0,0,[\d.]+\)|black)$/.test(c),blanc=/^(#fff|#ffffff|rgb\(255,255,255\)|rgba\(255,255,255,[\d.]+\)|white)$/.test(c);
  if(!fond&&noir)return "";
  if(fond&&blanc)return "";
  return c;
}
const IGNORES_RICHE=new Set(["script","style","meta","link","head","title","xml","iframe","object","embed","img","svg","canvas","form","input","button","select","textarea","noscript","template","audio","video"]);
const BLOCS_RICHE={p:"p",div:"p",h1:"h4",h2:"h4",h3:"h4",h4:"h4",h5:"h4",h6:"h4",ul:"ul",ol:"ol",li:"li",blockquote:"blockquote",tr:"p"};
function copierRiche(n,dest){
  if(n.nodeType===3){dest.appendChild(document.createTextNode(n.nodeValue));return}
  if(n.nodeType!==1)return;
  const t=n.tagName.toLowerCase();
  if(IGNORES_RICHE.has(t))return;
  if(t==="br"){dest.appendChild(document.createElement("br"));return}
  const st=n.style||{};
  let hote=dest;
  const bloc=BLOCS_RICHE[t];
  if(bloc){
    const e=document.createElement(bloc);dest.appendChild(e);hote=e;
    const al=String(st.textAlign||n.getAttribute("align")||"").toLowerCase();
    if((bloc==="p"||bloc==="h4"||bloc==="li")&&["center","right","justify"].includes(al))e.style.textAlign=al;
  }
  const fw=String(st.fontWeight||"").toLowerCase(),td=String(st.textDecorationLine||st.textDecoration||"").toLowerCase();
  const gras=t==="b"||t==="strong"||fw==="bold"||fw==="bolder"||parseInt(fw)>=600;
  const ital=t==="i"||t==="em"||t==="cite"||t==="dfn"||String(st.fontStyle||"").toLowerCase()==="italic";
  const sou=t==="u"||t==="ins"||(t!=="a"&&td.includes("underline"));
  const bar=t==="s"||t==="strike"||t==="del"||td.includes("line-through");
  let coul=couleurSure(st.color||(t==="font"?n.getAttribute("color"):""),false),fond=couleurSure(st.backgroundColor,true);
  if(t==="mark"&&!fond)fond="#fff176";
  if(coul||fond){const s=document.createElement("span");if(coul)s.style.color=coul;if(fond)s.style.backgroundColor=fond;hote.appendChild(s);hote=s}
  for(const [oui,balise] of [[gras,"b"],[ital,"i"],[sou,"u"],[bar,"s"],[t==="sub","sub"],[t==="sup","sup"]]){
    if(oui){const e=document.createElement(balise);hote.appendChild(e);hote=e}
  }
  for(const c of n.childNodes)copierRiche(c,hote);
  if(t==="td"||t==="th")dest.appendChild(document.createTextNode(" "));
}
/* HTML quelconque → HTML sûr (liste blanche). */
function nettoyerHtml(html){
  const doc=new DOMParser().parseFromString("<body>"+String(html||"")+"</body>","text/html");
  const sortie=document.createElement("div");
  for(const n of doc.body.childNodes)copierRiche(n,sortie);
  return sortie.innerHTML.replace(/<p><\/p>/g,""); // paragraphes vides créés par un <p> mal imbriqué (les lignes vides voulues contiennent un <br>)
}
const texteVideRiche=h=>{const d=document.createElement("div");d.innerHTML=h;return !d.textContent.replace(/ /g,"").trim()&&!d.querySelector("li")};
/* Valeur à stocker pour une zone d'édition ("" si rien d'écrit). */
function valeurRiche(zone){
  const h=nettoyerHtml(zone.innerHTML).replace(/(<p>(<br>)?<\/p>|<br>)+$/,"");
  return texteVideRiche(h)?"":RICHE_MARQUE+h;
}
const briqueRiche=v=>String(v).startsWith(RICHE_MARQUE)?nettoyerHtml(String(v).slice(RICHE_MARQUE.length)):esc(v).replace(/\n/g,"<br>");
/* Affichage en lecture (bloc, à utiliser dans un <div> et non dans un <p>). */
function rendreRiche(v){
  if(v==null||v==="")return "";
  return `<div class="riche-texte">${briqueRiche(v)}</div>`;
}
const estRiche=v=>String(v||"").startsWith(RICHE_MARQUE);

/* Couleurs proposées (réglables, communes à l'équipe). */
function listeCouleurs(cle,def){
  const l=String(reglage(cle,"")||"").split(";").map(x=>x.trim()).filter(x=>/^#[0-9a-f]{6}$/i.test(x));
  return l.length?l:def;
}
const couleursTexte=()=>listeCouleurs("riche_couleurs",COULEURS_TEXTE_DEF);
const couleursFond=()=>listeCouleurs("riche_surligneurs",COULEURS_FOND_DEF);

function barreRiche(){
  const b=(k,html,titre)=>`<button type="button" data-rc="${k}" title="${esc(titre)}" aria-label="${esc(titre)}">${html}</button>`;
  const pal=(mode,l)=>`<div class="riche-pal" data-pal="${mode}" hidden>${l.map(c=>`<button type="button" class="coul" data-rc-coul="${c}" data-mode="${mode}" style="background:${c}" title="${c}" aria-label="Couleur ${c}"></button>`).join("")}
    <button type="button" class="coul aucune" data-rc-coul="" data-mode="${mode}" title="Aucune couleur" aria-label="Aucune couleur">⌀</button>
    <label class="autre-coul" title="Autre couleur">＋<input type="color" data-rc-autre="${mode}" aria-label="Autre couleur"></label></div>`;
  return `<div class="riche-barre noprint">
   ${b("gras","<b>G</b>","Gras (Ctrl+B)")}${b("italique","<i>I</i>","Italique (Ctrl+I)")}${b("souligne","<u>S</u>","Souligné (Ctrl+U)")}
   ${b("pal-texte",`<span class="lettre-coul">A</span>`,"Couleur de la police")}${b("pal-fond","🖍","Surligner")}
   ${b("puces","•≡","Liste à puces")}${b("num","1.≡","Liste numérotée")}${b("plus","⋯","Plus d'options (titre, alignement, retrait…)")}</div>
   <div class="riche-barre riche-plus noprint" hidden>
   ${b("titre","<b>T</b>","Titre (bascule titre / paragraphe)")}${b("barre","<s>B</s>","Barré")}
   ${b("gauche","⇤","Aligner à gauche")}${b("centre","↔","Centrer")}${b("droite","⇥","Aligner à droite")}${b("justif","☰","Justifier")}
   ${b("retrait","→","Retrait +")}${b("deretrait","←","Retrait −")}${b("efface","Tx","Effacer la mise en forme")}
   <span class="aide" style="align-self:center">Entrée : nouveau paragraphe · Maj+Entrée : retour à la ligne</span></div>
   ${pal("texte",couleursTexte())}${pal("fond",couleursFond())}`;
}
function champRiche(table,row,d){
  const a=`data-t="${table}" data-id="${row.id}" data-c="${d.c}" data-k="riche"`,v=row[d.c],id=`rl-${table}-${row.id}-${d.c}`;
  return `<div class="ch large riche"><span class="lab" id="${id}">${esc(d.label)}</span>${barreRiche()}
   <div class="riche-zone" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="${id}" style="--lignes:${d.rows||3}" ${a}>${v?briqueRiche(v):""}</div></div>`;
}

/* ───── Comportement ───── */
const zoneDe=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest?e.closest(".riche-zone"):null};
const enfin=()=>document.execCommand("styleWithCSS",false,true);
function marquerModifie(z){
  z.dataset.modif="1";
  clearTimeout(RICHE.minuteur);
  RICHE.minuteur=setTimeout(()=>enregistrerRiche(z),3000);
}
async function enregistrerRiche(z){
  clearTimeout(RICHE.minuteur);
  if(!z||!z.isConnected||z.dataset.modif!=="1")return;
  z.dataset.modif="";
  await sauver(z);
}
function restaurerSel(z){
  z.focus();
  const s=getSelection();
  if(RICHE.sel&&z.contains(RICHE.sel.commonAncestorContainer)){s.removeAllRanges();s.addRange(RICHE.sel)}
}
function commande(z,cmd,val){
  if(!z)return;
  if(!z.contains(getSelection().anchorNode))restaurerSel(z);
  enfin();document.execCommand(cmd,false,val);marquerModifie(z);majBarre(z);
}
const CMD_RICHE={gras:"bold",italique:"italic",souligne:"underline",barre:"strikeThrough",puces:"insertUnorderedList",num:"insertOrderedList",gauche:"justifyLeft",centre:"justifyCenter",droite:"justifyRight",justif:"justifyFull",retrait:"indent",deretrait:"outdent",efface:"removeFormat"};
function majBarre(z){
  const w=z&&z.closest(".riche");if(!w)return;
  const etat={gras:"bold",italique:"italic",souligne:"underline",puces:"insertUnorderedList",num:"insertOrderedList"};
  for(const [k,c] of Object.entries(etat)){const b=w.querySelector(`[data-rc="${k}"]`);if(b){let on=false;try{on=document.queryCommandState(c)}catch(e){}b.setAttribute("aria-pressed",on)}}
}
document.addEventListener("selectionchange",()=>{
  const s=getSelection();if(!s.rangeCount)return;
  const z=zoneDe(s.anchorNode);if(!z)return;
  RICHE.zone=z;RICHE.sel=s.getRangeAt(0).cloneRange();majBarre(z);
});
document.addEventListener("focusin",ev=>{
  const z=zoneDe(ev.target);if(!z||ev.target!==z)return;
  RICHE.zone=z;document.execCommand("defaultParagraphSeparator",false,"p");
});
document.addEventListener("focusout",ev=>{
  const z=zoneDe(ev.target);if(!z)return;
  const w=z.closest(".riche");if(ev.relatedTarget&&w&&w.contains(ev.relatedTarget))return;
  enregistrerRiche(z);
});
document.addEventListener("input",ev=>{const z=ev.target&&ev.target.classList&&ev.target.classList.contains("riche-zone")?ev.target:null;if(z)marquerModifie(z)});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&RICHE.zone)enregistrerRiche(RICHE.zone)});
addEventListener("pagehide",()=>{if(RICHE.zone)enregistrerRiche(RICHE.zone)});
/* La barre ne doit pas voler le focus à la zone d'écriture (sinon la sélection est perdue). */
document.addEventListener("mousedown",ev=>{if(ev.target.closest(".riche-barre button,.riche-pal button"))ev.preventDefault()});
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-rc],[data-rc-coul]");if(!b)return;
  const w=b.closest(".riche");if(!w)return;
  const z=w.querySelector(".riche-zone");
  if(b.dataset.rcCoul!==undefined){
    const mode=b.dataset.mode,c=b.dataset.rcCoul;
    if(mode==="texte")commande(z,"foreColor",c||"#000000");else commande(z,"hiliteColor",c||"#ffffff");
    w.querySelectorAll(".riche-pal").forEach(p=>p.hidden=true);return;
  }
  const k=b.dataset.rc;
  if(k==="plus"){const p=w.querySelector(".riche-plus");p.hidden=!p.hidden;b.setAttribute("aria-pressed",!p.hidden);return}
  if(k==="pal-texte"||k==="pal-fond"){
    const m=k==="pal-texte"?"texte":"fond";
    w.querySelectorAll(".riche-pal").forEach(p=>{p.hidden=p.dataset.pal!==m?true:!p.hidden});return;
  }
  if(k==="titre"){let v="";try{v=String(document.queryCommandValue("formatBlock")).toLowerCase()}catch(e){}commande(z,"formatBlock",v==="h4"?"p":"h4");return}
  if(CMD_RICHE[k])commande(z,CMD_RICHE[k]);
});
document.addEventListener("change",ev=>{
  const i=ev.target.closest&&ev.target.closest("[data-rc-autre]");if(!i)return;
  const w=i.closest(".riche"),z=w.querySelector(".riche-zone");
  restaurerSel(z);commande(z,i.dataset.rcAutre==="texte"?"foreColor":"hiliteColor",i.value);
  w.querySelectorAll(".riche-pal").forEach(p=>p.hidden=true);
});
/* Collage : mise en forme gardée (Word, Writer, pages web) mais nettoyée ; texte brut : retours à la ligne gardés. */
document.addEventListener("paste",ev=>{
  const z=zoneDe(ev.target);if(!z)return;
  ev.preventDefault();
  const cd=ev.clipboardData;let h=cd.getData("text/html");
  if(h){const m=h.match(/<!--StartFragment-->([\s\S]*?)<!--EndFragment-->/);h=nettoyerHtml(m?m[1]:h)}
  else h=esc(cd.getData("text/plain")).replace(/\r?\n/g,"<br>");
  document.execCommand("insertHTML",false,h);marquerModifie(z);
});
document.addEventListener("drop",ev=>{if(zoneDe(ev.target)&&ev.dataTransfer&&ev.dataTransfer.files&&ev.dataTransfer.files.length)ev.preventDefault()});

/* Réglages : couleurs proposées dans la barre (communes à l'équipe). */
function sectionRicheReglages(){
  const ligne=(mode,l)=>l.map((c,i)=>`<input type="color" data-riche-pal="${mode}|${i}" value="${c}" aria-label="Couleur ${i+1}">`).join(" ");
  return `<p class="aide">Les couleurs de la barre d'outils des bilans de réunion. Touche une pastille pour la changer ; le réglage est commun à toute l'équipe. Le bouton « ＋ » de la barre permet toujours de choisir une autre couleur.</p>
   <div class="recap-ligne"><span class="recap-lab">Police</span>${ligne("texte",couleursTexte())}</div>
   <div class="recap-ligne"><span class="recap-lab">Surligneur</span>${ligne("fond",couleursFond())}</div>
   <button type="button" class="btn petit" data-riche-reset="1">Rétablir les couleurs d'origine</button>`;
}
document.addEventListener("change",async ev=>{
  const i=ev.target.closest&&ev.target.closest("[data-riche-pal]");if(!i)return;
  const [mode,n]=i.dataset.richePal.split("|"),l=[...(mode==="texte"?couleursTexte():couleursFond())];
  l[+n]=i.value;
  try{await ecrireReglage(mode==="texte"?"riche_couleurs":"riche_surligneurs",l.join(";"));toast("✓ Couleur enregistrée pour toute l'équipe")}catch(e){toast("⚠ "+(e&&e.message||e))}
});
document.addEventListener("click",async ev=>{
  if(!ev.target.closest||!ev.target.closest("[data-riche-reset]"))return;
  try{await ecrireReglage("riche_couleurs","");await ecrireReglage("riche_surligneurs","");toast("✓ Couleurs d'origine rétablies");rendre()}catch(e){toast("⚠ "+(e&&e.message||e))}
});
