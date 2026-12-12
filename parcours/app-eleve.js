/* Parcours élève : fiche d'un élève (en-tête, onglets Résumé, Parcours, Suivi extérieur, RDV parents, Entretiens, MDPH et PAI). */
function contact(pr){if(!pr)return "";return `<span class="aide">${esc(pr.Type||"")}${pr.Telephone?` · <a href="tel:${esc(pr.Telephone.replace(/\s/g,""))}">${esc(pr.Telephone)}</a>`:""}${pr.Mail?` · <a href="mailto:${esc(pr.Mail)}">${esc(pr.Mail)}</a>`:""}</span>`}
const ONGLETS=[["resume","Résumé"],["parcours","Années"],["suivis","Suivi extérieur"],["rencontres","RDV parents"],["entretiens","Entretiens élève"],["mdph","MDPH"],["pai","PAI"],["protection","Protection"]];
/* L'onglet Protection (IP, signalements) n'existe que pour le propriétaire du document. */
/* Ordre des onglets réglable en glissant (Réglages › Fiche élève), onglets masquables sauf Résumé. */
function ordreOnglets(){const o=(PREF.ordreOnglets||[]).filter(k=>ONGLETS.some(x=>x[0]===k));for(const [k] of ONGLETS)if(!o.includes(k))o.push(k);return o}
const ongletsVisibles=()=>ordreOnglets().map(k=>ONGLETS.find(x=>x[0]===k)).filter(([k])=>(k!=="protection"||PROPRIO===true)&&(k==="resume"||k===S.onglet||!(PREF.masquesOnglets||[]).includes(k)));
function vueEleve(){
  const e=par("Eleves",S.id);if(!e)return `<div class="carte"><p>Élève introuvable.</p></div>`;
  let h=`<div class="carte"><div class="entete-eleve"><div class="id-eleve"><h2>${esc(nomEleve(e))}</h2><span class="aide">${esc(e.Classe||"Sans classe")}${e.Dispositif?` · <b>${esc(e.Dispositif)}</b>`:""}${e.Naissance?` · né(e) le ${fr(e.Naissance)} (${age(e.Naissance)})`:""}${e.Arrivee?` · arrivé(e) le ${fr(e.Arrivee)}${e.Ecole_origine?" de "+esc(e.Ecole_origine):""}`:""}${e.Statut==="Archivé"?` · radié${e.Depart?" le "+fr(e.Depart):""}${e.Motif_depart?" ("+esc(e.Motif_depart)+")":""}`:""}${(()=>{const m=[["Naissance","date de naissance"],["Classe","classe"],["INE","INE"],["Niveau","niveau"]].filter(([k])=>!e[k]).map(x=>x[1]);return m.length&&present(e)?`<span class="noprint"> · À compléter : ${m.join(", ")}.</span>`:""})()}</span></div>
   <div class="noprint actions"><button class="btn petit" data-act="modifier">${S.edit?"Fermer":"Modifier"}</button>${champ("Eleves",e,{c:"A_suivre",kind:"bool",label:"👁 À suivre"})}
    <details class="menu-plus"><summary class="btn petit" title="Imprimer, fiche de passage, supprimer…" aria-label="Plus d'actions">⋯</summary><div class="menu-liste"><button class="btn petit" data-act="imprimer">🖨 Imprimer la fiche</button><a class="btn petit" href="#passage/${e.id}" data-nav="passage/${e.id}">📄 Fiche de passage</a>${peutSupprimer()?`<a class="btn petit danger" href="#purge/${e.id}" data-nav="purge/${e.id}">🗑 Supprimer l'élève</a>`:""}</div></details></div></div>
   ${S.edit?`<div class="noprint">${champs("Eleves",e,F_ELEVE.filter(d=>d.c!=="Dispositif"||"Dispositif" in e))}${present(e)||PROPRIO!==true?"":`<h3 style="margin-top:10px">Radiation</h3>${champs("Eleves",e,F_RADIE)}`}<div class="actions" style="margin-top:8px">${PROPRIO!==true?"":present(e)?`<button class="btn petit" data-act="archiver">Radier (l'élève quitte l'école)</button>`:`<button class="btn petit" data-act="reactiver">Réactiver (l'élève est de retour)</button>`}${peutSupprimer()?`<a class="btn petit danger" href="#purge/${e.id}" data-nav="purge/${e.id}">Effacer tout le dossier (droit d'effacement)…</a>`:""}</div></div>`:""}${suivreEleve(e)}</div>
   <div class="onglets noprint" role="tablist">${ongletsVisibles().map(([k,l])=>`<button role="tab" data-onglet="${k}" aria-selected="${S.onglet===k}">${l}</button>`).join("")}</div>`;
  return h+({resume:ongletResume,parcours:ongletAnnees,suivis:ongletSuivis,rencontres:ongletRencontres,entretiens:ongletEntretiens,mdph:ongletMdph,pai:ongletPai,protection:ongletProtection})[PROPRIO===true||S.onglet!=="protection"?S.onglet:"resume"](e)+`<datalist id="classes">${[...new Set(T.Eleves.map(x=>x.Classe).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join("")}</datalist>`;
}
const avis=v=>v==="OK"?"favorable":v==="N"?"défavorable":"en attente";
function preconisations(id){
  const p=parcoursAnnee(id,anneeScolaire()),o=[];
  if(p){
    if(p.Bilan_ortho_preconise&&!p.Bilan_ortho_realise&&!bilanOrtho(id))o.push("Bilan orthophonique préconisé, pas encore réalisé");
    if(p.Rased_demande&&!p.Rased_suivi)o.push("RASED demandé, pas encore de suivi");
    if(p.Aide_perso_proposee&&!p.Aide_perso_acceptee)o.push("Aide personnalisée proposée, pas encore acceptée");
    if(p.Stage_RAN_propose&&!p.Stage_RAN_accepte)o.push("Stage RAN proposé, pas encore accepté");
    if(p.Redoublement_preconise)o.push(`Redoublement préconisé (parents : ${avis(p.Redoublement_avis_parents)}, IEN : ${avis(p.Redoublement_avis_IEN)})`);
    if(p.Orientation_proposee)o.push(`Orientation ${p.Orientation_proposee} proposée (parents : ${avis(p.Orientation_avis_parents)}, commission : ${avis(p.Orientation_avis_commission)})`);
  }
  for(const s of deEleve("Suivis",id))if(s.Etat==="Préconisé")o.push(`Suivi ${nomSuivi(s)||"à préciser"} préconisé le ${fr(s.Date_preconisation)}`);
  return o;
}
/* Jour et heure d'un suivi en cours : un ou plusieurs créneaux (ex. mardi 16 h 30–17 h 15, jeudi 8 h). */
const JOURS_SUIVI=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
const heureFr=h=>{const m=minutes(h);return m==null?"":Math.floor(m/60)+" h"+(m%60?" "+String(m%60).padStart(2,"0"):"")};
const creneauxSuivi=s=>(T.SuiviCreneaux||[]).filter(c=>c.Suivi===s.id).sort((a,b)=>JOURS_SUIVI.indexOf(a.Jour)-JOURS_SUIVI.indexOf(b.Jour)||(minutes(a.Debut)||0)-(minutes(b.Debut)||0));
const texteCreneau=c=>[c.Jour,c.Debut?(c.Fin?`${heureFr(c.Debut)}–${heureFr(c.Fin)}`:heureFr(c.Debut)):""].filter(Boolean).join(" ");
const creneauxTexte=s=>creneauxSuivi(s).map(texteCreneau).filter(Boolean).join(", ");
function blocCreneauxSuivi(s){
  const L=creneauxSuivi(s);
  return `<div class="ch large" style="margin-top:8px"><span class="lab">Jour et heure</span>${L.map(c=>`<div class="cren-suivi">
    <select data-t="SuiviCreneaux" data-id="${c.id}" data-c="Jour" data-k="choice" aria-label="Jour"><option value="">Jour…</option>${[...new Set([...JOURS_SUIVI,c.Jour].filter(Boolean))].map(j=>`<option ${j===c.Jour?"selected":""}>${esc(j)}</option>`).join("")}</select>
    <input type="time" data-t="SuiviCreneaux" data-id="${c.id}" data-c="Debut" data-k="text" value="${esc(c.Debut||"")}" aria-label="Début"> <span class="aide">à</span> <input type="time" data-t="SuiviCreneaux" data-id="${c.id}" data-c="Fin" data-k="text" value="${esc(c.Fin||"")}" aria-label="Fin">
    ${peutSupprimer()?`<button type="button" class="lien-sup noprint" data-sc-sup="${c.id}" title="Retirer ce créneau">✕</button>`:""}</div>`).join("")}
   <button type="button" class="btn petit noprint" data-sc-plus="${s.id}">+ ${L.length?"Un autre créneau":"Ajouter le jour et l'heure"}</button></div>`;
}
function ligneSuivi(s){
  const bil=s.Bilan_date?`<br><span class="aide">Bilan du ${fr(s.Bilan_date)}${liste(s.Troubles).length?" : "+escSigles(liste(s.Troubles).join(", ")):""}</span>`:"",fic=(liste(s.CR).length?" 📎":"")+(s.Lien?" 🔗":"");
  const pr=par("Professionnels",s.Professionnel);
  return `<p style="margin:0 0 8px"><b>${esc(nomSuivi(s)||"Suivi à préciser")}</b>${fic} · ${esc(s.Etat||"")}${s.Etat==="Préconisé"?` le ${fr(s.Date_preconisation)}`:s.Debut?` depuis ${s.Debut_precision?"":"le "}${frFloue(s.Debut,s.Debut_precision)}`:""}${s.Frequence?` · ${esc(s.Frequence)}`:""}${creneauxTexte(s)?` · ${esc(creneauxTexte(s))}`:""}${s.Fin&&(s.Etat==="Terminé"||s.Etat==="Arrêté")?` · ${s.Etat.toLowerCase()} le ${fr(s.Fin)}`:""}${pr?`<br>${contact(pr)}`:""}${s.Note?`<br><span class="aide">${esc(s.Note)}</span>`:""}${bil}</p>`;
}
/* Dernier entretien avec l'élève (conflit, confidence…) : date, type, suites. Les notes restent dans l'onglet Entretiens et ne s'impriment pas avec la fiche. */
function carteDernierEntretien(e){
  const L=(T.Entretiens||[]).filter(r=>r.Eleve===e.id).sort((a,b)=>(b.Date||0)-(a.Date||0)),r=L[0],an=anneeScolaire(),c=entretiensEleve(e.id,an);
  if(!r&&c.total)return `<div class="carte noprint"><h3>Entretiens avec l'élève</h3><p style="margin:0">Cité(e) dans ${c.cites.length} conflit${c.cites.length>1?"s":""} d'autres élèves cette année.</p>${blocCompteurs(c)}<p class="noprint" style="margin:6px 0 0"><a href="#" data-onglet="entretiens">Voir les entretiens</a></p></div>`;
  if(!r)return `<div class="carte noprint"><h3>Entretiens avec l'élève</h3><p class="aide">Aucun entretien avec l'élève noté. <a href="#" data-onglet="entretiens">En noter un</a></p></div>`;
  const noms=participantsDe(r),j=Math.max(0,Math.round((aujourdhui().getTime()/1000-r.Date)/86400)),suites=liste(r.Suites_cases);
  return `<div class="carte noprint"><h3>Entretiens avec l'élève</h3><p style="margin:0">Dernier : <button type="button" class="lien-cren" data-voir="entretiens|${r.id}" title="Ouvrir cet entretien">${fr(r.Date)}</button> <span class="aide">(${j===0?"aujourd'hui":j===1?"hier":"il y a "+j+" jours"})</span> · ${esc(r.Type||"Entretien")}${r.Role?` · ${esc(e.Prenom||"l'élève")} : <b>${esc(r.Role.toLowerCase())}</b>`:""}${r.Auteur?` · noté par ${esc(r.Auteur)}`:""}</p>
   ${noms.length?`<p style="margin:6px 0 0">Avec ${noms.map(p=>{const x=par("Eleves",p.eleve);return x?`<a href="#eleve/${x.id}" data-nav="eleve/${x.id}">${esc(nomEleve(x))}</a>${p.role?` (${esc(p.role.toLowerCase())})`:""}`:""}).filter(Boolean).join(", ")}</p>`:""}
   ${suites.length||r.Suites?`<p style="margin:6px 0 0"><b>Suites</b> ${suites.map(x=>`<span class="pastille">${esc(x)}</span>`).join(" ")}${r.Suites?`<br>${esc(r.Suites).replace(/\n/g,"<br>")}`:""}</p>`:""}
   <details class="sous" data-mem="cpt${e.id}" ${OUT.mem["cpt"+e.id]?"open":""}><summary>${c.total} entretien${c.total>1?"s":""} cette année${c.conflits?` dont ${c.conflits} de conflit`:""} : compteurs</summary>${blocCompteurs(c)}</details>
   <p class="noprint" style="margin:6px 0 0"><a href="#" data-onglet="entretiens">Voir les entretiens</a></p></div>`;
}
/* Récapitulatif d'un élève en capsules : commentaires importants, préconisations de la dernière réunion, suivis, troubles, MDPH et PAI, conflits.
   dansFiche : capsules cliquables vers l'onglet ; sinon (liste de classe) affichage seul. */
const statutTrouble=(s,t)=>liste(s.Troubles_plausibles).includes(t)?"plausible":"diagnostiqué";
function recapEleve(e,dansFiche){
  const t=aujourdhui(),an=anneeScolaire(),G=[],cap=(txt,cl,onglet,titre,sg)=>dansFiche&&onglet?`<button type="button" class="pastille cap ${cl||""}" data-onglet="${onglet}" title="${esc(titre||"")}">${sg?escSigles(txt):esc(txt)}</button>`:`<span class="pastille cap ${cl||""}" title="${esc(titre||"")}">${sg?escSigles(txt):esc(txt)}</span>`;
  const imp=deEleve("Notes",e.id).filter(n=>n.Important).sort((a,b)=>(b.Date||0)-(a.Date||0));
  const R=deEleve("Rencontres",e.id).filter(r=>liste(r.Preconisations).length).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
  if(R)G.push(["Préconisé",liste(R.Preconisations).map(p=>cap(p,"","rencontres",`${typeCourt(R)} du ${fr(R.Date)}`)),`${typeCourt(R)} du ${fr(R.Date)}`]);
  const Su=deEleve("Suivis",e.id).filter(s=>s.Type&&!/terminé|arrêté/i.test(s.Etat||""));
  if(Su.length)G.push(["Suivis",Su.map(s=>{const t=`${s.Type}${s.Etat&&s.Etat!=="En cours"?" ("+s.Etat.toLowerCase()+")":""}`;return dansFiche?`<button type="button" class="pastille cap ${s.Etat==="En cours"?"vert":""}" data-voir="suivis|${s.id}" title="${esc(nomSuivi(s))}">${esc(t)}</button>`:cap(t,s.Etat==="En cours"?"vert":"","",nomSuivi(s))})]);
  const Tr=new Map();for(const s of deEleve("Suivis",e.id))for(const x of liste(s.Troubles)){const st=statutTrouble(s,x);if(Tr.get(x)!=="diagnostiqué")Tr.set(x,st)}
  if(Tr.size)G.push(["Troubles",[...Tr].map(([x,st])=>cap(`${x} · ${st}`,st==="plausible"?"orange":"","suivis","",1))]);
  const M=deEleve("MDPH",e.id).filter(m=>mdphActif(m,t)),P=deEleve("PAI",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
  const mp=[...M.map(m=>cap(`MDPH ${texteDecisions(m)}${m.Quotite_AESH?" · AESH "+m.Quotite_AESH+" h":""}`.trim(),"","mdph","")),...(P?[cap(`PAI${liste(P.Motif).length?" "+liste(P.Motif).join(", ").toLowerCase():""}`,"","mdph","à renouveler le "+fr(renouvPai(P)))]:[])];
  if(mp.length)G.push(["MDPH et PAI",mp]);
  const c=entretiensEleve(e.id,an);if(c.conflits)G.push(["Conflits",[cap(`${c.conflits} conflit${c.conflits>1?"s":""} cette année${c.agresseur?` · ${c.agresseur} comme agresseur`:""}`,c.agresseur>=reglageNb("conflit_seuil",3)&&reglageNb("conflit_seuil",3)>0?"orange":"","entretiens")]]);
  const notes=imp.map(n=>`<div class="note-rapide important">⚠ ${dansFiche?`<button type="button" class="lien-cren" data-note-ouvrir="${n.id}" title="Modifier">${fr(n.Date)}</button>`:fr(n.Date)} ${esc(n.Texte||"")}</div>`).join("");
  const caps=G.map(([lab,L])=>`<div class="recap-ligne"><span class="recap-lab">${lab}</span>${L.join("")}</div>`).join("");
  const prot=dansFiche&&protectionEnCours(e.id)?`<div class="recap-ligne noprint"><span class="recap-lab">Vigilance</span>${PROPRIO===true?cap("🛡 IP / signalement en cours","orange","protection"):cap("🛡 Suivi en cours (voir la direction)","orange","")}</div>`:"";
  return notes+caps+prot||(dansFiche?`<p class="aide" style="margin:0">Rien de particulier pour l'instant.</p>`:"");
}
/* Commentaires rapides : une zone de saisie datée (aujourd'hui par défaut), en tête du Résumé. */
function blocNotesRapides(e){
  const tri=(a,b)=>(b.Date||0)-(a.Date||0)||b.id-a.id,N=deEleve("Notes",e.id),imp=N.filter(n=>n.Important).sort(tri),L=N.filter(n=>!n.Important).sort(tri),vus=L.slice(0,5),reste=L.slice(5);
  const ligne=n=>OUT.mem["n"+n.id]?`<div class="note-rapide">${champs("Notes",n,[{c:"Date",kind:"date",label:"Date"},{c:"Texte",kind:"area",rows:2,label:"Note"},{c:"Important",kind:"bool",label:"⚠ Important : toujours en premier"}])}${champAuteur("Notes",n)}<div class="actions"><button class="btn petit" data-note-fermer="${n.id}">Terminé</button>${SUP("Notes",n.id)}</div></div>`
    :`<div class="note-rapide${n.Important?" important":""}">${n.Important?"⚠ ":""}<button type="button" class="lien-cren" data-note-ouvrir="${n.id}" title="Modifier">${fr(n.Date)}</button>${n.Auteur?` <span class="aide">${esc(n.Auteur)}</span>`:""}<br>${esc(n.Texte||"").replace(/\n/g,"<br>")}</div>`;
  return `<div class="carte"><h3>Ajouter une note</h3>
   <div class="noprint saisie-note"><textarea id="note-txt" rows="2" placeholder="Écris une note rapide… (Ctrl+Entrée pour enregistrer)"></textarea>
    <div class="actions"><label class="ch" style="margin:0">Date ${champDate('id="note-date"',isoJour(aujourdhui()))}</label><label class="ch" style="margin:0"><input type="checkbox" id="note-imp"> ⚠ Important</label><button class="btn plein" data-note-ajout="${e.id}">Enregistrer</button></div></div>
   ${imp.filter(n=>OUT.mem["n"+n.id]).map(ligne).join("")}${vus.map(ligne).join("")}${reste.length?`<details class="sous"><summary>${reste.length} note${reste.length>1?"s":""} plus ancienne${reste.length>1?"s":""}</summary>${reste.map(ligne).join("")}</details>`:""}</div>`;
}
function ongletResume(e){
  const an=anneeScolaire(),p=parcoursAnnee(e.id,an),t=aujourdhui();
  const ba=blocAides(e.id,null);
  const B={};
  B.notes=blocNotesRapides(e);B.recap=`<div class="carte recap-carte"><h3>Récapitulatif</h3>${recapEleve(e,true)}</div>`;B.aides=ba?`<div class="carte"><h3>Où en sont les aides et dispositifs</h3>${ba.replace('<span class="lab">Où en sont les aides et dispositifs</span>',"")}</div>`:"";
  let h=`<div class="carte"><h3>Dernière réunion ou RDV parents</h3>`;
  const r=deEleve("Rencontres",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
  if(r){
    h+=`<p><button type="button" class="lien-cren" data-voir="rencontres|${r.id}" title="Ouvrir cette réunion">${fr(r.Date)} · ${esc(r.Type||"Rencontre")}</button>${r.Auteur?` · noté par ${esc(r.Auteur)}`:""}${(()=>{const pr=[...liste(r.Presents_cases),r.Presents].filter(Boolean).join(", ");return pr})()?`<br><span class="aide">Présents : ${esc([...liste(r.Presents_cases),r.Presents].filter(Boolean).join(", "))}</span>`:""}</p>`
     +(r.Important?`<div class="important"><b>À retenir</b>${rendreRiche(r.Important)}</div>`:"")
     +(r.Resume?`<div class="bloc-riche"><b>Résumé du bilan</b>${rendreRiche(r.Resume)}</div>`:"")
     +(r.Decisions||liste(r.Preconisations).length?`<div class="bloc-riche"><b>Aides, dispositifs et préconisations</b><br>${liste(r.Preconisations).map(x=>`<span class="pastille">${esc(x)}</span>`).join(" ")}${rendreRiche(r.Decisions)}</div>`:"")
     +(!r.Important&&!r.Decisions&&!liste(r.Preconisations).length&&!r.Resume?`<p class="aide">Rien de rempli pour cette réunion.</p>`:"")
     +`<p class="noprint"><a href="#" data-onglet="${estEss(r)?"mdph":"rencontres"}">Voir ${estEss(r)?"les ESS":"tous les RDV parents et réunions"}</a></p>`;
  }else h+=`<p class="aide">Aucune réunion ou RDV parents noté. <a href="#" data-onglet="rencontres">En noter un</a></p>`;
  h+=`</div>`;B.reunion=h;
  B.entretien=carteDernierEntretien(e);
  const pre=preconisations(e.id);h="";
  if(pre.length)h+=`<div class="carte"><h3>Préconisations en cours</h3><ul style="margin:0;padding-left:20px">${pre.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`;
  B.preco=h;h="";
  const su=deEleve("Suivis",e.id),vivants=su.filter(s=>s.Etat!=="Terminé"&&s.Etat!=="Arrêté"),finis=su.filter(s=>s.Etat==="Terminé"||s.Etat==="Arrêté");
  h+=`<div class="carte"><h3>Suivi extérieur</h3>${vivants.map(ligneSuivi).join("")||`<p class="aide">Aucun suivi extérieur en cours.</p>`}${finis.length?`<details class="sous"><summary>Suivis extérieurs terminés ou arrêtés (${finis.length})</summary>${finis.map(ligneSuivi).join("")}</details>`:""}</div>`;
  B.suivi=h;h="";
  const ms=deEleve("MDPH",e.id).sort((a,b)=>(b.Date_notification||b.Debut||0)-(a.Date_notification||a.Debut||0)),pai=deEleve("PAI",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
  if(ms.length||pai){h+=`<div class="carte"><h3>MDPH et PAI</h3>`+ms.map(m=>`<p style="margin:0 0 8px">${badgeMdph(m,t)} ${esc(texteDecisions(m))}${m.Quotite_AESH?` · AESH <b>${esc(m.Quotite_AESH)} h/semaine</b>`:""}${m.AESH&&par("AESH",m.AESH)?` (${esc(nomAesh(par("AESH",m.AESH)))})`:m.Nom_AESH?` (${esc(m.Nom_AESH)})`:""}</p>`).join("")+(pai?`<p style="margin:0"><b>PAI${liste(pai.Motif).length?" "+esc(liste(pai.Motif).join(", ").toLowerCase()):""}</b> du ${fr(pai.Date)}, à renouveler le <b>${fr(renouvPai(pai))}</b>${pai.Renouvellement?"":" (rentrée suivante)"}</p>`:"")+`</div>`}
  B.mdph=h;B.rappels=sectionRappelsEleve(e);
  const ce=entretiensEleve(e.id,an);
  h=`<div class="carte"><h3>Cette année · ${an}</h3>`;
  if(p){
    const flags=GROUPES.flatMap(g=>g.f).filter(f=>f.kind==="bool"&&p[f.c]).map(f=>`<span class="pastille">${esc(f.label)}</span>`).join(" ");
    h+=`<p>${p.Travail?`Travail <b>${esc(p.Travail)}</b>/4`:""}${p.Travail&&p.Comportement?" · ":""}${p.Comportement?`comportement <b>${esc(p.Comportement)}</b>/4`:""}</p>${flags?`<p class="pastilles" style="margin-left:0;flex-wrap:wrap">${flags}</p>`:""}
     ${liste(p.Amenagements).length?`<p><b>Aménagements :</b> ${liste(p.Amenagements).map(esc).join(", ")}</p>`:""}${p.Points_appui?`<p><b>Points d'appui :</b> ${esc(p.Points_appui)}</p>`:""}`;
  }else h+=`<p class="aide">Rien de noté pour cette année. <a href="#" data-onglet="parcours">Voir l'onglet Années</a></p>`;
  B.annee=h+`</div>`;
  return `<div class="resume">`+ordreResume().filter(k=>!(PREF.masquesResume||[]).includes(k)).map(k=>cadreResume(k,B[k])).join("")+`</div>`;
}
function badgeMdph(m,t){const f=versDate(m.Fin);if(f&&f<t)return `<span class="pastille rouge">échue</span>`;if(f&&f<=plusMois(t,reglageNb("alerte_mdph_mois",6)))return `<span class="pastille orange">bientôt échue</span>`;return `<span class="pastille ok">en cours</span>`}
/* Le bilan ortho réalisé se note une seule fois : « Bilan effectué » dans le suivi extérieur. */
function bilanOrtho(id){return deEleve("Suivis",id).filter(s=>/orthophon/i.test(s.Type||"")&&s.Bilan_date).sort((a,b)=>b.Bilan_date-a.Bilan_date)[0]}
function infoBilanOrtho(p){const b=bilanOrtho(p.Eleve);
  return `<p class="aide" style="margin:8px 0 0">${b?`✓ <b>Bilan ortho réalisé le ${fr(b.Bilan_date)}</b>${liste(b.Troubles).length?" : "+escSigles(liste(b.Troubles).join(", ")):""}`:p.Bilan_ortho_realise?"✓ <b>Bilan ortho réalisé</b>":"Bilan ortho réalisé : à noter"} <a href="#" data-onglet="suivis">dans Suivi extérieur</a>.</p>`}
function blocParcours(p,prefixe,replie){
  return GROUPES.map((g,i)=>{
    const corps=`${g.aide?`<p class="aide">${esc(g.aide)}</p>`:""}${g.chips?`<div class="chips">${g.f.map(f=>champ("Parcours",p,f)).join("")}</div>`:champs("Parcours",p,g.f)}`;
    const info=g.t==="Propositions"?infoBilanOrtho(p):"";
    if(info)return replie?`<details class="sous" data-mem="${prefixe}${i}" ${OUT.mem[prefixe+i]?"open":""}><summary>${esc(g.t)}</summary>${corps}${info}</details>`:`<div class="carte"><h3>${esc(g.t)}</h3>${corps}${info}</div>`;
    if(replie)return `<details class="sous" data-mem="${prefixe}${i}" ${OUT.mem[prefixe+i]?"open":""}><summary>${esc(g.t)}</summary>${corps}</details>`;
    // rubriques rarement utiles : repliées tant qu'elles sont vides
    const vide=g.rare&&g.f.every(f=>{const v=p[f.c];return v==null||v===""||v===false||v===0});
    return vide?`<details class="carte" data-mem="${prefixe}${i}" ${OUT.mem[prefixe+i]?"open":""}><summary>${esc(g.t)} <span class="aide">rien de noté</span></summary>${corps}</details>`:`<div class="carte"><h3>${esc(g.t)}</h3>${corps}</div>`}).join("");
}
function ongletParcours(e){
  const rows=deEleve("Parcours",e.id),courante=anneeScolaire(),annees=[...new Set([...rows.map(r=>r.Annee),courante])].sort().reverse();
  if(!S.annee||!annees.includes(S.annee))S.annee=courante;
  const p=rows.find(r=>r.Annee===S.annee);
  let h=`<div class="carte noprint"><label class="ch"><span class="lab">Année scolaire</span><select id="annee">${annees.map(a=>`<option ${a===S.annee?"selected":""}>${a}</option>`).join("")}</select></label></div>`;
  if(!p)return h+`<div class="carte"><p class="aide">Pas de parcours pour ${S.annee}.</p><button class="btn plein" data-act="creer-parcours">Créer le parcours ${S.annee}</button></div>`;
  return h+blocParcours(p,"pg",false)+`<div class="carte noprint">${SUP("Parcours",p.id,"Supprimer ce parcours "+S.annee)}</div>`;
}
const typesSuiviBase=()=>{const l=itemsListe("types_suivi");return l.length?l:LISTES.types_suivi_base};
function typesSuivi(cur){const vus=new Set(),o=[];for(const t of [...typesSuiviBase(),...T.Professionnels.map(p=>p.Type).filter(Boolean),cur]){if(!t)continue;const k=norm(t);if(!vus.has(k)){vus.add(k);o.push(t)}}return o.sort((a,b)=>a.localeCompare(b,"fr"))}
/* Réunions où ce suivi a été préconisé ou où le professionnel était présent (« Vu en ESS le … »), cliquables. */
const racineSuivi=t=>norm(t||"").slice(0,8);
function reunionsDuSuivi(s){
  const rac=racineSuivi(s.Type);if(!rac||rac.length<5)return "";
  const L=deEleve("Rencontres",s.Eleve).map(r=>{const pres=liste(r.Presents_cases).some(x=>racineSuivi(x)===rac),pre=liste(r.Preconisations).some(x=>racineSuivi(x)===rac);return pres||pre?{r,quoi:pres?"Vu":"Préconisé"}:null}).filter(Boolean).sort((a,b)=>(b.r.Date||0)-(a.r.Date||0));
  return L.length?`<p class="aide" style="margin:8px 0 0">${L.map(({r,quoi})=>`<button type="button" class="lien-cren" data-voir="rencontres|${r.id}">${quoi} en ${esc(typeCourt(r))} le ${fr(r.Date)}</button>`).join(" · ")}</p>`:"";
}
/* Nom du professionnel du suivi : champ à suggestions (annuaire de ce type) ; un ancien nom écrit à la main apparaît, prêt à être ajouté. */
function choixNomPro(s){
  if(!s.Type)return "";
  const h=champ("Suivis",s,{c:"Professionnel",kind:"combo",refTable:"Professionnels",type:s.Type,label:"Nom"});
  return !s.Professionnel&&s.Nom_libre?h.replace('value=""',`value="${esc(s.Nom_libre)}"`):h;
}
/* Fiche du spécialiste (annuaire), ouverte depuis le nom dans un suivi : coordonnées cliquables, « Modifier » pour les compléter. */
function ficheSpecialiste(pr){
  if(!pr)return "";const k="pro"+pr.id,F=[{c:"Type",kind:"text",label:"Spécialité"},{c:"Nom",kind:"text",label:"Nom"},{c:"Structure",kind:"text",label:"Structure, cabinet"},{c:"Telephone",kind:"text",type:"tel",label:"Téléphone"},{c:"Mail",kind:"text",type:"email",label:"Mail"},{c:"Adresse",kind:"area",rows:2,label:"Adresse"},{c:"Lien",kind:"text",type:"url",label:"Site, prise de rendez-vous"}];
  const nbEl=new Set((T.Suivis||[]).filter(s=>s.Professionnel===pr.id).map(s=>s.Eleve)).size;
  if(enEdition(k))return `<div class="fiche-pro">${champs("Professionnels",pr,F)}<div class="actions noprint">${btnEdition(k)}</div></div>`;
  const tel=pr.Telephone?`<a class="btn petit" href="tel:${esc(pr.Telephone.replace(/\s/g,""))}">📞 ${esc(pr.Telephone)}</a>`:"",mail=pr.Mail?`<a class="btn petit" href="mailto:${esc(pr.Mail)}">✉ ${esc(pr.Mail)}</a>`:"";
  const adr=pr.Adresse?`<a class="btn petit" href="https://www.openstreetmap.org/search?query=${encodeURIComponent(pr.Adresse)}" target="_blank" rel="noopener">📍 ${esc(pr.Adresse)}</a>`:"",web=/^https?:\/\//i.test(pr.Lien||"")?`<a class="btn petit" href="${esc(pr.Lien)}" target="_blank" rel="noopener">🔗 Site</a>`:"";
  return `<div class="fiche-pro"><b>${esc(pr.Nom||"")}</b> <span class="aide">${esc(pr.Type||"")}${pr.Structure?" · "+esc(pr.Structure):""} · suit ${nbEl} élève${nbEl>1?"s":""}</span>
   <div class="actions" style="margin-top:6px">${tel}${mail}${adr}${web}${!tel&&!mail&&!adr?`<span class="aide">Aucune coordonnée : touche « Modifier ».</span>`:""}</div><div class="actions noprint">${btnEdition(k)}</div></div>`;
}
function carteSuivi(s){
  const pr=par("Professionnels",s.Professionnel),etat=s.Etat||"",L=s.Type?T.Professionnels.filter(p=>norm(p.Type)===norm(s.Type)):[];
  const defs=[{c:"Type",kind:"choice",label:"Type de suivi",choices:typesSuivi(s.Type)}];
  defs.push({c:"Etat",kind:"choice",label:"État",choices:LISTES.etat_suivi.includes(etat)||!etat?LISTES.etat_suivi:[...LISTES.etat_suivi,etat]},...(etat==="Préconisé"?[{c:"Date_preconisation",kind:"date",label:"Préconisé le"}]:[]));
  if(["En cours","Terminé","Arrêté"].includes(etat))defs.push({c:"Debut",kind:"datefloue",label:"Début"});
  if(etat==="Terminé"||etat==="Arrêté")defs.push({c:"Fin",kind:"date",label:etat==="Arrêté"?"Arrêté le":"Terminé le"});
  defs.push({c:"Frequence",kind:"freq",label:"Fréquence"},{c:"Note",kind:"area",label:"Note",rows:2});
  const k="s"+s.id,ed=enEdition(k)||!s.Type;
  const nom=pr?`<button type="button" class="lien-cren" data-pro-fiche="${s.id}|${pr.id}" title="Voir sa fiche">${esc(pr.Nom)}</button>`:esc(s.Nom_libre||"");
  const tete=`<div class="entete-eleve" data-ancre="s${s.id}"><span><b>${esc(s.Type||"Suivi à préciser")}</b>${nom?` · ${nom}`:""}</span>${ed&&!s.Type?"":btnEdition(k)}</div>${pr?contact(pr):""}${S.proFiche===s.id+"|"+(pr&&pr.id)?ficheSpecialiste(pr):""}`;
  if(ed)return `<div class="carte">${tete}${champs("Suivis",s,defs.slice(0,1))}${choixNomPro(s)}${champs("Suivis",s,defs.slice(1))}${etat==="En cours"||creneauxSuivi(s).length?blocCreneauxSuivi(s):""}${reunionsDuSuivi(s)}${blocBilan(s)}${blocFichiers(s)}<div class="actions noprint" style="margin-top:6px">${boutonRappel("suivi",s)}</div><div class="noprint">${SUP("Suivis",s.id)}</div></div>`;
  const coches=liste(s.Troubles),pj=puces("Suivis",s,"CR"),ok=/^https?:\/\//i.test(String(s.Lien||"").trim());
  return `<div class="carte">${tete}${lecture(s,defs.slice(1))}${creneauxTexte(s)?`<dl class="lecture"><div><dt>Jour et heure</dt><dd>${esc(creneauxTexte(s)).replace(/, /g,"<br>")}</dd></div></dl>`:""}
   ${s.Bilan_date?`<dl class="lecture"><div><dt>Bilan</dt><dd>${fr(s.Bilan_date)}${s.Bilan_par?` <span class="aide">· saisi par ${esc(s.Bilan_par)}</span>`:""}${coches.length?"<br>"+coches.map(t=>`<span class="pastille ${statutTrouble(s,t)==="plausible"?"orange":""}">${escSigles(t)} · ${statutTrouble(s,t)}</span>`).join(" "):""}</dd></div></dl>`:`<div class="noprint" style="margin-top:6px"><button type="button" class="btn petit plein" data-bilan="${s.id}">✓ Bilan effectué</button></div>`}
   ${pj||ok?`<div class="pj" style="margin-top:6px">${pj}${ok?`<a class="btn petit" href="${esc(s.Lien.trim())}" target="_blank" rel="noopener">🔗 Ouvrir le lien</a>`:""}</div>`:""}
   ${reunionsDuSuivi(s)}<div class="actions noprint" style="margin-top:6px">${boutonRappel("suivi",s)}</div></div>`;
}
/* Bilan : un bouton, puis la date et les troubles à cocher (liste commune, réglable, complétable sur place). */
/* Chaque trouble coché : diagnostiqué ou plausible. */
function lignesStatut(s,coches){
  return coches.length?`<div class="ch large"><span class="lab">Troubles identifiés</span>${coches.map(t=>`<div class="trouble-ligne"><span class="pastille ${statutTrouble(s,t)==="plausible"?"orange":""}">${escSigles(t)}</span><span class="seg">${["diagnostiqué","plausible"].map(st=>`<button type="button" data-trouble-statut="${s.id}|${st}|${esc(t)}" aria-pressed="${statutTrouble(s,t)===st}">${st==="diagnostiqué"?"Diagnostiqué":"Plausible"}</button>`).join("")}</span></div>`).join("")}</div>`:"";
}
function blocBilan(s){
  if(!s.Bilan_date)return `<div class="noprint" style="margin-top:8px"><button type="button" class="btn petit plein" data-bilan="${s.id}">✓ Bilan effectué</button></div>`;
  const L=troublesListe(),autres=liste(s.Troubles).filter(t=>!L.includes(t));
  return `<div class="sous-bloc" style="margin-top:10px;padding-top:8px;border-top:1px solid #e3e3e3"><h4 style="margin:0 0 6px">Bilan</h4>
   ${champ("Suivis",s,{c:"Bilan_date",kind:"date",label:"Bilan effectué le"})}${champAuteur("Suivis",s,"Bilan saisi par","Bilan_par")}
   ${(()=>{const coches=liste(s.Troubles);if(!coches.length&&OUT.mem["tr"+s.id]!==false)OUT.mem["tr"+s.id]=true;const ouvert=!coches.length||OUT.mem["tr"+s.id];
     if(!ouvert)return `<div class="ch large">${lignesStatut(s,coches)}<div class="chips"> <button type="button" class="btn petit noprint" data-tr-ouvrir="${s.id}">Modifier les troubles</button></div></div>`;
     return lignesStatut(s,coches)+champ("Suivis",s,{c:"Troubles",kind:"chips",label:coches.length?"Cocher ou décocher un trouble":"Troubles identifiés",autresCle:"troubles",memKey:"trA"+s.id,get choices(){return [...L,...autres]}})+`<div class="noprint" style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><input data-trouble-txt="${s.id}" placeholder="Autre trouble…" style="flex:1;min-width:180px"><button type="button" class="btn petit" data-trouble-add="${s.id}" title="Ajoute ce trouble à la liste de l'école et le coche ici">+ Ajouter à la liste</button>${coches.length?`<button type="button" class="btn petit plein" data-tr-fermer="${s.id}">Terminé</button>`:""}</div>`})()}</div>`;
}
function blocFichiers(s){
  const ok=/^https?:\/\//i.test(String(s.Lien||"").trim()),lien=ok||s.Lien||OUT.mem["ln"+s.id];
  return `<div class="ch large" style="margin-top:8px"><span class="lab">Fichiers (compte rendu, bilan)</span><div class="pj">${puces("Suivis",s,"CR")}${ok?`<a class="btn petit" href="${esc(s.Lien.trim())}" target="_blank" rel="noopener">🔗 Ouvrir le lien</a>`:""}</div>
   ${zoneDepot("Suivis",s,"CR")}
   ${lien?champ("Suivis",s,{c:"Lien",kind:"text",type:"url",label:"Lien vers le fichier (Nuage, ENT…)"}):`<button type="button" class="lien-aide noprint" data-ln-ouvrir="${s.id}">+ Mettre plutôt un lien (Nuage, ENT…)</button>`}
   ${S.aidePJ==="s"+s.id?aidePJ({...s,Date:s.Bilan_date||s.Date_preconisation},"Suivis","Compte rendu (fichier)"):""}</div>`;
}
function ongletSuivis(e){
  const L=deEleve("Suivis",e.id).sort((a,b)=>(b.Date_preconisation||0)-(a.Date_preconisation||0));
  let h=`<div class="carte noprint"><button class="btn plein" data-nv-toggle="suivis">+ Ajouter un suivi extérieur</button> <button class="btn" data-act="nouveau-pro">+ Nouveau professionnel dans l'annuaire</button>${S.nouveauPro?formPro():""}${tuilesNouveau("suivis")}</div>`;
  if(!L.length)h+=`<div class="carte"><p class="aide">Aucun suivi extérieur noté.</p></div>`;
  return h+L.map(carteSuivi).join("");
}
function formPro(){return `<form class="grille" data-form="pro" style="margin-top:10px"><label class="ch"><span class="lab">Type (orthophoniste, CMP…)</span><input name="Type" list="types" required></label><label class="ch"><span class="lab">Nom</span><input name="Nom" required></label><label class="ch"><span class="lab">Téléphone</span><input name="Telephone" type="tel"></label><label class="ch"><span class="lab">Mail</span><input name="Mail" type="email"></label><div class="ch large"><button class="btn plein" type="submit">Ajouter à l'annuaire</button></div></form><datalist id="types">${[...new Set([...typesSuiviBase(),...T.Professionnels.map(r=>r.Type).filter(Boolean)])].map(c=>`<option value="${esc(c)}">`).join("")}</datalist>`}
/* Une réunion (RDV parents, équipe éducative, ESS…) : présents à cocher, résumé ; les autres champs se rajoutent dans Réglages. */
/* Présents : cases selon le type de réunion ; derrière un rôle (orthophoniste, AESH, ATSEM…), on choisit la personne. */
function blocPresents(r,autre){
  const cur=liste(r.Presents_cases),base=presentsListe(r),de=p=>cur.filter(x=>x===p||x.startsWith(p+SEP_PRES)),hors=cur.filter(x=>!base.some(p=>x===p||x.startsWith(p+SEP_PRES)));
  const ch=S.presChoix&&S.presChoix.startsWith(r.id+"|")?S.presChoix.slice(String(r.id).length+1):null,pers=ch?personnesPour(ch,r):[];
  const {vis,aut}=repartir(base,presentsAutres(r),cur),ouvert=!!autre;
  const chipP=p=>{const L=de(p);if(!L.length)return `<button type="button" class="chip" data-presence="${r.id}|${esc(p)}" aria-pressed="false">${esc(p)}</button>`;
      return L.map(x=>`<button type="button" class="chip" data-presence-off="${r.id}|${esc(x)}" aria-pressed="true">${esc(x)}</button>`).join("")+(roleAChoisir(p)?`<button type="button" class="chip plus-pres" data-presence="${r.id}|${esc(p)}" aria-pressed="false" title="Ajouter une autre personne">+ ${esc(p)}</button>`:"")};
  return `<div class="ch large" style="margin-top:8px"><span class="lab">Présents</span><div class="chips">${vis.map(chipP).join("")}${hors.map(x=>`<button type="button" class="chip" data-presence-off="${r.id}|${esc(x)}" aria-pressed="true">${esc(x)}</button>`).join("")}<button type="button" class="chip" data-presence-autre="${r.id}" aria-pressed="${ouvert}" title="Autres professionnels, ou écrire un nom">Autre${aut.length?` (${aut.length})`:""} ${ouvert?"▴":"▾"}</button>${ouvert?aut.map(chipP).join(""):""}</div>
   ${ch?`<div class="choix-cren noprint" style="margin-top:6px"><b>${esc(ch)}</b> : qui ?<div class="chips" style="margin-top:6px">${pers.filter(n=>!cur.includes(ch+SEP_PRES+n)).map(n=>`<button type="button" class="chip" data-pres-qui="${esc(n)}">${esc(n)}</button>`).join("")}<button type="button" class="chip" data-pres-qui="">Sans préciser</button><button type="button" class="lien-aide" data-pres-qui-annuler="1">Annuler</button></div>
      <div class="ajout-liste" style="margin-top:8px"><input data-pres-nouveau placeholder="Pas dans la liste ? Écris son nom" aria-label="Nom de la nouvelle personne"><button type="button" class="btn petit plein" data-pres-nouveau-ok="1">+ Ajouter</button></div><p class="aide" style="margin:4px 0 0">${/^(enseignant|atsem)$/.test(norm(ch))?"Le nom est ajouté à cette réunion.":"La personne est aussi ajoutée à l'annuaire des professionnels si elle n'y est pas."}</p>${norm(ch)==="atsem"&&!pers.length?`<p class="aide" style="margin:6px 0 0">Ajoute les ATSEM de l'école dans Réglages › Listes proposées.</p>`:""}</div>`:""}
   ${ouvert?`<div class="choix-cren noprint" style="margin-top:6px"><b>Ajouter une personne présente</b><div class="ajout-liste" style="margin-top:6px;flex-wrap:wrap"><input data-aut-fonction="${r.id}" list="fonctions-pres" placeholder="Fonction (psychologue, SESSAD…)" aria-label="Fonction"><input data-aut-nom="${r.id}" list="noms-pres" placeholder="Nom (facultatif)" aria-label="Nom"><button type="button" class="btn petit plein" data-aut-ajouter="${r.id}">+ Ajouter</button></div>
     <p class="aide" style="margin:4px 0 0">Avec un nom, la personne est ajoutée à l'annuaire si elle n'y est pas. Tu peux en ajouter plusieurs.</p>
     <datalist id="fonctions-pres">${fonctionsConnues().map(x=>`<option value="${esc(x)}">`).join("")}</datalist><datalist id="noms-pres">${(T.Professionnels||[]).filter(p=>p.Nom).map(p=>`<option value="${esc(p.Nom)}" label="${esc(p.Type||"")}">`).join("")}</datalist></div>`:""}${ouvert&&r.Presents?champ("Rencontres",r,{c:"Presents",kind:"text",label:"Anciennes saisies libres (autres présents)"}):""}</div>`;
}
function champsRencontre(r){
  const vis=reunionChamps(),autre=!!(r.Presents||OUT.mem["pa"+r.id]);
  const opt=CHAMPS_REUNION.filter(([c])=>vis.includes(c)||String(r[c]||"").trim()).map(([c,l])=>({c,kind:"riche",label:l,rows:c==="Dit"?5:3}));
  return champs("Rencontres",r,[{c:"Date",kind:"date",label:"Date"},{c:"Type",kind:"choice",label:"Type",choices:LISTES.type_rencontre.filter(t=>t!=="Autre"||r.Type==="Autre")}])+champAuteur("Rencontres",r)
   +repliRencontre("pr"+r.id,"Présents",(()=>{const p=[...liste(r.Presents_cases),r.Presents].filter(Boolean);return p.length?p.length+" : "+p.slice(0,4).join(", ")+(p.length>4?"…":""):"personne"})(),blocPresents(r,autre))
   +champs("Rencontres",r,[...opt,{c:"Resume",kind:"riche",label:"Résumé",rows:5}])
   +blocPreconisations(r);
}
/* Dans une réunion en modification, Présents et Aides sont repliés : une ligne de résumé, le détail au toucher (état gardé pendant la séance). */
function repliRencontre(k,titre,resume,corps){
  return `<details class="sous repli-reunion" data-mem="${k}" ${OUT.mem[k]?"open":""}><summary><b>${titre}</b> <span class="aide">${esc(resume)}</span></summary>${corps}</details>`;
}
/* Aides, dispositifs et préconisations : trois groupes séparés, chacun avec ses propres propositions (Réglages › Listes).
   Chaque case cochée propose un rappel (1 mois, période prochaine, autre date ou aucun). */
function blocPreconisations(r){
  const L=preconisationsListe(),coches=liste(r.Preconisations),autres=coches.filter(x=>!L.includes(x)),choix=S.preco&&S.preco.startsWith(r.id+"|")?S.preco.slice(String(r.id).length+1):null;
  const pp=Math.min(5,periodeDe(aujourdhuiSec())+1),tous=[...L,...autres],A=autresListe("preconisations_reunion");
  const cp=p=>`<button type="button" class="chip" data-preco="${r.id}|${esc(p)}" aria-pressed="${coches.includes(p)}">${esc(p)}</button>`;
  const groupes=CAT_PRECO.map(([cat,titre])=>{const items=tous.filter(x=>catPreco(x)===cat);if(!items.length)return "";
    const {vis,aut}=repartir(items,A,coches),mk="pc"+cat+r.id;
    return `<div class="groupe-preco"><span class="lab">${titre}</span><div class="chips">${vis.map(cp).join("")}${aut.length?boutonAutres(mk,aut.length)+(OUT.mem[mk]?aut.map(cp).join(""):""):""}</div></div>`}).join("");
  const corps=`<span class="aide" style="display:block;margin-bottom:4px">Coche ce qui est proposé : les aides suivies « étape par étape » (Réglages › Listes) ont ensuite une alerte tant qu'elles ne sont pas en place.</span>${groupes}
   ${choix?`<div class="choix-cren noprint" style="margin-top:6px"><b>${esc(choix)}</b> : rappel à faire<div class="chips" style="margin-top:6px">
     <button type="button" class="chip" data-preco-ech="mois">Dans 1 mois</button><button type="button" class="chip" data-preco-ech="periode">Période prochaine (P${pp})</button>
     <span class="ch" style="margin:0">${champDate('id="preco-date" aria-label="Autre date"',"")} <button type="button" class="chip" data-preco-ech="date">Autre date</button></span>
     <button type="button" class="chip" data-preco-ech="aucun">Pas de rappel</button><button type="button" class="lien-aide" data-preco-ech="annuler">Annuler</button></div>
     ${/orthophon|ergo|psychomot|\bcmp\b/i.test(choix)?`<p class="aide" style="margin:6px 0 0">Le suivi extérieur « préconisé » sera aussi créé.</p>`:""}</div>`:""}
   ${blocAides(r.Eleve,r)}
   ${champ("Rencontres",r,{c:"Decisions",kind:"riche",rows:3,label:"Précisions"})}`;
  if(choix)OUT.mem["pc"+r.id]=true; // un rappel à choisir : le bloc reste ouvert
  return repliRencontre("pc"+r.id,"Aides, dispositifs et préconisations",coches.length?coches.join(", "):"rien de coché",corps);
}
function lectureRencontre(r){
  const pres=[...liste(r.Presents_cases),r.Presents].filter(Boolean),pre=liste(r.Preconisations),pj=puces("Rencontres",r,"CR");
  const txt=(l,v)=>v?`<div><dt>${l}</dt><dd>${rendreRiche(v)}</dd></div>`:"";
  return `<div class="actions noprint" style="justify-content:flex-end">${btnEdition("r"+r.id)}</div><dl class="lecture">
   ${pres.length?`<div><dt>Présents</dt><dd>${pres.map(x=>`<span class="pastille">${esc(x)}</span>`).join(" ")}</dd></div>`:""}
   ${txt("À retenir",r.Important)}${txt("Ce qui a été dit",r.Dit)}${txt("Résumé",r.Resume)}
   ${pre.length||r.Decisions?`<div><dt>Aides, dispositifs et préconisations</dt><dd>${CAT_PRECO.map(([c,t])=>{const L=pre.filter(x=>catPreco(x)===c);return L.length?`<div style="margin:0 0 4px"><span class="aide">${t} :</span> ${L.map(x=>`<span class="pastille">${esc(x)}</span>`).join(" ")}</div>`:""}).join("")}${r.Decisions?rendreRiche(r.Decisions):""}</dd></div>`:""}</dl>
   ${pj?`<div class="pj">${pj}</div>`:""}${rappelsLies("Rencontres",r)}`;
}
function carteRencontre(r,e){
  const ouvert=!!OUT.mem["r"+r.id];
  return `<details class="carte" data-mem="r${r.id}" ${ouvert?"open":""}><summary>${fr(r.Date)} · ${esc(r.Type||"Rencontre")} <span class="aide">${esc(r.Auteur||"")}</span></summary>${enEdition("r"+r.id)?`<div class="actions noprint" style="justify-content:flex-end">${btnEdition("r"+r.id)}</div>${champsRencontre(r)}
   <div class="ch large" style="margin-top:8px"><span class="lab">Compte rendu joint</span><div class="pj">${puces("Rencontres",r,"CR")||`<span class="aide">Aucun</span>`}</div>
   ${zoneDepot("Rencontres",r,"CR")}${S.aidePJ===r.id?aidePJ(r):""}</div>${rappelsLies("Rencontres",r)}<div class="noprint" style="margin-top:8px">${SUP("Rencontres",r.id)}</div>`:lectureRencontre(r)}</details>`;
}
const estEss=r=>norm(r.Type||"")==="ess";
function ongletRencontres(e){
  const L=deEleve("Rencontres",e.id).filter(r=>!estEss(r)).sort((a,b)=>(b.Date||0)-(a.Date||0)),nEss=deEleve("Rencontres",e.id).filter(estEss).length;
  let h=`<div class="carte noprint"><div class="actions"><button class="btn plein" data-nouveau="rencontres" data-val="Entretien avec les parents">+ Entretien avec les parents</button><button class="btn plein" data-nouveau="rencontres" data-val="Équipe éducative">+ Équipe éducative</button></div><p class="aide">Entretien avec les parents ou équipe éducative : présents, résumé, compte rendu joint, à faire. Touche une rencontre pour l'ouvrir. Les ESS sont dans l'onglet <a href="#eleve/${e.id}/mdph" data-nav="eleve/${e.id}/mdph">MDPH</a>${nEss?` (${nEss})`:""}.</p></div>`;
  if(!L.length)h+=`<div class="carte"><p class="aide">Aucun RDV parents ou réunion noté.</p></div>`;
  return h+L.map(r=>carteRencontre(r,e)).join("");
}
/* Pièces jointes : puces qui ouvrent le fichier (✕ pour le directeur) et zone de dépôt (glisser, choisir ou photographier). */
function puces(t,r,c){return liste(r[c]).map(id=>`<span class="puce-pj"><a class="btn petit" href="#" data-pj="${id}">📎 ${esc(ATT[id]||"fichier "+id)}</a>${peutSupprimer()?`<button type="button" class="lien-sup noprint" data-pj-retirer="${t}:${r.id}:${c}:${id}" title="Retirer ce fichier">✕</button>`:""}</span>`).join("")}
function zoneDepot(t,r,c,photo){
  const k=`${t}:${r.id}:${c}`,enCours=S.envoiPJ===k;
  return `<label class="depot noprint ${enCours?"envoi":""}" data-depot="${k}"><input type="file" data-fichier="${k}" accept="application/pdf,image/*" multiple hidden>
   <span>${enCours?"⏳ Envoi en cours…":`📥 <b>Glisse un fichier ici</b> ou touche pour le choisir${photo?" (ou prendre une photo)":""}`}</span><span class="aide">PDF ou image, ${TAILLE_MAX_PJ} Mo au plus</span></label>
   <button type="button" class="lien-aide noprint" ${t==="Suivis"?`data-pj-suivi="${r.id}"`:`data-act="aide-pj" data-id="${r.id}"`} ${t==="DocsMDPH"?"hidden":""}>Ça ne marche pas ? Joindre par Grist</button>`;
}
function aidePJ(r,table="Rencontres",col="Compte rendu joint"){return `<div class="aidepj noprint"><p><b>Pour joindre un fichier (3 gestes) :</b></p><ol><li>Dans le menu de gauche de Grist, ouvre <b>Données source</b>, puis la table <b>${table}</b>.</li><li>Trouve la ligne du <b>${fr(r.Date)}</b> (${esc(nomEleve(par("Eleves",r.Eleve)))}) et dépose ton fichier dans la colonne <b>${col}</b>.</li><li>Reviens ici et touche <b>Actualiser</b>.</li></ol><button class="btn petit plein" data-act="actualiser">Actualiser</button></div>`}
const F_ENT=[{c:"Date",kind:"date",label:"Date"},{c:"Type",kind:"choice",label:"Type",choices:LISTES.types_entretien}];
const NOMS_P=["P1","P2","P3","P4","P5"];
function blocCompteurs(c){
  const types=Object.entries(c.parType).map(([t,n])=>`<span class="pastille">${esc(t)} <b>${n}</b></span>`).join(" ");
  return `<p><b>${c.total}</b> entretien${c.total>1?"s":""} · dont <b>${c.conflits}</b> conflit${c.conflits>1?"s":""}</p>${types?`<p class="pastilles" style="margin-left:0;flex-wrap:wrap">${types}</p>`:""}
   ${(()=>{const ro=Object.entries(c.parRole);return ro.length?`<p class="aide" style="margin:6px 0 0">Rôle dans les conflits : ${ro.map(([k,n])=>`${esc(k)} <b>${n}</b>`).join(" · ")}</p>`:""})()}
   ${(()=>{const su=Object.entries(c.parSuite);return su.length?`<p class="aide" style="margin:6px 0 0">Suites données : ${su.map(([k,n])=>`${esc(k)} <b>${n}</b>`).join(" · ")}</p>`:""})()}
   <p class="aide" style="margin:6px 0 0">Conflits par période : ${c.parPeriode.map((n,i)=>`${NOMS_P[i]} <b>${n}</b>`).join(" · ")}</p>`;
}
const nomsParticipants=r=>participantsDe(r).map(p=>{const x=par("Eleves",p.eleve);return x?nomEleve(x)+(p.role?" ("+p.role.toLowerCase()+")":""):""}).filter(Boolean);
function blocParticipants(r){
  const L=participantsDe(r),deja=new Set([r.Eleve,...L.map(p=>p.eleve)]),roles=rolesConflit();
  const choix=T.Eleves.filter(x=>present(x)&&!deja.has(x.id)).sort((a,b)=>nomEleve(a).localeCompare(nomEleve(b),"fr"));
  return `<div class="ch large" style="margin-top:8px"><span class="lab">Autres élèves concernés</span>
   ${L.map(p=>{const x=par("Eleves",p.eleve),cle=p.id==null?"L"+r.id+"-"+p.eleve:p.id;return `<div class="part"><a href="#eleve/${p.eleve}/entretiens" data-nav="eleve/${p.eleve}/entretiens"><b>${esc(x?nomEleve(x):"(élève supprimé)")}</b></a>
     <div class="seg">${roles.map(ro=>`<button type="button" data-part-role="${cle}|${esc(ro)}" aria-pressed="${p.role===ro}">${esc(ro)}</button>`).join("")}</div>
     ${peutSupprimer()||p.id==null?`<button type="button" class="btn petit noprint" data-part-del="${cle}" title="Retirer cet élève de l'entretien">✕</button>`:""}</div>`}).join("")||`<p class="aide" style="margin:0">Aucun autre élève noté.</p>`}
   <select class="noprint" data-part-add="${r.id}" style="margin-top:6px"><option value="">+ Ajouter un élève concerné…</option>${choix.map(x=>`<option value="${x.id}">${esc(nomEleve(x))}${x.Classe?" · "+esc(x.Classe):""}</option>`).join("")}</select></div>`;
}
const TUILES_SUIVI=["Orthophoniste","Ergothérapeute","Psychomotricien"];
/* Après « + Nouveau… » : le type se choisit en touchant une case, et la fiche est créée aussitôt. */
function tuilesNouveau(kind){
  if(S.nouveau!==kind)return "";
  const T1=kind==="rencontres"?LISTES.type_rencontre.filter(t=>norm(t)!=="ess"):kind==="entretiens"?LISTES.types_entretien:TUILES_SUIVI;
  const autres=kind==="suivis"?typesSuivi("").filter(t=>!TUILES_SUIVI.some(x=>norm(x)===norm(t))):[];
  return `<div class="tuiles-types"><span class="aide" style="flex-basis:100%">Choisis le type :</span>${T1.map(t=>`<button type="button" class="chip tuile-type" data-nouveau="${kind}" data-val="${esc(t)}">${esc(t)}</button>`).join("")}
   ${kind==="suivis"?`<select data-nouveau-autre="suivis" class="tuile-type"><option value="">Autre…</option>${autres.map(t=>`<option>${esc(t)}</option>`).join("")}<option value="__libre">Autre (à préciser dans la fiche)</option></select>`:""}</div>`;
}
function lectureEntretien(r,e){
  const parts=participantsDe(r).map(p=>{const x=par("Eleves",p.eleve);return x?`<span class="pastille">${esc(nomEleve(x))}${p.role?" · "+esc(p.role.toLowerCase()):""}</span>`:""}).join(" "),pj=puces("Entretiens",r,"Fiche");
  const txt=(l,v)=>v?`<div><dt>${l}</dt><dd>${esc(v).replace(/\n/g,"<br>")}</dd></div>`:"";
  return `<div class="actions noprint" style="justify-content:flex-end">${btnEdition("e"+r.id)}</div><dl class="lecture">
   ${r.Role?`<div><dt>Rôle de ${esc(e.Prenom||"l'élève")}</dt><dd>${esc(r.Role)}</dd></div>`:""}${parts?`<div><dt>Autres élèves</dt><dd>${parts}</dd></div>`:""}
   ${txt("Ce qui a été dit",r.Note)}${liste(r.Suites_cases).length||r.Suites?`<div><dt>Suites</dt><dd>${liste(r.Suites_cases).map(x=>`<span class="pastille">${esc(x)}</span>`).join(" ")}${r.Suites?"<br>"+esc(r.Suites).replace(/\n/g,"<br>"):""}</dd></div>`:""}${txt("Noté par",r.Auteur)}</dl>
   ${pj?`<div class="pj">${pj}</div>`:""}${rappelsLies("Entretiens",r)}`;
}
function carteEntretien(r,e){
  const noms=nomsParticipants(r),p=periodeDe(r.Date),ouvert=!!OUT.mem["e"+r.id],suites=liste(r.Suites_cases);
  return `<details class="carte" data-mem="e${r.id}" ${ouvert?"open":""}><summary>${fr(r.Date)} · ${esc(r.Type||"Entretien")}${r.Role?` · ${esc(r.Role.toLowerCase())}`:""}${p?` · P${p}`:""}${noms.length?` · avec ${esc(noms.join(", "))}`:""}${suites.length?` · ${esc(suites.join(", ").toLowerCase())}`:""}${liste(r.Fiche).length?" · 📎":""} <span class="aide">${esc(r.Auteur||"")}</span></summary>${enEdition("e"+r.id)?`<div class="actions noprint" style="justify-content:flex-end">${btnEdition("e"+r.id)}</div>${champs("Entretiens",r,F_ENT)}${champAuteur("Entretiens",r)}
   ${champ("Entretiens",r,{c:"Role",kind:"seg",label:`Rôle de ${e.Prenom||"l'élève"} dans la situation`,get choices(){return rolesConflit()}})}
   ${blocParticipants(r)}
   ${champ("Entretiens",r,{c:"Note",kind:"area",rows:5,label:"Ce qui a été dit (reste factuel et bref)"})}
   ${champ("Entretiens",r,{c:"Suites_cases",kind:"chips",label:"Suites données",get choices(){return suitesEntretien()}})}
   ${champ("Entretiens",r,{c:"Suites",kind:"area",rows:2,label:"Précisions sur les suites (vigilance, accord de la famille…)"})}
   ${rappelsLies("Entretiens",r)}
   <div class="ch large" style="margin-top:8px"><span class="lab">Fiche de réflexion</span><div class="pj">${puces("Entretiens",r,"Fiche")||`<span class="aide">Aucune</span>`}</div>
   ${zoneDepot("Entretiens",r,"Fiche",true)}${S.aidePJ===r.id?aidePJ(r,"Entretiens","Fiche de réflexion"):""}</div>
   <div class="noprint" style="margin-top:8px">${SUP("Entretiens",r.id)}</div>`:lectureEntretien(r,e)}</details>`;
}
function ongletEntretiens(e){
  const courante=anneeScolaire(),annees=[...new Set([...deEleve("Entretiens",e.id).map(r=>anneeScolaire(versDate(r.Date)||undefined)),courante])].sort().reverse();
  if(!S.anneeEnt||!annees.includes(S.anneeEnt))S.anneeEnt=courante;
  const an=S.anneeEnt,c=entretiensEleve(e.id,an);
  let h=`<div class="carte noprint"><button class="btn plein" data-nv-toggle="entretiens">+ Nouvel entretien avec l'élève</button> <label class="ch" style="display:inline-block;margin-left:8px"><span class="lab">Année scolaire</span><select id="annee-ent">${annees.map(a=>`<option ${a===an?"selected":""}>${a}</option>`).join("")}</select></label>
   ${tuilesNouveau("entretiens")}<p class="aide">Régulation de conflit, confidence, médiation : date, rôles, ce qui a été dit, suites, fiche de réflexion jointe. Ces notes sont lues par toute l'équipe : reste factuel et bref.</p></div>`;
  h+=`<div class="carte"><h3>Comptage ${an}</h3>${blocCompteurs(c)}</div>`;
  const L=c.siens.sort((a,b)=>(b.Date||0)-(a.Date||0));
  h+=L.length?L.map(r=>carteEntretien(r,e)).join(""):`<div class="carte"><p class="aide">Aucun entretien noté pour ${an}.</p></div>`;
  if(c.cites.length)h+=`<details class="carte"><summary>Cité(e) dans le conflit d'un camarade <span class="aide">${c.cites.length}</span></summary>${c.cites.sort((a,b)=>(b.Date||0)-(a.Date||0)).map(r=>`<p style="margin:4px 0"><a href="#eleve/${r.Eleve}/entretiens" data-nav="eleve/${r.Eleve}/entretiens">${fr(r.Date)} · P${periodeDe(r.Date)} · avec ${esc(nomEleve(par("Eleves",r.Eleve)))}${r.roleCite?` · ${esc(r.roleCite.toLowerCase())}`:""}</a></p>`).join("")}<p class="aide">Les notes restent dans le dossier de l'élève concerné ; elles ne s'affichent pas ici.</p></details>`;
  return h;
}
function ongletMdph(e){
  const t=aujourdhui(),M=deEleve("MDPH",e.id).sort((a,b)=>(b.Date_notification||b.Debut||0)-(a.Date_notification||a.Debut||0)),P=deEleve("PAI",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0));
  const ESS=deEleve("Rencontres",e.id).filter(estEss).sort((a,b)=>(b.Date||0)-(a.Date||0));
  return `<div class="carte noprint"><button class="btn plein" data-act="ajout-mdph">+ Notification MDPH</button> <button class="btn" data-nouveau="rencontres" data-val="ESS">+ ESS</button> <button class="btn" data-act="ajout-doc-mdph">+ Document (GEVA-Sco…)</button></div>`+blocProchaineEss(e)

   +(()=>{const C=(T.Creneaux||[]).filter(c=>c.Eleve===e.id);if(!C.length)return "";const J=joursEcole(),tot=C.reduce((x,c)=>x+heuresSem(c),0);
      return `<div class="carte"><h3>Accompagnement AESH prévu <span class="aide">${+tot.toFixed(2)} h par semaine</span></h3>${J.map(j=>{const L=C.filter(c=>c.Jour===j).sort((x,y)=>MOMENTS.findIndex(m=>m[0]===momentDe(x))-MOMENTS.findIndex(m=>m[0]===momentDe(y)));return L.length?`<p style="margin:0 0 4px"><b>${esc(j)}</b> : ${L.map(c=>`${esc((MOMENTS.find(m=>m[0]===momentDe(c))||["",""])[1].toLowerCase())}${c.Semaine?" (semaine "+esc(c.Semaine)+")":""}${precisionCren(c)?" ("+esc(precisionCren(c))+")":""} avec ${esc(nomAesh(par("AESH",c.AESH))||"?")}`).join(" · ")}</p>`:""}).join("")}<p class="aide noprint" style="margin:4px 0 0"><a href="#aesh" data-nav="aesh">Modifier dans la page AESH</a></p></div>`})()
   +(M.length?`<h3 class="titre-section">Notifications</h3>`:"")+M.map(m=>`<div class="carte"><h3>Notification MDPH ${parDecision(m)?"":badgeMdph(m,t)}</h3>${!m.Enseignant_referent&&nomReferent()?`<p class="aide noprint" style="margin:0 0 6px">Enseignant référent vide. <button type="button" class="btn petit" data-ref-defaut="${m.id}">Mettre ${esc(nomReferent())}</button></p>`:""}<div class="actions noprint">${btnEdition("m"+m.id)}${boutonRappel("mdph",m)}</div>${enEdition("m"+m.id)?champs("MDPH",m,m.Nom_AESH?[...fMdph(m),{c:"Nom_AESH",kind:"text",label:"Nom de l'AESH (ancienne saisie)"}]:fMdph(m))+(parDecision(m)?blocDecisions(m,true):!("Fins_natures" in m)&&liste(m.Nature).length>1&&PROPRIO===true?`<p class="aide noprint">Pour une date « valable jusqu'au » par décision : bandeau « Mettre à jour maintenant » en haut de la page, ou Réglages › « Installation du document » › « Installer / compléter le document ».</p>`:""):lecture(m,m.Nom_AESH&&!m.AESH?[...fMdph(m),{c:"Nom_AESH",kind:"text",label:"AESH"}]:fMdph(m))+(parDecision(m)?blocDecisions(m,false):"")}${champAuteur("MDPH",m,"Ouvert par")}${aeshMdph(m)?`<p class="aide noprint" style="margin:6px 0 0">${(T.AESH||[]).length?"":"Aucune AESH dans la liste. "}<a href="#aesh" data-nav="aesh">${(T.AESH||[]).length?"Voir les AESH de l'école":"Ajouter les AESH de l'école"}</a></p>`:""}${enEdition("m"+m.id)?`<div class="noprint">${SUP("MDPH",m.id)}</div>`:""}</div>`).join("")
   +(ESS.length?`<h3 class="titre-section">ESS</h3>`+ESS.map(r=>carteRencontre(r,e)).join(""):"")
   +blocDocsMdph(e)
   +(M.length||ESS.length||deEleve("DocsMDPH",e.id).length?"":`<div class="carte"><p class="aide">Aucune notification, ESS ou document MDPH.</p></div>`);
}
function ongletPai(e){
  const P=deEleve("PAI",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0));
  return `<div class="carte noprint"><button class="btn plein" data-act="ajout-pai">+ PAI</button></div>`
   +P.map(p=>`<div class="carte"><h3>PAI ${btnEdition("p"+p.id)}</h3>${enEdition("p"+p.id)?champs("PAI",p,F_PAI):lecture(p,F_PAI)}${champAuteur("PAI",p,"Ouvert par")}${p.Renouvellement?"":`<p class="aide" style="margin:6px 0 0">Sans date saisie : à renouveler à la rentrée suivante, le <b>${fr(renouvPai(p))}</b>.</p>`}${enEdition("p"+p.id)?`<div class="noprint actions">${SUP("PAI",p.id)}</div>`:""}</div>`).join("")
   +(P.length?"":`<div class="carte"><p class="aide">Aucun PAI.</p></div>`);
}
/* Documents du dossier MDPH (GEVA-Sco, PPS…) : un fichier joint ou un lien, avec une date. */
const F_DOC=[{c:"Type",kind:"choice",label:"Document",choices:LISTES.types_doc_mdph},{c:"Date",kind:"date",label:"Date"},{c:"Note",kind:"text",label:"Note"}];
function blocDocsMdph(e){
  if(!(T.DocsMDPH||[]).length&&!tableConnue("DocsMDPH"))return PROPRIO===true?`<div class="carte"><p class="aide">Pour joindre les GEVA-Sco : bandeau « Mettre à jour maintenant » en haut de la page, ou Réglages › « Installation du document ».</p></div>`:"";
  const D=deEleve("DocsMDPH",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0));if(!D.length)return "";
  return `<div class="carte"><h3>Documents du dossier</h3>${D.map(d=>{const k="dm"+d.id,ok=/^https?:\/\//i.test(String(d.Lien||"").trim());
    return `<div class="doc-mdph"><p style="margin:0"><b>${esc(d.Type||"Document")}</b>${d.Date?` · ${fr(d.Date)}`:""}${d.Note?` · <span class="aide">${esc(d.Note)}</span>`:""} ${btnEdition(k)}</p>
     <div class="pj">${puces("DocsMDPH",d,"Fichier")}${ok?`<a class="btn petit" href="${esc(d.Lien.trim())}" target="_blank" rel="noopener">🔗 Ouvrir</a>`:""}</div>
     ${enEdition(k)?champs("DocsMDPH",d,F_DOC)+zoneDepot("DocsMDPH",d,"Fichier")+champ("DocsMDPH",d,{c:"Lien",kind:"text",type:"url",label:"…ou un lien (Nuage, ENT…)"})+`<div class="noprint actions">${SUP("DocsMDPH",d.id)}</div>`:""}</div>`}).join("")}</div>`;
}
/* Protection de l'enfance (IP, signalement) : détails réservés au directeur ; les collègues voient seulement un repère « suivi en cours ». */
const F_PROT=[{c:"Type",kind:"choice",label:"Nature",choices:LISTES.types_protection},{c:"Date",kind:"date",label:"Rédigée le"},{c:"Etat",kind:"choice",label:"État",choices:LISTES.etats_protection},{c:"Suivi_educatif",kind:"bool",label:"🧑‍🤝‍🧑 Suivi par des éducateurs"},{c:"Reponses",kind:"riche",rows:6,label:"Réponses des services de la CRIP (colle-les ici, avec leurs dates)"},{c:"Precisions",kind:"riche",rows:4,label:"Précisions"}];
const protectionEnCours=id=>deEleve("Protection",id).some(p=>p.Etat!=="Clos");
function carteProtection(p){
  const k="ip"+p.id,ed=enEdition(k),clos=p.Etat==="Clos",pj=puces("Protection",p,"Fichier");
  return `<div class="carte noprint protection"><h3>🛡 ${esc(p.Type||"Information préoccupante")} <span class="pastille cap ${clos?"":"orange"}">${esc(p.Etat||"En cours")}</span> ${btnEdition(k)}</h3>
   ${ed?champs("Protection",p,F_PROT)+`<div class="ch large" style="margin-top:8px"><span class="lab">Fichier joint (IP ou signalement)</span><div class="pj">${pj||`<span class="aide">Aucun</span>`}</div>${zoneDepot("Protection",p,"Fichier")}${S.aidePJ===p.id?aidePJ(p,"Protection","Fichier"):""}</div>`
     :lecture(p,F_PROT)+(pj?`<div class="pj">${pj}</div>`:"")}
   ${champAuteur("Protection",p,"Ouvert par")}<div style="margin-top:8px">${SUP("Protection",p.id)}</div></div>`;
}
function ongletProtection(e){
  const L=deEleve("Protection",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0));
  return `<div class="carte noprint"><button class="btn plein" data-act="ajout-ip">+ IP / signalement</button>
   <p class="aide">Garde la trace d'une information préoccupante ou d'un signalement : date, fichier, réponses de la CRIP, suivi par des éducateurs. Cet onglet n'existe que pour toi ; tes collègues voient seulement « suivi en cours ». Rien de tout cela ne s'imprime.</p></div>`
   +(L.length?L.map(carteProtection).join(""):`<div class="carte noprint"><p class="aide">Rien de noté.</p></div>`);
}
