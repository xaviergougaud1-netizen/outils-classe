/* Fiche de passage : une page A4 pour l'enseignant suivant (ou la famille, un professionnel).
   Les rubriques se cochent à chaque impression ; les entretiens avec l'élève et leurs notes ne sont jamais repris.
   Rien n'est stocké, sauf la trace de remise (une rencontre « Autre ») si on la demande. */
const RUB_PASSAGE=[["parcours","Parcours et points d'appui"],["amenagements","Aménagements en classe"],["suivis","Suivis et aides"],["sante","PAI, MDPH, PPS, AESH (santé)"],["troubles","Troubles identifiés aux bilans (santé)"],["vigilance","Points de vigilance (texte libre)"]];
const MODELES_PASSAGE={interne:["Enseignant de l'année suivante",["parcours","amenagements","suivis","sante","vigilance"]],externe:["Famille ou professionnel de santé",["parcours","amenagements","suivis","vigilance"]]};
const passageEtat=id=>{
  if(!S.passage||S.passage.id!==id){const e=par("Eleves",id),an=anneeScolaire();
    S.passage={id,modele:"interne",rub:new Set(MODELES_PASSAGE.interne[1]),annee:(parcoursAnnee(id,an)?an:(deEleve("Parcours",id).map(p=>p.Annee).sort().pop()||an)),suivante:"",vigilance:""}}
  return S.passage;
};
function corpsPassage(P){
  const e=par("Eleves",P.id),p=parcoursAnnee(P.id,P.annee)||{},R=P.rub,B=[];
  const ligne=(l,v)=>v?`<tr><th>${esc(l)}</th><td>${v}</td></tr>`:"";
  B.push(`<table class="passage">${ligne("Élève",`<b>${esc(nomEleve(e))}</b>${e.Naissance?` · né(e) le ${fr(e.Naissance)}`:""}`)}${ligne("Classe "+P.annee,esc([p.Classe||e.Classe,p.Enseignant].filter(Boolean).join(" · ")))}${ligne("Classe à venir",esc(P.suivante))}</table>`);
  if(R.has("parcours")){
    const n=[p.Travail?`travail : ${esc(p.Travail)}`:"",p.Comportement?`comportement : ${esc(p.Comportement)}`:""].filter(Boolean).join(" · ");
    B.push(`<h3>Parcours</h3><table class="passage">${ligne("Points d'appui, réussites",esc(p.Points_appui||""))}${ligne("Repères (1 à 4)",n)}${ligne("Élève allophone",p.UPE2A?"oui (UPE2A)":"")}${ligne("Bilan de l'année",p.Commentaire?rendreRiche(p.Commentaire):"")}</table>`);
  }
  if(R.has("amenagements")){
    const a=Array.isArray(p.Amenagements)?p.Amenagements.slice(1):[];
    B.push(`<h3>Aménagements en classe</h3>${a.length?`<p>${a.map(esc).join(" · ")}</p>`:`<p class="aide">Aucun aménagement noté.</p>`}`);
  }
  if(R.has("suivis")){
    const aides=[p.Rased_suivi?"RASED (suivi)":p.Rased_demande?"RASED demandé":"",p.Psy_EN?"psychologue scolaire":"",p.Aide_perso_acceptee?"aide personnalisée":p.Aide_perso_proposee?"aide personnalisée proposée":"",p.Stage_RAN_accepte?"stage de réussite":"",p.Bilan_ortho_realise||bilanOrtho(P.id)?"bilan orthophonique réalisé":p.Bilan_ortho_preconise?"bilan orthophonique préconisé":""].filter(Boolean);
    deEleve("Aides",P.id).filter(x=>x.Etat==="En place"||x.Etat==="Accepté"||x.Etat==="Proposé").forEach(x=>{const t=x.Aide+(x.Etat==="En place"?"":" ("+x.Etat.toLowerCase()+")");if(!aides.some(a=>norm(a).startsWith(norm(x.Aide).slice(0,5))))aides.push(t)});
    const S2=deEleve("Suivis",P.id).filter(s=>s.Etat!=="Terminé"&&s.Etat!=="Arrêté");
    B.push(`<h3>Suivis et aides</h3>${aides.length?`<p>${aides.map(esc).join(" · ")}</p>`:""}${S2.length?`<ul>${S2.map(s=>`<li>${esc(nomSuivi(s)||"Suivi")} <span class="aide">${esc([s.Etat,s.Frequence].filter(Boolean).join(" · "))}</span></li>`).join("")}</ul>`:""}${!aides.length&&!S2.length?`<p class="aide">Aucun suivi en cours.</p>`:""}`);
  }
  if(R.has("sante")){
    const pais=deEleve("PAI",P.id).sort((a,b)=>(b.Date||0)-(a.Date||0)),m=deEleve("MDPH",P.id).filter(x=>mdphActif(x,aujourdhui()));
    const L=[p.PAI||pais.length?`PAI${pais[0]?` (à renouveler le ${fr(renouvPai(pais[0]))})`:""}`:"",p.PPS?"PPS":"",p.PPRE?"PPRE":"",p.PAP?"PAP":""].filter(Boolean);
    const M=m.map(x=>[texteDecisions(x),x.Quotite_AESH?x.Quotite_AESH+" h/sem"+(x.AESH&&par("AESH",x.AESH)?" avec "+nomAesh(par("AESH",x.AESH)):""):""].filter(Boolean).join(" · ")).filter(Boolean);
    B.push(`<h3>Dispositifs</h3>${L.length||M.length?`<p>${L.map(esc).join(" · ")}</p>${M.length?`<ul>${M.map(x=>`<li>MDPH : ${esc(x)}</li>`).join("")}</ul>`:""}`:`<p class="aide">Aucun dispositif noté.</p>`}`);
  }
  if(R.has("troubles")){
    const Bs=deEleve("Suivis",P.id).filter(s=>s.Bilan_date||liste(s.Troubles).length).sort((a,b)=>(b.Bilan_date||0)-(a.Bilan_date||0));
    B.push(`<h3>Troubles identifiés aux bilans</h3>${Bs.length?`<ul>${Bs.map(s=>`<li>${escSigles(liste(s.Troubles).map(t=>t+(liste(s.Troubles_plausibles).includes(t)?" (plausible)":" (diagnostiqué)")).join(", ")||"Bilan sans trouble noté")} <span class="aide">${esc(s.Type||"bilan")}${s.Bilan_date?" · "+fr(s.Bilan_date):""}</span></li>`).join("")}</ul>`:`<p class="aide">Aucun bilan noté.</p>`}`);
  }
  if(R.has("vigilance"))B.push(`<h3>Points de vigilance</h3><p id="pv-vig" style="white-space:pre-wrap">${esc(P.vigilance)||'<span class="aide">(à compléter)</span>'}</p>`);
  return B.join("");
}
function vuePassage(){
  const e=par("Eleves",S.passageId);if(!e)return `<div class="carte"><p class="aide">Élève introuvable.</p><a href="#accueil" data-nav="accueil">Accueil</a></div>`;
  const P=passageEtat(e.id),ans=[...new Set([anneeScolaire(),...deEleve("Parcours",e.id).map(x=>x.Annee)].filter(Boolean))].sort().reverse();
  return `<div class="carte noprint"><a href="#eleve/${e.id}" data-nav="eleve/${e.id}">← Fiche de ${esc(nomEleve(e))}</a><h2 style="margin:6px 0">Fiche de passage</h2>
   <p class="aide">Choisis le destinataire, coche ce qui peut lui être transmis, puis imprime. Les entretiens avec l'élève (confidences, conflits) ne sont jamais repris.</p>
   <div class="chips">${Object.entries(MODELES_PASSAGE).map(([k,[n]])=>`<button type="button" class="chip" data-pas-modele="${k}" aria-pressed="${P.modele===k}">${n}</button>`).join("")}</div>
   <div class="chips" style="margin-top:8px">${RUB_PASSAGE.map(([k,n])=>`<button type="button" class="chip" data-pas-rub="${k}" aria-pressed="${P.rub.has(k)}">${n}</button>`).join("")}</div>
   <div class="grille" style="margin-top:8px"><label class="ch"><span class="lab">Année à résumer</span><select data-pas-annee>${ans.map(a=>`<option ${a===P.annee?"selected":""}>${a}</option>`).join("")}</select></label>
   <label class="ch"><span class="lab">Classe à venir</span><input type="text" data-pas-suivante value="${esc(P.suivante)}" placeholder="ex. CM2"></label></div>
   ${P.rub.has("vigilance")?`<label class="ch large" style="margin-top:8px"><span class="lab">Points de vigilance (texte libre, propre à cette impression)</span><textarea rows="3" data-pas-vig>${esc(P.vigilance)}</textarea></label>`:""}
   <div class="actions" style="margin-top:8px"><button class="btn plein" data-act="imprimer">Imprimer</button><button class="btn" data-pas-trace="1" title="Ajoute une rencontre « Autre » dans la fiche de l'élève : date, destinataire, rubriques transmises">Noter la remise dans la fiche</button></div></div>
   <div class="carte feuille-passage"><h2 style="margin:0">Fiche de passage</h2><p class="aide" style="margin:0 0 8px">${esc(MODELES_PASSAGE[P.modele][0])} · établie le ${fr(aujourdhuiSec())} · école Andrée Chedid, Blain</p>${corpsPassage(P)}</div>`;
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-pas-modele],[data-pas-rub],[data-pas-trace]");if(!b)return;
  const P=passageEtat(S.passageId);
  try{
    if(b.dataset.pasModele){P.modele=b.dataset.pasModele;P.rub=new Set(MODELES_PASSAGE[P.modele][1]);return rendre()}
    if(b.dataset.pasRub){const k=b.dataset.pasRub;P.rub.has(k)?P.rub.delete(k):P.rub.add(k);return rendre()}
    if(b.dataset.pasTrace){
      const noms=RUB_PASSAGE.filter(([k])=>P.rub.has(k)).map(x=>x[1]).join(", ");
      await ajouter("Rencontres",{Eleve:P.id,Date:aujourdhuiSec(),Type:"Autre",Presents:MODELES_PASSAGE[P.modele][0],Resume:`Fiche de passage remise (${P.annee}${P.suivante?" vers "+P.suivante:""}). Rubriques transmises : ${noms}.`},"remise de la fiche de passage");
      toast("✓ Remise notée dans les rencontres")}
  }catch(e){toast("⚠ "+(e&&e.message||e))}
});
document.addEventListener("change",ev=>{
  const a=ev.target.closest("[data-pas-annee],[data-pas-suivante]");if(!a)return;
  const P=passageEtat(S.passageId);if(a.hasAttribute("data-pas-annee"))P.annee=a.value;else P.suivante=a.value;rendre();
});
document.addEventListener("input",ev=>{
  const a=ev.target.closest("[data-pas-vig]");if(!a)return;
  const P=passageEtat(S.passageId);P.vigilance=a.value;const v=$("pv-vig");if(v)v.textContent=a.value||"(à compléter)";
});
