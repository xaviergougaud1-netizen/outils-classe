/* Parcours élève : éditeur des listes proposées (Réglages › Listes proposées).
   Rôle : remplacer les champs « a; b; c » par une liste d'éléments qu'on déplace (glisser à la souris ou au stylet ;
          au doigt : toucher la poignée de l'élément puis celle de sa nouvelle place ; clavier : flèches haut/bas sur la poignée),
          qu'on renomme, qu'on ajoute et qu'on retire.
   Stockage : inchangé, un texte « a; b; c » dans la table Reglages (même clé qu'avant) ; annulable avec Ctrl+Z.
   Réservé au propriétaire en écriture (la table Reglages est verrouillée pour les éditeurs) ; les autres voient la liste. */
const LISTES_EDIT=[
 ["types_suivi","🩺 Types de suivi extérieur (SESSAD, CMP… ; les noms se saisissent dans la fiche ou l'annuaire)"],
 ["nature_mdph","📄 Natures d'une notification MDPH (ULIS, SESSAD, ITEP…)"],
 ["troubles","🧩 Troubles proposés après un bilan"],
 ["preconisations_reunion","🤝 Aides, dispositifs et préconisations proposés dans une réunion (RASED, PPRE, maintien…)"],
 ["presents_reunion","👥 Personnes présentes proposées en réunion (RDV parents, équipe éducative, ESS)"],
 ["roles_conflit","⚡ Rôles proposés dans un conflit"],
 ["suites_entretien","➡️ Suites proposées après un entretien"],
 ["motifs_pai","💊 Motifs de PAI"],
 ["atsem_ecole","🧸 ATSEM de l'école"],
 ["dispositifs","🧩 Dispositifs de l'école (ULIS…)"],
 ["jours_ecole","📅 Jours d'école (emploi du temps des AESH)"],
 ["rappel_modeles_eleve","🔔 Fiche élève (À faire pour cet élève)"],
 ["rappel_modeles","🔔 Suivi extérieur ({type} = suivi, {pro} = professionnel)"],
 ["rappel_modeles_reunion","🔔 RDV parents, équipe éducative, ESS ({type} = type de réunion)"],
 ["rappel_modeles_entretien","🔔 Entretien avec l'élève"],
 ["rappel_modeles_mdph","🔔 Notification MDPH"],
 ["rappel_modeles_general","🔔 Accueil et page À faire (rappel sans élève)"]
];
const LISTES_AUTRES=["presents_reunion","preconisations_reunion","troubles"];
const defautListe=cle=>String((REGLAGES_DEFAUT.find(x=>x[0]===cle)||[])[1]||"");
const decoupeListe=v=>String(v||"").split(/[;\n]/).map(x=>x.trim()).filter(Boolean);
const itemsListe=cle=>decoupeListe(reglage(cle,defautListe(cle)));
async function ecrireListe(cle,items,etiquette){
  const avant=String(reglage(cle,defautListe(cle))),apres=items.join("; ");
  if(avant===apres)return;
  await ecrireReglage(cle,apres);
  PILE.push({label:etiquette||"liste",undo:async()=>{await ecrireReglage(cle,avant)}});
  majBoutonAnnuler();
  toast("✓ Liste enregistrée pour toute l'équipe");
}
function editeursListes(cles){
  const ecrit=PROPRIO===true;
  return LISTES_EDIT.filter(([c])=>!cles||cles.includes(c)).map(([cle,lib])=>{
    const L=itemsListe(cle),A=LISTES_AUTRES.includes(cle)?autresListe(cle).map(norm):[],k="lst"+cle,choisi=OUT.mem.listeChoix&&OUT.mem.listeChoix.startsWith(cle+"|")?+OUT.mem.listeChoix.split("|")[1]:-1;
    const corps=ecrit?`${cle==="preconisations_reunion"?`<p class="aide" style="margin:4px 0">« Étapes » allumé : l'aide cochée en réunion se suit étape par étape (proposé, accepté, en place, terminé), avec une alerte tant qu'elle n'est pas en place. Éteint : simple case cochée dans la réunion. Pour l'orthophoniste, l'ergothérapeute, le psychomotricien et le CMP, le suivi extérieur « préconisé » est créé dans tous les cas et avance avec l'aide (en place = en cours).</p>`:""}${LISTES_AUTRES.includes(cle)?`<p class="aide" style="margin:4px 0">Touche « Autres » devant un élément pour le ranger sous le bouton « Autres » (il reste visible quand il est coché).</p>`:""}<ul class="liste-edit" data-liste="${cle}">${L.map((x,i)=>`<li class="${i===choisi?"choisi":""}"><span class="poignee" role="button" tabindex="0" data-poignee="${cle}|${i}" title="Glisser pour déplacer (au doigt : touche ici, puis la nouvelle place)" aria-label="Déplacer ${esc(x)}">⠿</span>${cle==="troubles"?(()=>{const m=String(x).match(/(?:^|[^A-Za-zÀ-ÿ])([A-Z][A-Z0-9]{1,6})(?![A-Za-zÀ-ÿ])/g);return m?`<span class="sigle-tag">${m.map(y=>esc(y.replace(/^[^A-Z]/,""))).join(" ")}</span>`:""})():""}<input data-liste-item="${cle}|${i}" value="${esc(x)}" aria-label="Élément ${i+1}">${cle==="preconisations_reunion"?`<select class="cat-preco" data-cat-preco="${esc(x)}" aria-label="Groupe de ${esc(x)}" title="Groupe dans la réunion">${CAT_PRECO.map(([c,t])=>`<option value="${c}" ${catPreco(x)===c?"selected":""}>${t.replace(/ \(.*/,"")}</option>`).join("")}</select>`:""}${cle==="preconisations_reunion"?`<button type="button" class="chip petit-chip" data-aide-suivi="${i}" aria-pressed="${!sansSuivi().includes(norm(x))}" title="Suivre étape par étape (proposé, accepté, en place…) avec une alerte tant que ce n'est pas en place${TYPE_SUIVI_PRECO(x)?" ; le suivi extérieur avance avec":""}">Étapes</button>`:""}${LISTES_AUTRES.includes(cle)?`<button type="button" class="chip petit-chip" data-liste-autre="${cle}|${i}" aria-pressed="${A.includes(norm(x))}" title="Ranger sous « Autres » : l'élément n'apparaît que si on ouvre « Autres »">Autres</button>`:""}<button type="button" class="lien-sup" data-liste-retirer="${cle}|${i}" title="Retirer de la liste" aria-label="Retirer ${esc(x)}">✕</button></li>`).join("")||`<li class="aide">Liste vide.</li>`}</ul>
      <div class="ajout-liste"><input data-liste-ajout="${cle}" placeholder="Ajouter un élément…" aria-label="Nouvel élément"><button type="button" class="btn petit plein" data-liste-ajouter="${cle}">+ Ajouter</button></div>
      <button type="button" class="lien-aide" data-liste-defaut="${cle}">Rétablir la liste d'origine</button>`
     :L.map(x=>`<span class="pastille">${esc(x)}</span>`).join(" ")+`<p class="aide">Modifiable par la direction.</p>`;
    return `<details class="sous" data-mem="${k}" ${OUT.mem[k]?"open":""}><summary>${esc(lib)} <span class="aide">(${L.length})</span></summary>${corps}</details>`;
  }).join("");
}
function reindexerListe(ul){
  [...ul.querySelectorAll("li")].forEach((li,i)=>{
    const c=ul.dataset.liste;
    li.querySelectorAll("[data-poignee]").forEach(e=>e.dataset.poignee=c+"|"+i);
    li.querySelectorAll("[data-liste-item]").forEach(e=>e.dataset.listeItem=c+"|"+i);
    li.querySelectorAll("[data-liste-retirer]").forEach(e=>e.dataset.listeRetirer=c+"|"+i);
  });
}
const valeursDe=ul=>[...ul.querySelectorAll("input[data-liste-item]")].map(i=>i.value.trim()).filter(Boolean);
const parseCle=s=>{const [c,i]=String(s).split("|");return [c,+i]};
async function sauverOrdre(ul,etiquette){
  try{await ecrireListe(ul.dataset.liste,valeursDe(ul),etiquette||"ordre de la liste");reindexerListe(ul)}catch(e){toast("⚠ "+(e&&e.message||e));await rendre()}
}
async function deplacerListe(cle,de,vers){
  const L=itemsListe(cle);if(de===vers||de<0||vers<0||de>=L.length||vers>=L.length)return;
  const [x]=L.splice(de,1);L.splice(vers,0,x);
  OUT.mem.listeChoix=null;
  try{await ecrireListe(cle,L,"ordre de la liste")}catch(e){toast("⚠ "+(e&&e.message||e))}
  await rendre();
}
/* Glisser à la souris ou au stylet. */
let DRAG_L=null;
document.addEventListener("pointerdown",ev=>{
  const h=ev.target.closest&&ev.target.closest("[data-poignee]");if(!h)return;
  const [cle,i]=parseCle(h.dataset.poignee);
  if(ev.pointerType==="touch"){ // au doigt : toucher puis toucher
    const ch=OUT.mem.listeChoix;
    if(ch&&ch.startsWith(cle+"|")){const de=+ch.split("|")[1];if(de===i){OUT.mem.listeChoix=null;rendre()}else deplacerListe(cle,de,i)}
    else{OUT.mem.listeChoix=cle+"|"+i;rendre()}
    ev.preventDefault();return;
  }
  const li=h.closest("li");DRAG_L={li,ul:li.parentNode};li.classList.add("deplace");
  try{h.setPointerCapture(ev.pointerId)}catch(e){}
  ev.preventDefault();
});
document.addEventListener("pointermove",ev=>{
  if(!DRAG_L)return;
  const el=document.elementFromPoint(ev.clientX,ev.clientY),cible=el&&el.closest&&el.closest("li");
  if(!cible||cible===DRAG_L.li||cible.parentNode!==DRAG_L.ul)return;
  const r=cible.getBoundingClientRect(),apres=ev.clientY>r.top+r.height/2;
  DRAG_L.ul.insertBefore(DRAG_L.li,apres?cible.nextSibling:cible);
});
const finDrag=async()=>{if(!DRAG_L)return;const {li,ul}=DRAG_L;DRAG_L=null;li.classList.remove("deplace");await sauverOrdre(ul)};
document.addEventListener("pointerup",finDrag);
document.addEventListener("pointercancel",finDrag);
/* Clavier : flèches haut / bas sur la poignée. */
document.addEventListener("keydown",async ev=>{
  const h=ev.target.closest&&ev.target.closest("[data-poignee]");if(!h)return;
  if(ev.key!=="ArrowUp"&&ev.key!=="ArrowDown")return;
  ev.preventDefault();const [cle,i]=parseCle(h.dataset.poignee),vers=i+(ev.key==="ArrowUp"?-1:1);
  await deplacerListe(cle,i,vers);
  const n=document.querySelector(`[data-poignee="${cle}|${Math.max(0,vers)}"]`);if(n)n.focus();
});
async function ajouterListe(cle){
  const inp=document.querySelector(`[data-liste-ajout="${cle}"]`);if(!inp)return;
  const txt=inp.value.trim();if(!txt)return toast("Écris d'abord l'élément à ajouter");
  const L=itemsListe(cle);
  if(L.some(x=>norm(x)===norm(txt)))return toast("Cet élément est déjà dans la liste");
  if(/;/.test(txt))return toast("Pas de point-virgule dans un élément");
  try{await ecrireListe(cle,[...L,txt],"ajout dans la liste")}catch(e){return toast("⚠ "+(e&&e.message||e))}
  OUT.mem["lst"+cle]=true;await rendre();
  const n=document.querySelector(`[data-liste-ajout="${cle}"]`);if(n)n.focus();
}
document.addEventListener("keydown",ev=>{
  if(ev.key==="Enter"&&ev.target.matches&&ev.target.matches("[data-liste-ajout]")){ev.preventDefault();ajouterListe(ev.target.dataset.listeAjout)}
});
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-liste-ajouter],[data-liste-retirer],[data-liste-defaut]");if(!b)return;
  if(b.dataset.listeAjouter)return ajouterListe(b.dataset.listeAjouter);
  if(!b.dataset.conf){b.dataset.conf="1";b.dataset.txt=b.textContent;b.textContent=b.dataset.listeDefaut?"Oui, rétablir":"Retirer ?";setTimeout(()=>{b.dataset.conf="";if(b.isConnected)b.textContent=b.dataset.txt},4000);return}
  try{
    if(b.dataset.listeRetirer){const [cle,i]=parseCle(b.dataset.listeRetirer),L=itemsListe(cle);L.splice(i,1);await ecrireListe(cle,L,"retrait dans la liste")}
    else{const cle=b.dataset.listeDefaut;await ecrireListe(cle,decoupeListe(defautListe(cle)),"liste d'origine")}
  }catch(e){toast("⚠ "+(e&&e.message||e))}
  await rendre();
});
/* Renommer un élément (les anciennes saisies gardent l'ancien texte). */
document.addEventListener("change",async ev=>{
  const i=ev.target.closest&&ev.target.closest("[data-liste-item]");if(!i)return;
  const ul=i.closest("ul");if(!i.value.trim()){await rendre();return toast("Un élément ne peut pas être vide : utilise ✕ pour le retirer")}
  if(/;/.test(i.value)){i.value=i.value.replace(/;/g,",")}
  await sauverOrdre(ul,"renommage dans la liste");
});

/* « Autres » : range un élément sous le bouton « Autres » (réglage <liste>_autres). */
async function basculerAutre(cle,i){
  const x=itemsListe(cle)[i];if(!x)return;
  const cle2=cle+"_autres",avant=String(reglage(cle2,defautListe(cle2))),A=autresListe(cle),k=norm(x);
  const apres=(A.some(a=>norm(a)===k)?A.filter(a=>norm(a)!==k):[...A,x]).join("; ")||"-";
  await ecrireReglage(cle2,apres);
  PILE.push({label:"liste Autres",undo:async()=>{await ecrireReglage(cle2,avant)}});majBoutonAnnuler();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-liste-autre]");if(!b)return;
  try{const [c,i]=parseCle(b.dataset.listeAutre);await basculerAutre(c,i);await rendre()}catch(e){toast("⚠ "+(e&&e.message||e))}
});
/* Bouton « Autres (n) » dans les choix d'une réunion, des préconisations ou des troubles. */
document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-autres]");if(!b)return;
  const k=b.dataset.autres;OUT.mem[k]=!OUT.mem[k];rendre();
});
/* Nouveau type de professionnel : propose de l'ajouter aux présents des réunions (direction seulement). */
function proposerTypePresent(type){
  type=String(type||"").trim();if(!type||PROPRIO!==true)return;
  const k=norm(type),deja=[...decoupeListe(reglage("presents_reunion",defautListe("presents_reunion"))),...decoupeListe(reglage("presents_ee_ess",defautListe("presents_ee_ess"))),"ATSEM","AESH","Orthophoniste","Enseignant"].some(x=>norm(x)===k||(k.length>=6&&norm(x).startsWith(k.slice(0,6))));
  let refus={};try{refus=JSON.parse(localStorage.getItem("parcours_types_refuses")||"{}")}catch(e){}
  if(deja||refus[k]||OUT.mem["tp"+k])return;OUT.mem["tp"+k]=true;
  let el=document.getElementById("question-type");if(el)el.remove();
  el=document.createElement("div");el.id="question-type";el.className="question-type noprint";el.setAttribute("role","dialog");
  el.innerHTML=`<p style="margin:0 0 8px"><b>Nouveau type : « ${esc(type)} »</b><br>L'ajouter aux personnes présentes proposées en réunion ?</p><div class="actions"><button type="button" class="btn petit plein" data-qt="autre">Oui, sous « Autre »</button><button type="button" class="btn petit" data-qt="visible">Oui, toujours visible</button><button type="button" class="btn petit" data-qt="non">Non</button></div>`;
  el.addEventListener("click",async ev=>{
    const b=ev.target.closest("[data-qt]");if(!b)return;const r=b.dataset.qt;el.remove();
    try{
      if(r==="non"){refus[k]=1;try{localStorage.setItem("parcours_types_refuses",JSON.stringify(refus))}catch(e){}return}
      await ecrireListe("presents_reunion",[...itemsListe("presents_reunion"),type],"présent ajouté");
      if(r==="autre"){const A=autresListe("presents_reunion");await ecrireReglage("presents_reunion_autres",[...A,type].join("; "))}
      toast("✓ « "+type+" » ajouté aux présents proposés");await rendre();
    }catch(e){toast("⚠ "+(e&&e.message||e))}
  });
  document.body.appendChild(el);
}

/* Réglages › Professionnels : ajouter une personne (fonction + nom) à l'annuaire ; elle est proposée dans les suivis et les réunions. */
function sectionAnnuaireReglages(){
  const P=T.Professionnels||[],par_type={};P.forEach(p=>{const t=p.Type||"Autres";par_type[t]=(par_type[t]||0)+1});
  return `<p class="aide">Écris la fonction et le nom : la personne est ajoutée à l'annuaire si elle n'y est pas déjà, puis proposée dans les suivis extérieurs et les réunions.</p>
  <div class="ajout-liste" style="flex-wrap:wrap"><input data-ann-fonction list="fonctions-ann" placeholder="Fonction (psychologue, SESSAD…)" aria-label="Fonction"><input data-ann-nom placeholder="Nom" aria-label="Nom"><button type="button" class="btn petit plein" data-ann-ajouter="1">+ Ajouter</button></div>
  <datalist id="fonctions-ann">${fonctionsConnues().map(x=>`<option value="${esc(x)}">`).join("")}</datalist>
  <p class="aide" style="margin-top:8px">Dans l'annuaire : ${Object.entries(par_type).sort((a,b)=>a[0].localeCompare(b[0],"fr")).map(([t,n])=>`<span class="pastille">${esc(t)} <b>${n}</b></span>`).join(" ")||"personne pour l'instant."}</p>`;
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-ann-ajouter]");if(!b)return;
  const f=document.querySelector("[data-ann-fonction]"),n=document.querySelector("[data-ann-nom]"),fonc=f.value.trim(),nom=n.value.trim();
  if(!fonc||!nom)return toast("Écris la fonction et le nom");
  try{const t=await trouverOuCreerPro(fonc,nom);toast(t.cree?"✓ "+nom+" ajouté(e) à l'annuaire":nom+" est déjà dans l'annuaire");if(t.cree)proposerTypePresent(fonc);OUT.ouverts.annuaire=true;await rendre()}catch(e){toast("⚠ "+(e&&e.message||e))}
});
document.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&ev.target.matches&&ev.target.matches("[data-ann-fonction],[data-ann-nom]")){ev.preventDefault();const b=document.querySelector("[data-ann-ajouter]");if(b)b.click()}});

/* Groupe d'un élément (aides, dispositifs, préconisations), annulable. */
document.addEventListener("change",async ev=>{
  const el=ev.target.closest&&ev.target.closest("[data-cat-preco]");if(!el)return;
  const avant=String(reglage("preconisations_categories","{}")||"{}"),o=catsPreco();o[norm(el.dataset.catPreco)]=el.value;
  try{await ecrireReglage("preconisations_categories",JSON.stringify(o));PILE.push({label:"groupe de l'aide",undo:async()=>{await ecrireReglage("preconisations_categories",avant)}});majBoutonAnnuler();toast("✓ Rangé dans « "+(CAT_PRECO.find(c=>c[0]===el.value)||["",""])[1]+" »")}
  catch(e){toast("⚠ "+(e&&e.message||e))}
});
/* Aides suivies étape par étape : réglage « preconisations_sans_suivi » (ce qu'on ne suit PAS ; « - » = tout est suivi). */
const sansSuivi=()=>decoupeListe(reglage("preconisations_sans_suivi","-")).filter(x=>x!=="-").map(norm);
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-aide-suivi]");if(!b)return;
  const x=itemsListe("preconisations_reunion")[+b.dataset.aideSuivi];if(!x)return;
  const avant=String(reglage("preconisations_sans_suivi","-")),L=decoupeListe(avant).filter(y=>y!=="-"),k=norm(x);
  const apres=(L.some(y=>norm(y)===k)?L.filter(y=>norm(y)!==k):[...L,x]).join("; ")||"-";
  try{await ecrireReglage("preconisations_sans_suivi",apres);PILE.push({label:"suivi des aides",undo:async()=>{await ecrireReglage("preconisations_sans_suivi",avant)}});majBoutonAnnuler();
    toast(apres.split("; ").map(norm).includes(k)?`« ${x} » : simple case, sans suivi`:`« ${x} » : suivi étape par étape`);await rendre()}
  catch(e){toast("⚠ "+(e&&e.message||e))}
});

/* ---------- Ordre par glissement (blocs de l'accueil, cadres du Résumé…) ----------
   Même geste que les listes : glisser la poignée ⠿ à la souris ou au stylet ; au doigt, toucher la poignée puis celle de la
   nouvelle place ; au clavier, flèches haut / bas. À la fin, fin(id, clés dans le nouvel ordre) enregistre. */
const ORDRES={accueil:L=>prefAction("ordre","accueil,"+L.join(",")),resume:L=>prefAction("ordre","resume,"+L.join(",")),onglets:L=>prefAction("ordre","onglets,"+L.join(","))};
function listeOrdre(id,cles,libelle,extra){
  const ch=OUT.mem.ordreChoix;
  return `<ul class="liste-edit liste-ordre" data-ordre="${id}">${cles.map((k,i)=>`<li data-k="${esc(k)}" class="${ch===id+"|"+i?"choisi":""}"><span class="poignee" role="button" tabindex="0" data-poignee-o="${id}|${i}" title="Glisser pour déplacer (au doigt : touche ici, puis la nouvelle place)" aria-label="Déplacer">⠿</span>${libelle(k)}${extra?extra(k):""}</li>`).join("")}</ul>`;
}
const clesOrdre=ul=>[...ul.querySelectorAll(":scope>li")].map(li=>li.dataset.k);
function deplacerOrdre(id,de,vers){
  const ul=document.querySelector(`[data-ordre="${id}"]`);if(!ul)return;const L=clesOrdre(ul);
  OUT.mem.ordreChoix=null;if(de===vers||vers<0||vers>=L.length){rendre();return}
  const [x]=L.splice(de,1);L.splice(vers,0,x);ORDRES[id](L);
}
let DRAG_O=null;
document.addEventListener("pointerdown",ev=>{
  const h=ev.target.closest&&ev.target.closest("[data-poignee-o]");if(!h)return;
  const [id,i]=parseCle(h.dataset.poigneeO);
  if(ev.pointerType==="touch"){const ch=OUT.mem.ordreChoix;
    if(ch&&ch.startsWith(id+"|"))deplacerOrdre(id,+ch.split("|")[1],i);else{OUT.mem.ordreChoix=id+"|"+i;rendre()}
    ev.preventDefault();return}
  const li=h.closest("li");DRAG_O={li,ul:li.parentNode,avant:clesOrdre(li.parentNode).join()};li.classList.add("deplace");
  try{h.setPointerCapture(ev.pointerId)}catch(e){}
  ev.preventDefault();
});
document.addEventListener("pointermove",ev=>{
  if(!DRAG_O)return;
  const el=document.elementFromPoint(ev.clientX,ev.clientY),cible=el&&el.closest&&el.closest("li");
  if(!cible||cible===DRAG_O.li||cible.parentNode!==DRAG_O.ul)return;
  const r=cible.getBoundingClientRect();DRAG_O.ul.insertBefore(DRAG_O.li,ev.clientY>r.top+r.height/2?cible.nextSibling:cible);
});
const finDragO=()=>{if(!DRAG_O)return;const {li,ul,avant}=DRAG_O;DRAG_O=null;li.classList.remove("deplace");const L=clesOrdre(ul);if(L.join()!==avant)ORDRES[ul.dataset.ordre](L)};
document.addEventListener("pointerup",finDragO);
document.addEventListener("pointercancel",finDragO);
document.addEventListener("keydown",ev=>{
  const h=ev.target.closest&&ev.target.closest("[data-poignee-o]");if(!h||(ev.key!=="ArrowUp"&&ev.key!=="ArrowDown"))return;
  ev.preventDefault();const [id,i]=parseCle(h.dataset.poigneeO),vers=i+(ev.key==="ArrowUp"?-1:1);
  deplacerOrdre(id,i,vers);setTimeout(()=>{const n=document.querySelector(`[data-poignee-o="${id}|${vers}"]`);if(n)n.focus()},50);
});
