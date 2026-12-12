/* Parcours élève : écrans (accueil, fiche élève, réglages) et saisie. */
const S={vue:"accueil",id:null,onglet:"resume",annee:null,recherche:"",edit:false,nouveau:false};
const OUT={ouverts:{},mem:{},freqAutre:{}};
const BLOCS={recherche:"Recherche d'un élève",listes:"Listes (PAI, MDPH…)",alertes:"Alertes",rappels:"À faire (rappels)",entretiens:"Entretiens de conflit (élèves les plus concernés)",nouveau:"Bouton « Nouvel élève »",classes:"Élèves classe par classe",archives:"Élèves radiés"};
const ALERTES_T={mdph:"Fin de notification MDPH",pai:"PAI à renouveler",ess:"ESS annuelle à programmer",suivi:"Suivi sans nouvelles",conflit:"Entretiens de conflit répétés",aide:"Aide proposée pas encore en place",dossier:"Dossier de l'école d'origine à demander",proposition:"Proposition de contact à valider (direction)"};
const PREF_DEF={v:20,ordre:["recherche","listes","alertes","rappels","entretiens","nouveau","classes","archives"],masques:[],listes:["SUIVRE","PAI","MDPH","PAP","PPRE","TROUBLES"],alertes:["mdph","pai","ess","suivi","conflit","dossier","aide","proposition"],pastilles:["SUIVRE","PAI","MDPH","PAP","PPRE"],pastilleRappels:true,rappelsFiche:true,theta:true,ordreResume:[],masquesResume:[],repliesResume:["reunion","entretien"],ordreOnglets:[],masquesOnglets:[]};
let PREF=structuredClone(PREF_DEF);
// Réglage COMMUN à toute l'équipe : stocké en JSON dans la table Reglages (clé « accueil_prefs »).
function lirePref(){
  let p={};try{p=JSON.parse(reglage("accueil_prefs","{}"))||{}}catch(e){}
  const o=Object.assign(structuredClone(PREF_DEF),p);
  if((p.v||0)<7){ // réglages enregistrés avant la 0.7 : on ajoute les nouveautés (alerte et bloc Entretiens)
    if(!o.alertes.includes("conflit"))o.alertes.push("conflit");
    if(!o.ordre.includes("entretiens"))o.ordre.splice(o.ordre.indexOf("alertes")+1,0,"entretiens");
  }
  if((p.v||0)<8&&!o.alertes.includes("dossier"))o.alertes.push("dossier");
  if((p.v||0)<9){ // 0.9 : bloc « À faire » et filtre « À suivre »
    if(!o.ordre.includes("rappels"))o.ordre.splice(o.ordre.indexOf("alertes")+1,0,"rappels");
    for(const k of ["listes","pastilles"])if(!o[k].includes("SUIVRE"))o[k].unshift("SUIVRE");
  }
  if((p.v||0)<17&&!o.listes.includes("TROUBLES"))o.listes.push("TROUBLES"); // 0.17 : liste des élèves avec un trouble identifié
  if((p.v||0)<18&&!o.alertes.includes("aide"))o.alertes.push("aide"); // 0.43 : aides et dispositifs
  if(!Array.isArray(o.repliesResume))o.repliesResume=["reunion","entretien"]; // 0.49 : cadres du Résumé repliables
  if((p.v||0)<20&&!o.alertes.includes("proposition"))o.alertes.push("proposition"); // 0.53 : propositions de contacts
  o.v=20;
  return o;
}
/* Résumé de la fiche élève : blocs dans l'ordre choisi (Réglages › Page d'accueil et Résumé). */
const BLOCS_RESUME={notes:"Ajouter une note",recap:"Récapitulatif",aides:"Où en sont les aides et dispositifs",reunion:"Dernière réunion ou RDV parents",entretien:"Entretiens avec l'élève",preco:"Préconisations en cours",suivi:"Suivi extérieur",mdph:"MDPH et PAI",rappels:"À faire pour cet élève",annee:"Cette année"};
/* Cadre du Résumé : carte repliable (titre toujours visible). Ouvert ou replié par défaut selon Réglages › Fiche élève ;
   un toucher sur le titre l'ouvre ou le replie pour la séance. */
function cadreResume(k,html){
  const m=String(html||"").match(/^\s*<div class="carte([^"]*)">\s*<h3>([\s\S]*?)<\/h3>([\s\S]*)<\/div>\s*$/);if(!m)return html||"";
  const o=OUT.mem["rs"+k],ouvert=o===undefined?!(PREF.repliesResume||[]).includes(k):o;
  return `<details class="carte cadre-resume${m[1]}" data-mem="rs${k}" ${ouvert?"open":""}><summary><h3>${m[2]}</h3></summary>${m[3]}</details>`;
}
function ordreResume(){const o=(PREF.ordreResume||[]).filter(k=>BLOCS_RESUME[k]);for(const k of Object.keys(BLOCS_RESUME))if(!o.includes(k))o.push(k);return o}
function ordreBlocs(){const o=PREF.ordre.filter(k=>BLOCS[k]);for(const k of Object.keys(BLOCS))if(!o.includes(k))o.push(k);return o}
const nomEleve=e=>e?`${e.Prenom||""} ${(e.Nom||"").toUpperCase()}`.trim()||"(sans nom)":"";
const present=e=>e&&e.Statut!=="Archivé";
let tTimer;function toast(t){const el=$("toast");el.textContent=t;el.style.opacity=1;clearTimeout(tTimer);tTimer=setTimeout(()=>el.style.opacity=0,2200)}
function majBoutonAnnuler(){const b=$("btn-annuler");if(!b)return;const a=PILE[PILE.length-1];b.disabled=!a;b.title=a?"Annuler : "+a.label+" (Ctrl+Z)":"Rien à annuler"}

/* ---------- Champs de saisie génériques ---------- */
const NOTE=LISTES.notes,OKN=LISTES.oui_non;
function options(choix,v,vide){return (vide===false?"":`<option value=""></option>`)+choix.map(c=>`<option ${c===v?"selected":""}>${esc(c)}</option>`).join("")}
function optionsRef(table,v,d){
  let L=T[table].slice();
  if(d&&d.type){L=L.filter(r=>norm(r.Type)===norm(d.type)||r.id===v);return `<option value="0"></option>`+L.sort((a,b)=>(a.Nom||"").localeCompare(b.Nom||"","fr")).map(r=>`<option value="${r.id}" ${r.id===v?"selected":""}>${esc(r.Nom)}</option>`).join("")}
  if(table==="AESH")return `<option value="0"></option>`+L.sort((a,b)=>nomAesh(a).localeCompare(nomAesh(b),"fr")).map(r=>`<option value="${r.id}" ${r.id===v?"selected":""}>${esc(nomAesh(r))}</option>`).join("");
  if(table==="Professionnels"){
    const types=[...new Set(L.map(r=>r.Type||"Autres"))].sort((a,b)=>a.localeCompare(b,"fr"));
    return `<option value="0"></option>`+types.map(ty=>`<optgroup label="${esc(ty)}">`+L.filter(r=>(r.Type||"Autres")===ty).sort((a,b)=>(a.Nom||"").localeCompare(b.Nom||"","fr")).map(r=>`<option value="${r.id}" ${r.id===v?"selected":""}>${esc(r.Nom)}</option>`).join("")+`</optgroup>`).join("");
  }
  return `<option value="0"></option>`+L.sort((a,b)=>nomEleve(a).localeCompare(nomEleve(b),"fr")).map(r=>`<option value="${r.id}" ${r.id===v?"selected":""}>${esc(nomEleve(r))}</option>`).join("");
}
function champ(table,row,d){
  const v=row[d.c],a=`data-t="${table}" data-id="${row.id}" data-c="${d.c}" data-k="${d.kind}"`,lab=`<span class="lab">${esc(d.label)}</span>`;
  switch(d.kind){
    case"text":return `<label class="ch">${lab}<input ${a} type="${d.type||"text"}" value="${esc(v)}" ${d.liste?`list="${d.liste}"`:""}></label>`;
    case"area":return `<label class="ch large">${lab}<textarea ${a} rows="${d.rows||3}">${esc(v)}</textarea></label>`;
    case"riche":return champRiche(table,row,d);
    case"date":return `<label class="ch">${lab}${champDate(a,jour(versDate(v)))}</label>`;
    case"datefloue":return (d.c+"_precision") in row?`<label class="ch">${lab}<span class="date-saisie"><input ${a} type="text" data-date-floue="1" placeholder="2024, 09/2024 ou jj/mm/aaaa" autocomplete="off" value="${esc(saisieFloue(v,row[d.c+"_precision"]))}"></span><span class="aide" style="font-size:.8rem">Année seule, mois et année, ou date précise</span></label>`:champ(table,row,{...d,kind:"date"});
    case"num":return `<label class="ch">${lab}<input ${a} type="number" step="any" inputmode="decimal" value="${v==null?"":esc(v)}"></label>`;
    case"choice":return `<label class="ch">${lab}<select ${a}>${options(d.choices,v)}</select></label>`;
    case"ref":return `<label class="ch">${lab}<select ${a}>${optionsRef(d.refTable,v,d)}</select></label>`;
    case"combo":{const cle=`${table}|${row.id}|${d.c}|${d.refTable}|${d.type||""}`,x=par(d.refTable,v);return `<label class="ch combo">${lab}<input data-combo="${esc(cle)}" value="${esc(x?nomRef(d.refTable,x):"")}" placeholder="Commence à écrire le nom…" autocomplete="off"><div class="combo-liste" hidden></div></label>`}
    case"freq":{const std=LISTES.frequence,autre=OUT.freqAutre[row.id]||(v&&!std.includes(v));
      return `<div class="ch">${lab}<select ${a}>${options([...std,"Autre (écrire)"],autre?"Autre (écrire)":(v||""))}</select>${autre?`<input data-t="${table}" data-id="${row.id}" data-c="${d.c}" data-k="text" placeholder="Écris la fréquence" value="${esc(std.includes(v)?"":v)}">`:""}</div>`}
    case"bool":return `<button type="button" class="chip" ${a} data-tog aria-pressed="${!!v}">${esc(d.label)}</button>`;
    case"seg":return `<div class="ch"><span class="lab">${esc(d.label)}</span><div class="seg">${d.choices.map(c=>`<button type="button" ${a} data-seg data-val="${esc(c)}" aria-pressed="${v===c}">${esc(c)}</button>`).join("")}</div></div>`;
    case"chips":{const l=liste(v),tous=[...d.choices,...l.filter(x=>!d.choices.includes(x))],cp=c=>`<button type="button" class="chip" ${a} data-chip data-val="${esc(c)}" aria-pressed="${l.includes(c)}">${/^Troubles/.test(d.c)?escSigles(c):esc(c)}</button>`;
      const R=d.autresCle?repartir(tous,autresListe(d.autresCle),l):{vis:tous,aut:[]};
      return `<div class="ch large"><span class="lab">${esc(d.label)}</span><div class="chips">${R.vis.map(cp).join("")}${R.aut.length?boutonAutres(d.memKey,R.aut.length)+(OUT.mem[d.memKey]?R.aut.map(cp).join(""):""):""}</div></div>`}
  }
  return "";
}
const champs=(table,row,defs)=>`<div class="grille">${defs.map(d=>champ(table,row,d)).join("")}</div>`;
/* Carte en lecture : seules les informations remplies, sans cases ; « Modifier » ouvre les champs (clé dans OUT.mem["ed"+cle]). */
const enEdition=cle=>!!OUT.mem["ed"+cle];
const btnEdition=cle=>`<button type="button" class="btn petit noprint ${enEdition(cle)?"plein":""}" data-edition="${cle}" ${enEdition(cle)?'title="Tout est déjà enregistré : ce bouton referme seulement les champs"':""}>${enEdition(cle)?"✓ Fermer":"✏️ Modifier"}</button>`;
/* Barre d'actions en bas d'une fiche : 🔔 Rappel (et autres) à gauche ; Supprimer et Modifier/Fermer à droite.
   L'enregistrement est automatique : en modification, on le rappelle à côté de « Fermer ». */
const barreActions=(gauche,cle,sup)=>`<div class="barre-actions noprint"><div class="gauche">${gauche||""}</div><div class="droite">${cle&&enEdition(cle)?`<span class="auto-ok">✓ Enregistré automatiquement</span>`:""}${sup||""}${cle?btnEdition(cle):""}</div></div>`;
function valeurLecture(row,d){
  const v=row[d.c];if(v==null||v===""||v===false||(Array.isArray(v)&&v.length<2&&v[0]==="L"))return "";
  switch(d.kind){
    case"date":return fr(v);
    case"datefloue":return frFloue(v,row[d.c+"_precision"]);
    case"chips":return liste(v).map(x=>`<span class="pastille">${/^Troubles/.test(d.c)?escSigles(x):esc(x)}</span>`).join(" ");
    case"bool":return "Oui";
    case"ref":case"combo":{const x=par(d.refTable,v);return x?esc(d.refTable==="Eleves"?nomEleve(x):nomRef(d.refTable,x)):""}
    case"area":return esc(v).replace(/\n/g,"<br>");
    case"riche":return rendreRiche(v);
    default:return esc(v);
  }
}
function lecture(row,defs){
  const L=defs.map(d=>[d.label,valeurLecture(row,d)]).filter(x=>x[1]);
  return L.length?`<dl class="lecture">${L.map(([l,v])=>`<div><dt>${esc(l)}</dt><dd>${v}</dd></div>`).join("")}</dl>`:`<p class="aide" style="margin:4px 0">Rien de rempli : touche « Modifier ».</p>`;
}
/* Auteur : donné par Grist à la création (nom du compte), en lecture seule ; seul le propriétaire du document peut le corriger. */
const champAuteur=(table,r,label="Noté par",col="Auteur")=>{
  if(PROPRIO!==true)return r[col]?`<p class="aide" style="margin:6px 0 0">${esc(label)} ${esc(r[col])}</p>`:"";
  /* le directeur peut corriger : la personne connectée d'abord, puis les enseignants de l'école */
  const moi=(lsGet("parcours-auteur","")||"").trim(),cur=r[col]||moi,L=[...new Set([cur,moi,...tousEnseignants().sort((a,b)=>a.localeCompare(b,"fr"))].filter(Boolean))];
  return champ(table,{...r,[col]:cur},{c:col,kind:"choice",label,choices:L});
};
/* Un collègue (éditeur) peut supprimer ce qu'il a lui-même noté : Auteur de la ligne = son nom de compte Grist (mémorisé dans « parcours-auteur » dès sa première écriture). Grist doit aussi l'autoriser (Réglages › Verrous). */
const monAuteur=()=>VUE_ENS||(lsGet("parcours-auteur","")||"").trim();
const estMonAjout=(table,id)=>{if(VUE_ENS&&AJOUTS.has(table+":"+id))return true;const m=monAuteur(),r=m&&typeof par==="function"?par(table,id):null;return !!(r&&r.Auteur&&String(r.Auteur).trim()===m)};
const peutSupprLigne=(table,id)=>peutSupprimer()||(table!=="Protection"&&estMonAjout(table,id));
const SUP=(table,id,txt)=>!peutSupprLigne(table,id)?"":`<button type="button" class="btn petit danger" data-sup="${table}:${id}">${txt||"Supprimer"}</button>`;

/* ---------- Définitions des champs ---------- */
const bool=(c,label)=>({c,kind:"bool",label});
const GROUPES=[
 {t:"Travail et comportement",f:[{c:"Travail",kind:"seg",label:"Travail",choices:NOTE},{c:"Comportement",kind:"seg",label:"Comportement",choices:NOTE}],aide:"De 1 (faible, difficile) à 4 (très bien)."},
 {t:"Aides et dispositifs",f:[bool("Rased_demande","RASED demandé"),bool("Rased_suivi","RASED suivi"),bool("Psy_EN","Psychologue scolaire"),bool("PPRE","PPRE"),bool("PAP","PAP"),bool("PAI","PAI"),bool("PPS","PPS"),bool("UPE2A","Élève allophone (UPE2A)")],chips:true},
 {t:"Propositions",f:[bool("Aide_perso_proposee","Aide perso proposée"),bool("Aide_perso_acceptee","Aide perso acceptée"),bool("Stage_RAN_propose","Stage RAN proposé"),bool("Stage_RAN_accepte","Stage RAN accepté"),bool("Bilan_ortho_preconise","Bilan ortho préconisé")],chips:true},
 {t:"Aménagements en classe",f:[{c:"Amenagements",kind:"chips",label:"Coche ce qui est en place",choices:LISTES.amenagements}]},
 {t:"Redoublement",rare:1,f:[bool("Redoublement_preconise","Redoublement préconisé"),{c:"Redoublement_avis_parents",kind:"seg",label:"Avis des parents",choices:OKN},{c:"Redoublement_avis_IEN",kind:"seg",label:"Avis de l'IEN",choices:OKN}],aide:"OK : avis favorable. N : avis défavorable."},
 {t:"Orientation ULIS / SEGPA",rare:1,f:[{c:"Orientation_proposee",kind:"seg",label:"Proposée",choices:LISTES.orientation},{c:"Orientation_avis_parents",kind:"seg",label:"Avis des parents",choices:OKN},{c:"Orientation_avis_commission",kind:"seg",label:"Avis de la commission",choices:OKN}]},
 {t:"Absences hors vacances (jours)",rare:1,f:["P1","P2","P3","P4","P5"].map(p=>({c:"Abs_"+p,kind:"num",label:p}))},
 {t:"Points d'appui et commentaires",f:[{c:"Points_appui",kind:"area",label:"Points d'appui, réussites"},{c:"Commentaire",kind:"area",label:"Commentaire"},{c:"Classe",kind:"text",label:"Classe cette année-là"},{c:"Enseignant",kind:"text",label:"Enseignant"}]}
];
const F_ELEVE=[{c:"Prenom",kind:"text",label:"Prénom"},{c:"Nom",kind:"text",label:"Nom"},{c:"Naissance",kind:"date",label:"Date de naissance"},{c:"Classe",kind:"text",label:"Classe",liste:"classes"},{c:"Dispositif",kind:"choice",label:"Dispositif (en plus de la classe)",get choices(){return dispositifs()}},{c:"Niveau",kind:"text",label:"Niveau"},{c:"INE",kind:"text",label:"INE"},{c:"Sexe",kind:"text",label:"Sexe"},{c:"Arrivee",kind:"date",label:"Date d'arrivée à l'école"},{c:"Ecole_origine",kind:"text",label:"École d'origine"},{c:"Dossier_origine",kind:"choice",label:"Dossier de l'école d'origine",choices:LISTES.dossier_origine}];
const F_RADIE=[{c:"Depart",kind:"date",label:"Date de radiation"},{c:"Motif_depart",kind:"choice",label:"Motif",choices:LISTES.motifs_depart},{c:"Destination",kind:"text",label:"École ou établissement d'accueil"}];
const natureMdph=()=>{const l=itemsListe("nature_mdph");return l.length?l:LISTES.nature_mdph};
const F_MDPH=[{c:"Nature",kind:"chips",label:"Nature de la notification",get choices(){return natureMdph()}},{c:"Date_notification",kind:"date",label:"Date de notification"},{c:"Fin",kind:"date",label:"Valable jusqu'au"},{c:"Quotite_AESH",kind:"num",label:"Quotité AESH (h/semaine)"},{c:"AESH",kind:"combo",refTable:"AESH",label:"AESH (liste de l'école)"},{c:"Enseignant_referent",kind:"combo",refTable:"Professionnels",type:"Enseignant référent",label:"Enseignant référent"},{c:"Note",kind:"area",label:"Note",rows:2}];
const motifsPai=()=>{const l=String(reglage("motifs_pai","")||"").split(/[;\n]/).map(x=>x.trim()).filter(Boolean);return l.length?l:LISTES.motifs_pai};
/* Un PAI se renouvelle par défaut à la rentrée suivante (1er septembre de l'année scolaire qui suit sa date) ; une date saisie l'emporte. */
function rentreeApres(sec){const d=versDate(sec)||aujourdhui(),an=+anneeScolaire(d).slice(0,4);return Math.floor(Date.UTC(an+1,8,1)/1000)}
const renouvPai=p=>p?(p.Renouvellement||rentreeApres(p.Date)):null;
const F_PAI=[{c:"Date",kind:"date",label:"Date du PAI"},{c:"Renouvellement",kind:"date",label:"À renouveler le (vide = rentrée suivante)"},{c:"Motif",kind:"chips",label:"Motif du PAI",get choices(){return motifsPai()}},{c:"Note",kind:"area",label:"Note",rows:2}];
/* Du 1er juillet à la mi-septembre : les PAI à renouveler pour la rentrée sont signalés (dates réglables). */
function fenetrePaiRentree(t){
  const md=(k,def)=>{const [m,d]=String(reglage(k,def)||def).split("-").map(Number);return Date.UTC(t.getUTCFullYear(),(m||1)-1,d||1)};
  return {debut:md("pai_rappel_debut","07-01"),fin:md("pai_rappel_fin","09-15")};
}

/* ---------- Calculs : situation d'un élève, alertes ---------- */
/* Décisions d'une notification : une par nature, chacune avec son « valable jusqu'au » (colonne Fins_natures,
   JSON {nature: date}) ; sans date propre, la décision reprend la date commune Fin. Fin = la plus tardive. */
const finsNatures=m=>{try{const o=JSON.parse(m.Fins_natures||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}};
const decisionsMdph=m=>liste(m.Nature).map(n=>{const o=finsNatures(m);return {n,fin:o[n]!=null&&o[n]!==""?o[n]:(m.Fin||null)}});
const parDecision=m=>"Fins_natures" in m&&liste(m.Nature).length>0;
function mdphActif(m,t){const D=decisionsMdph(m);if(!D.length){const f=versDate(m.Fin);return !f||f>=t}return D.some(d=>{const f=versDate(d.fin);return !f||f>=t})}
function badgeFin(fin,t){const f=versDate(fin);if(f&&f<t)return `<span class="pastille rouge">échue</span>`;if(f&&f<=plusMois(t,reglageNb("alerte_mdph_mois",6)))return `<span class="pastille orange">bientôt échue</span>`;return `<span class="pastille ok">en cours</span>`}
/* Tableau des décisions : en lecture (une ligne par décision, pastille) ou en saisie (une date par décision). */
function blocDecisions(m,edit){
  const t=aujourdhui(),D=decisionsMdph(m);if(!D.length)return "";
  if(!edit)return `<dl class="lecture"><div><dt>Valable jusqu'au</dt><dd>${D.map(d=>`<div style="margin:0 0 4px">${badgeFin(d.fin,t)} <b>${esc(d.n)}</b>${d.fin?` · jusqu'au ${fr(d.fin)}`:` · <span class="aide">date à saisir</span>`}</div>`).join("")}</dd></div></dl>`;
  return `<div class="ch large"><span class="lab">Valable jusqu'au (pour chaque décision)</span>${D.map((d,i)=>`<label class="ch" style="margin:4px 0"><span>${esc(d.n)}</span>${champDate(`data-mdph-fin="${m.id}|${i}"`,jour(versDate(d.fin)))}</label>`).join("")}</div>`;
}
/* « AESH individuelle jusqu'au 31/08/2027, SESSAD jusqu'au 31/08/2029 » (ou la date commune s'il n'y en a qu'une). */
function texteDecisions(m){
  const D=decisionsMdph(m),memes=D.length&&D.every(d=>d.fin===D[0].fin);
  if(!D.length||memes)return (liste(m.Nature).join(", ")||"Notification")+((D.length?D[0].fin:m.Fin)?` jusqu'au ${fr(D.length?D[0].fin:m.Fin)}`:"");
  return D.map(d=>d.n+(d.fin?` jusqu'au ${fr(d.fin)}`:"")).join(", ");
}
/* « Valable jusqu'au » par défaut : le 31/08 de l'année qui suit la date de notification. */
const finMdphDefaut=notif=>{const d=versDate(notif)||aujourdhui();return Math.floor(Date.UTC(d.getUTCFullYear()+1,7,31)/1000)};
async function ecrireFinDecision(id,i,val){
  const m=par("MDPH",id);if(!m)return;const n=liste(m.Nature)[i];if(n==null)return;
  const avant={Fins_natures:m.Fins_natures||"",Fin:m.Fin||null},o=finsNatures(m);
  for(const d of decisionsMdph(m))if(!(d.n in o)&&d.fin)o[d.n]=d.fin;   // fige les dates reprises de la date commune
  if(val==null)delete o[n];else o[n]=val;
  const garde={};liste(m.Nature).forEach(x=>{if(o[x]!=null)garde[x]=o[x]});
  const fins=Object.values(garde).filter(Boolean),apres={Fins_natures:JSON.stringify(garde),Fin:fins.length?Math.max(...fins):null};
  Object.entries(apres).forEach(([c,v])=>majLocal("MDPH",id,c,v));
  await envoyer([["UpdateRecord","MDPH",id,apres]]);
  PILE.push({label:"date de la décision",undo:async()=>{Object.entries(avant).forEach(([c,v])=>majLocal("MDPH",id,c,v));await envoyer([["UpdateRecord","MDPH",id,avant]])}});
  majBoutonAnnuler();
}
document.addEventListener("change",async ev=>{
  const el=ev.target.closest&&ev.target.closest("[data-mdph-fin]");if(!el)return;
  const [id,i]=el.dataset.mdphFin.split("|").map(Number);
  try{await ecrireFinDecision(id,i,enSecondes(el.value));toast("✓ Enregistré");await rendre()}catch(e){toast("⚠ "+(e&&e.message||e))}
});
/* Champs AESH (quotité, AESH de l'école) : seulement si la notification comporte une AESH (ou si une valeur est déjà saisie). */
const aeshMdph=m=>liste(m.Nature).some(x=>/aesh/i.test(x))||!!(m.AESH||m.Quotite_AESH||m.Nom_AESH);
const fMdph=m=>F_MDPH.filter(d=>(!["Quotite_AESH","AESH"].includes(d.c)||aeshMdph(m))&&!(d.c==="Fin"&&parDecision(m)));
function parcoursAnnee(id,an){return deEleve("Parcours",id).find(p=>p.Annee===an)}
function alertes(){
  const t=aujourdhui(),A=[],ids=T.Eleves.filter(present).map(e=>e.id);
  const mMdph=reglageNb("alerte_mdph_mois",6),mPai=reglageNb("alerte_pai_mois",2),mEss=reglageNb("alerte_ess_mois",12),mSuivi=reglageNb("alerte_suivi_mois",3);
  for(const id of ids){
    const ms=deEleve("MDPH",id),dec=ms.flatMap(m=>{const D=decisionsMdph(m);return D.length?D.map(d=>({m,n:d.n,fin:d.fin})):[{m,n:"",fin:m.Fin}]});
    const plusTard=x=>dec.some(y=>y!==x&&(norm(y.n)===norm(x.n)||!x.n||!y.n)&&(!versDate(y.fin)||versDate(y.fin)>versDate(x.fin)));
    for(const x of dec){const f=versDate(x.fin);if(!f)continue;const quoi=x.n?`MDPH ${x.n}`:"Notification MDPH";
      if(f<t&&!plusTard(x))A.push({k:"mdph",n:0,e:id,txt:`${quoi} échue le ${fr(x.fin)}`});
      else if(f>=t&&f<=plusMois(t,mMdph)&&!plusTard(x))A.push({k:"mdph",n:1,e:id,txt:`${quoi} jusqu'au ${fr(x.fin)} : penser au renouvellement`})}
    const pai=deEleve("PAI",id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
    const fen=fenetrePaiRentree(t),enJuillet=t.getTime()>=fen.debut&&t.getTime()<=fen.fin;
    if(pai){const rv=renouvPai(pai),r=versDate(rv);if(r<t)A.push({k:"pai",n:0,e:id,txt:`PAI à renouveler (échu le ${fr(rv)})`});else if(enJuillet&&r.getTime()<=fen.fin)A.push({k:"pai",n:1,e:id,txt:`PAI à renouveler pour la rentrée (avant le ${fr(rv)})`});else if(r<=plusMois(t,mPai))A.push({k:"pai",n:1,e:id,txt:`PAI à renouveler avant le ${fr(rv)}`})}
    const p=parcoursAnnee(id,anneeScolaire());
    if(ms.some(m=>mdphActif(m,t))||(p&&p.PPS)){
      const dern=deEleve("Rencontres",id).filter(r=>r.Type==="ESS").map(r=>versDate(r.Date)).filter(Boolean).sort((a,b)=>b-a)[0];
      if((!dern||dern<plusMois(t,-mEss))&&!rapSource("ESS:"+id))A.push({k:"ess",n:1,e:id,txt:`ESS annuelle à programmer (dernière : ${dern?fr(dern.getTime()/1000):"aucune"})`});
    }
    for(const s of deEleve("Suivis",id)){const d=versDate(s.Date_preconisation);
      if((s.Etat==="Préconisé"||s.Etat==="Demandé")&&d&&d<=plusMois(t,-mSuivi)){A.push({k:"suivi",n:1,e:id,txt:`Suivi ${nomSuivi(s)?"("+nomSuivi(s)+") ":""}préconisé le ${fr(s.Date_preconisation)} : pas de nouvelles ?`})}}
  }
  const sAide=reglageNb("alerte_aide_semaines",4);
  if(sAide>0)for(const id of ids)for(const x of deEleve("Aides",id)){
    if(x.Etat!=="Proposé"&&x.Etat!=="Accepté")continue;const d=versDate(x.Etat==="Accepté"?x.Date_accepte||x.Date_propose:x.Date_propose);
    if(d&&d<=new Date(t.getTime()-sAide*7*JOUR_MS))A.push({k:"aide",n:1,e:id,txt:`${x.Aide} ${x.Etat==="Accepté"?"accepté":"proposé"} le ${fr(x.Etat==="Accepté"?x.Date_accepte||x.Date_propose:x.Date_propose)} : pas encore en place`});
  }
  for(const id of ids){if(par("Eleves",id).Dossier_origine==="À demander")A.push({k:"dossier",n:1,e:id,txt:"Dossier de l'école d'origine à demander"})}
  const seuil=reglageNb("conflit_seuil",3),an0=anneeScolaire();
  if(seuil>0)for(const id of ids){const c=entretiensEleve(id,an0);if(c.agresseur>=seuil)A.push({k:"conflit",n:1,e:id,txt:`${c.agresseur} entretiens de conflit comme agresseur cette année`})}
  if(PROPRIO===true)for(const p of propositionsEnAttente())A.push({k:"proposition",n:1,prop:p});
  return A.sort((a,b)=>a.n-b.n);
}
const FILTRES=[["SUIVRE","👁 À suivre"],["PAI","PAI"],["MDPH","MDPH"],["PPS","PPS"],["PAP","PAP"],["PPRE","PPRE"],["UPE2A","Allophones"],["TROUBLES","Troubles (bilan)"]];
function aFlag(id,f){
  if(f==="MDPH")return deEleve("MDPH",id).some(m=>mdphActif(m,aujourdhui()));
  if(f==="SUIVRE")return !!(par("Eleves",id)||{}).A_suivre;
  if(f==="TROUBLES")return deEleve("Suivis",id).some(s=>liste(s.Troubles).length);
  const p=parcoursAnnee(id,anneeScolaire());
  if(f==="PAI")return !!(p&&p.PAI)||deEleve("PAI",id).length>0;
  if(f==="PPS"&&deEleve("MDPH",id).some(m=>mdphActif(m,aujourdhui())))return true;
  if(deEleve("Aides",id).some(x=>(x.Etat==="En place"||x.Etat==="Accepté")&&norm(x.Aide).startsWith(norm(f==="UPE2A"?"UPE2A":f))))return true;
  return !!(p&&p[f]);
}
function detailFiltre(id,f){
  const t=aujourdhui();
  if(f==="SUIVRE"){const e=par("Eleves",id),pr=prochainRappel(id);return [e.Motif_suivi,pr?`rappel : ${pr.Texte||""} (${libelleEcheance(pr)})`:""].filter(Boolean).join(" · ")}
  if(f==="MDPH")return deEleve("MDPH",id).filter(m=>mdphActif(m,t)).map(m=>`${texteDecisions(m)}${m.Quotite_AESH?` · AESH ${m.Quotite_AESH} h/sem.`:""}`).join(" ; ");
  if(f==="TROUBLES")return [...new Set(deEleve("Suivis",id).flatMap(s=>liste(s.Troubles).map(t=>t+(liste(s.Troubles_plausibles).includes(t)?" (plausible)":""))))].join(", ");
  if(f==="PAI"){const p=deEleve("PAI",id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];return p?`${liste(p.Motif).length?esc(liste(p.Motif).join(", "))+" · ":""}à renouveler le ${fr(renouvPai(p))}`:""}
  return "";
}
const nomSuivi=s=>{const pr=par("Professionnels",s.Professionnel);return [s.Type,pr?pr.Nom:s.Nom_libre].filter(Boolean).join(" · ")};
function pastilles(id){
  const p=parcoursAnnee(id,anneeScolaire()),t=aujourdhui(),o=[];
  for(const [c,l] of FILTRES)if(PREF.pastilles.includes(c)&&aFlag(id,c))o.push(c==="UPE2A"?"UPE2A":c==="SUIVRE"?"👁":l);
  return o.map(x=>`<span class="pastille">${x}</span>`).join("");
}

/* ---------- Écrans ---------- */
function barre(){
  const dl=S.dernierListe||"accueil",nomListe=dl.startsWith("liste/")?(FILTRES.find(f=>f[0]===dl.slice(6))||[])[1]:"";
  const retour=`<a class="btn petit" href="#accueil" data-nav="accueil" title="Retour à l'accueil (raccourci : Alt+H)" aria-label="Accueil">🏠 <span class="mot">Accueil</span></a>${S.vue!=="accueil"&&nomListe?`<a class="btn petit" href="#${dl}" data-nav="${dl}">← Liste ${esc(nomListe)}</a>`:""}`;
  const maj=S.maj?`<div class="bandeau noprint">Le document a besoin d'une petite mise à jour (nouvelles colonnes). Rien n'est supprimé. <button class="btn petit plein" data-act="maj-doc">Mettre à jour maintenant</button></div>`:"";
  const nv=S.versionEnLigne?`<div class="bandeau noprint">La version ${esc(S.versionEnLigne)} est en ligne, mais cet appareil affiche encore la ${VERSION}. <button class="btn petit plein" data-act="recharger-page">Recharger</button><br><span class="aide">Si rien ne change : ferme l'onglet ou l'appli et rouvre le document, ou vide le cache du navigateur pour xaviergougaud1-netizen.github.io.</span></div>`:"";
  const lec=ECHECS.size?`<div class="bandeau noprint">⚠ Lecture impossible : ${esc([...ECHECS].join(", "))}. Ce que tu vois peut être incomplet : n'ajoute rien. <button class="btn petit plein" data-act="recharger-page">Recharger</button></div>`:"";
  return bandeauVueEns()+maj+lec+nv+`<div class="barre noprint">${retour}<span class="titre"></span>${boutonVueEns()}
   ${PREF.pastilleRappels?(()=>{const n=rappelsBientot();return `<a class="btn petit" href="#rappels" data-nav="rappels" title="Rappels en retard ou à faire bientôt" aria-label="À faire">📋 <span class="mot">À faire</span> <span class="pastille ${n.some(enRetard)?"rouge":"orange"}">${n.length}</span></a>`})():""}
   <a class="btn petit" href="#contacts" data-nav="contacts" title="Contacts des professionnels extérieurs" aria-label="Contacts">📇 <span class="mot">Contacts</span>${estDirection()&&propositionsEnAttente().length?` <span class="pastille orange">${propositionsEnAttente().length}</span>`:""}</a>
   <button class="btn petit" id="btn-annuler" data-act="annuler" aria-label="Annuler (Ctrl+Z)" title="Annuler (Ctrl+Z)">↶ <span class="mot">Annuler</span></button>
   <a class="btn petit" href="#reglages" data-nav="reglages" aria-label="Réglages" title="Réglages">⚙ <span class="mot">Réglages</span></a></div>`;
}
/* ---------- Affichage et navigation ---------- */
async function rendre(){
  const y=window.scrollY;
  if(S.vue==="reglages"&&S.pret&&PROPRIO===true&&!ECHECS.size){try{for(const [k,l] of REGLAGES_DEFAUT){if(!(T.Reglages||[]).some(r=>r.Cle===k)){const v=REGLAGES_DEFAUT.find(x=>x[0]===k)[1];await ajouter("Reglages",{Cle:k,Valeur:v},"réglage");PILE.pop()}}await migrerPresents();await fusionnerPresents();await migrerAides();await migrerParcoursAides();await migrerPrev()}catch(e){}}
  const inconnu=S.pret&&enseignantCourant()===""&&S.vue!=="reglages";
  $("app").innerHTML=barre()+(inconnu?ecranQuiEsTu:{accueil:vueAccueil,eleve:vueEleve,reglages:vueReglages,import:vueImport,guide:vueGuide,rappels:vueRappels,tableau:vueTableau,purge:vuePurge,calendrier:vueCalendrier,passage:vuePassage,aesh:vueAesh,"aesh-pdf":vueAeshPdf,contacts:vueContacts}[S.vue])();
  majBoutonAnnuler();window.scrollTo(0,y);
}
function lireHash(){
  const h=location.hash.replace(/^#/,"").split("/");
  if(h[0]==="eleve"&&par("Eleves",+h[1])){S.vue="eleve";S.id=+h[1];S.onglet=h[2]||"resume"}
  else if(h[0]==="reglages")S.vue="reglages";else if(h[0]==="import")S.vue="import";else if(h[0]==="nouvel-eleve")S.vue="guide";else if(h[0]==="rappels")S.vue="rappels";else if(h[0]==="calendrier")S.vue="calendrier";else if(h[0]==="aesh")S.vue="aesh";else if(h[0]==="contacts")S.vue="contacts";else if(h[0]==="aesh-pdf"){S.vue="aesh-pdf";S.pdfAesh=+h[1]||0}else if(h[0]==="passage"){S.vue="passage";S.passageId=+h[1]||0}else if(h[0]==="purge"){S.vue="purge";S.purgeId=+h[1]||0}else if(h[0]==="tableau"){S.vue="tableau";S.dernierListe="liste/SUIVRE"}else S.vue="accueil";
  if(S.vue!=="guide")razGuide();
  if(S.vue!=="import")razImport(); // les données du fichier ne restent pas en mémoire
  S.filtre=(S.vue==="accueil"&&h[0]==="liste"&&FILTRES.some(f=>f[0]===h[1]))?h[1]:null;
  if(S.vue==="accueil")S.dernierListe=S.filtre?"liste/"+S.filtre:"accueil";
  S.edit=false;S.nouveauPro=false;if(S.vue!=="contacts"){S.contactNouveau=false;S.contactProp=null}
}
function aller(h){if(h==="accueil"){S.recherche="";S.filtre=null} // « Accueil » = vraie page d'accueil, recherche effacée
  history.pushState(null,"","#"+h);lireHash();window.scrollTo(0,0);rendre()}
