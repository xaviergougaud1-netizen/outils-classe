/* Parcours élève : onglet « Années » (ancien onglet Parcours). Une carte par année scolaire, remplie toute seule à partir du reste
   (classe, enseignant, réunions et ESS, aides et dispositifs, suivis extérieurs, MDPH, PAI, entretiens) ; à la main seulement :
   travail et comportement, bilan de l'année (colonne Parcours.Commentaire, texte mis en forme) et rappels pour l'année suivante.
   Les anciennes cases de Parcours (RASED, PPRE, PAP…) sont reprises une fois dans la table Aides (migrerParcoursAides). */
const bornesAn=an=>{const a=+an.slice(0,4);return [Date.UTC(a,8,1)/1000,Date.UTC(a+1,7,31,23,59)/1000]};
const dansAn=(v,an)=>{const s=+v||0,[d,f]=bornesAn(an);return s>=d&&s<=f};
const chevauche=(deb,fin,an)=>{const [d,f]=bornesAn(an);return (!deb||deb<=f)&&(!fin||fin>=d)};
function anneesEleve(e){
  const A=new Set([anneeScolaire()]),ajoute=v=>{const d=versDate(v);if(d)A.add(anneeScolaire(d))};
  deEleve("Parcours",e.id).forEach(p=>p.Annee&&A.add(p.Annee));
  ["Rencontres","Entretiens","PAI"].forEach(t=>deEleve(t,e.id).forEach(r=>ajoute(r.Date)));
  deEleve("MDPH",e.id).forEach(m=>ajoute(m.Date_notification));
  deEleve("Aides",e.id).forEach(x=>ETAPES_AIDE.forEach(([,c])=>ajoute(x[c])));
  deEleve("Suivis",e.id).forEach(s=>{ajoute(s.Debut);ajoute(s.Date_preconisation)});
  return [...A].filter(a=>/^\d{4}-\d{4}$/.test(a)).sort().reverse();
}
const ANCIENNES_CASES=[["Rased_demande","RASED demandé"],["Rased_suivi","RASED suivi"],["Psy_EN","Psychologue scolaire"],["PPRE","PPRE"],["PAP","PAP"],["PPS","PPS"],["UPE2A","UPE2A"],["Aide_perso_proposee","Aide perso proposée"],["Aide_perso_acceptee","Aide perso acceptée"],["Stage_RAN_propose","Stage RAN proposé"],["Stage_RAN_accepte","Stage RAN accepté"],["Redoublement_preconise","Redoublement préconisé"]];
function carteAnnee(e,an,ouvert){
  const p=parcoursAnnee(e.id,an),courante=an===anneeScolaire(),k="an"+e.id+an;
  const R=deEleve("Rencontres",e.id).filter(r=>dansAn(r.Date,an)).sort((a,b)=>(a.Date||0)-(b.Date||0));
  const Ai=deEleve("Aides",e.id).filter(x=>ETAPES_AIDE.some(([,c])=>dansAn(x[c],an))||(x.Etat==="En place"&&chevauche(x.Date_en_place,x.Date_fin,an)));
  const Su=deEleve("Suivis",e.id).filter(s=>dansAn(s.Date_preconisation,an)||(s.Etat!=="Préconisé"&&chevauche(s.Debut,s.Fin,an)&&(s.Debut||s.Fin)));
  const M=deEleve("MDPH",e.id).filter(m=>dansAn(m.Date_notification,an)||chevauche(m.Date_notification,m.Fin,an)&&m.Date_notification);
  const P=deEleve("PAI",e.id).filter(x=>dansAn(x.Date,an)||chevauche(x.Date,renouvPai(x),an)&&x.Date);
  const En=deEleve("Entretiens",e.id).filter(r=>dansAn(r.Date,an)),parType={};En.forEach(r=>parType[r.Type||"Autre"]=(parType[r.Type||"Autre"]||0)+1);
  const Rp=(T.Rappels||[]).filter(r=>r.Eleve===e.id&&r.Source==="Annee:"+an);
  const ligne=(t,c)=>c?`<div class="an-ligne"><span class="an-t">${t}</span><div>${c}</div></div>`:"";
  const etapesDans=x=>ETAPES_AIDE.filter(([et,c])=>x[c]&&dansAn(x[c],an)).map(([et,c])=>`${et.toLowerCase()} le ${fr(x[c])}`).join(" → ")||"en place";
  const anciennes=p&&!tableConnue("Aides")?ANCIENNES_CASES.filter(([c])=>p[c]).map(([,l])=>l).concat(liste(p.Amenagements).length?["Aménagements : "+liste(p.Amenagements).join(", ")]:[]):[];
  const abs=p?NOMS_P.map((n,i)=>p["Abs_"+n]?`${n} : ${p["Abs_"+n]}`:"").filter(Boolean).join(" · "):"";
  const corps=`${p?`${enEdition(k)?champs("Parcours",p,[{c:"Classe",kind:"text",label:"Classe"},{c:"Enseignant",kind:"text",label:"Enseignant(s)"}]):""}
     <div class="chips">${champs("Parcours",p,GROUPES[0].f)}</div>
     ${enEdition(k)||!p.Commentaire?champ("Parcours",p,{c:"Commentaire",kind:"riche",rows:4,label:"Bilan de l'année"}):`<div class="bloc-riche"><b>Bilan de l'année</b>${rendreRiche(p.Commentaire)}</div>`}`
    :`<p class="aide noprint">Rien de saisi à la main pour cette année. <button class="btn petit" data-act="creer-parcours-an" data-an="${an}">Noter le bilan, le travail et le comportement</button></p>`}
   <div class="an-auto">
    ${ligne("Réunions",R.map(r=>`<button type="button" class="lien-cren" data-voir="rencontres|${r.id}">${fr(r.Date)} · ${esc(typeCourt(r))}</button>`).join(" · "))}
    ${ligne("Aides et dispositifs",Ai.map(x=>`<span><b>${esc(x.Aide)}</b> <span class="aide">${esc(etapesDans(x))}</span></span>`).join("<br>"))}
    ${ligne("Suivis extérieurs",Su.map(s=>`<button type="button" class="lien-cren" data-voir="suivis|${s.id}">${esc(nomSuivi(s)||s.Type||"Suivi")}</button> <span class="aide">${esc((s.Etat||"").toLowerCase())}</span>`).join(" · "))}
    ${ligne("MDPH",M.map(m=>esc(texteDecisions(m))+(m.Quotite_AESH?` · AESH ${m.Quotite_AESH} h`:"")).join("<br>"))}
    ${ligne("PAI",P.map(x=>esc(liste(x.Motif).join(", ")||"PAI")+(x.Date?` · ${fr(x.Date)}`:"")).join("<br>"))}
    ${ligne("Entretiens élève",Object.entries(parType).map(([t,n])=>`${esc(t)} : ${n}`).join(" · "))}
    ${ligne("Absences",esc(abs))}
    ${ligne("Anciennes cases",anciennes.map(x=>`<span class="pastille">${esc(x)}</span>`).join(" "))}
    ${ligne("Pour l'année suivante",Rp.map(r=>`<span>${r.Fait?"✓ ":""}${esc(r.Texte)}</span>`).join("<br>"))}
   </div>
   <div class="ajout-liste noprint" style="margin-top:8px"><input data-an-rappel="${an}" placeholder="Rappel pour l'année suivante (ex. revoir le PAP à la rentrée)" aria-label="Rappel pour l'année suivante"><button type="button" class="btn petit plein" data-an-rappel-ok="${an}">+ Rappel</button></div>`;
  return `<details class="carte carte-annee" data-mem="${k}o" ${ouvert?"open":""}><summary><b>${esc(an)}</b>${p&&p.Classe?` · ${esc(p.Classe)}`:""}${p&&p.Enseignant?` <span class="aide">${esc(p.Enseignant)}</span>`:""}${courante?` <span class="pastille ok">en cours</span>`:""}</summary>
   ${p?`<div class="actions noprint" style="justify-content:flex-end">${btnEdition(k)}</div>`:""}${corps}</details>`;
}
function ongletAnnees(e){
  const A=anneesEleve(e);
  return `<div class="carte noprint"><p class="aide" style="margin:0">Une carte par année scolaire, remplie toute seule : réunions, aides et dispositifs, suivis, MDPH, PAI, entretiens. À la main : travail, comportement, bilan de l'année et rappels pour l'année suivante.</p></div>`
   +A.map((an,i)=>carteAnnee(e,an,OUT.mem["an"+e.id+an+"o"]!==undefined?OUT.mem["an"+e.id+an+"o"]:i===0)).join("");
}
/* Rappel pour l'année suivante : une tâche datée du jour de la rentrée (1er septembre). */
async function rappelAnSuivant(an){
  const inp=document.querySelector(`[data-an-rappel="${an}"]`),t=inp?inp.value.trim():"";if(!t)return toast("Écris d'abord le rappel");
  const ech=Date.UTC(+an.slice(0,4)+1,8,1)/1000;
  await ajouter("Rappels",{Eleve:S.id,Texte:t,Echeance_type:"Jour",Echeance:ech,Source:"Annee:"+an,Responsable:lsGet("parcours-auteur","")},"rappel pour l'année suivante");
  toast("✓ Rappel pour le "+fr(ech));rendre();
}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-an-rappel-ok]");if(b)rappelAnSuivant(b.dataset.anRappelOk).catch(e=>toast("⚠ "+(e&&e.message||e)))});
document.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&ev.target.matches&&ev.target.matches("[data-an-rappel]")){ev.preventDefault();rappelAnSuivant(ev.target.dataset.anRappel).catch(e=>toast("⚠ "+(e&&e.message||e)))}});

/* Une fois (propriétaire) : les cases cochées dans l'ancien onglet Parcours deviennent des aides, sans rien effacer de Parcours. */
async function migrerParcoursAides(){
  if(!tableConnue("Aides")||(T.Reglages||[]).some(r=>r.Cle==="parcours_migre"))return;
  const cour=anneeScolaire(),acts=[],deja=new Set((T.Aides||[]).map(x=>x.Eleve+"|"+norm(x.Aide)));
  for(const p of (T.Parcours||[])){
    if(!p.Eleve||!p.Annee)continue;const [d,f]=bornesAn(p.Annee),passe=p.Annee<cour;
    const ajoute=(aide,etat,note)=>{const cle=p.Eleve+"|"+norm(aide);if(deja.has(cle))return;deja.add(cle);
      const v={Eleve:p.Eleve,Aide:aide,Note:(note?note+" · ":"")+"Repris de l'ancien onglet Parcours ("+p.Annee+")",Date_propose:d};
      if(etat!=="Proposé")v.Date_accepte=d;if(etat==="En place"||passe&&etat!=="Proposé")v.Date_en_place=d;
      v.Etat=passe?(etat==="Proposé"?"Refusé":"Terminé"):etat;if(passe)v[etat==="Proposé"?"Date_refus":"Date_fin"]=f;
      acts.push(["AddRecord","Aides",null,v])};
    if(p.Rased_suivi)ajoute("RASED","En place");else if(p.Rased_demande)ajoute("RASED","Proposé");
    if(p.Psy_EN)ajoute("Psychologue EN","En place");
    if(p.PPRE)ajoute("PPRE","En place");if(p.PAP)ajoute("PAP","En place");if(p.UPE2A)ajoute("UPE2A","En place");
    if(p.Aide_perso_acceptee)ajoute("Aide personnalisée (APC)","En place");else if(p.Aide_perso_proposee)ajoute("Aide personnalisée (APC)","Proposé");
    if(p.Stage_RAN_accepte)ajoute("Stage de réussite","En place");else if(p.Stage_RAN_propose)ajoute("Stage de réussite","Proposé");
    if(liste(p.Amenagements).length)ajoute("Aménagements","En place",liste(p.Amenagements).join(", "));
    if(p.Redoublement_preconise)ajoute("Maintien",p.Redoublement_avis_parents==="OK"?"Accepté":"Proposé");
    if(p.Orientation_proposee)ajoute("Orientation "+p.Orientation_proposee,p.Orientation_avis_parents==="OK"?"Accepté":"Proposé");
  }
  if(acts.length){await envoyer(acts);await charger()}
  await ecrireReglage("parcours_migre","1");
  if(acts.length)toast(`✓ ${acts.length} aide${acts.length>1?"s":""} reprise${acts.length>1?"s":""} de l'ancien onglet Parcours`);
}
