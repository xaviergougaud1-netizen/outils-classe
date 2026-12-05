/* Parcours élève : écrans (accueil, fiche élève, réglages) et saisie. */
const S={vue:"accueil",id:null,onglet:"resume",annee:null,recherche:"",edit:false,nouveau:false};
const OUT={ouverts:{},mem:{},freqAutre:{}};
const BLOCS={recherche:"Recherche d'un élève",listes:"Listes (PAI, MDPH…)",alertes:"Alertes",rappels:"À faire (rappels)",entretiens:"Entretiens de conflit (élèves les plus concernés)",nouveau:"Bouton « Nouvel élève »",classes:"Élèves classe par classe",archives:"Élèves radiés"};
const ALERTES_T={mdph:"Fin de notification MDPH",pai:"PAI à renouveler",ess:"ESS annuelle à programmer",suivi:"Suivi sans nouvelles",conflit:"Entretiens de conflit répétés",dossier:"Dossier de l'école d'origine à demander"};
const PREF_DEF={v:17,ordre:["recherche","listes","alertes","rappels","entretiens","nouveau","classes","archives"],masques:[],listes:["SUIVRE","PAI","MDPH","PAP","PPRE","TROUBLES"],alertes:["mdph","pai","ess","suivi","conflit","dossier"],pastilles:["SUIVRE","PAI","MDPH","PAP","PPRE"],pastilleRappels:true,rappelsFiche:true,theta:true};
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
  o.v=17;
  return o;
}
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
    case"date":return `<label class="ch">${lab}<input ${a} type="date" value="${jour(versDate(v))}"></label>`;
    case"num":return `<label class="ch">${lab}<input ${a} type="number" step="any" inputmode="decimal" value="${v==null?"":esc(v)}"></label>`;
    case"choice":return `<label class="ch">${lab}<select ${a}>${options(d.choices,v)}</select></label>`;
    case"ref":return `<label class="ch">${lab}<select ${a}>${optionsRef(d.refTable,v,d)}</select></label>`;
    case"freq":{const std=LISTES.frequence,autre=OUT.freqAutre[row.id]||(v&&!std.includes(v));
      return `<div class="ch">${lab}<select ${a}>${options([...std,"Autre (écrire)"],autre?"Autre (écrire)":(v||""))}</select>${autre?`<input data-t="${table}" data-id="${row.id}" data-c="${d.c}" data-k="text" placeholder="Écris la fréquence" value="${esc(std.includes(v)?"":v)}">`:""}</div>`}
    case"bool":return `<button type="button" class="chip" ${a} data-tog aria-pressed="${!!v}">${esc(d.label)}</button>`;
    case"seg":return `<div class="ch"><span class="lab">${esc(d.label)}</span><div class="seg">${d.choices.map(c=>`<button type="button" ${a} data-seg data-val="${esc(c)}" aria-pressed="${v===c}">${esc(c)}</button>`).join("")}</div></div>`;
    case"chips":{const l=liste(v);return `<div class="ch large"><span class="lab">${esc(d.label)}</span><div class="chips">${d.choices.map(c=>`<button type="button" class="chip" ${a} data-chip data-val="${esc(c)}" aria-pressed="${l.includes(c)}">${esc(c)}</button>`).join("")}</div></div>`}
  }
  return "";
}
const champs=(table,row,defs)=>`<div class="grille">${defs.map(d=>champ(table,row,d)).join("")}</div>`;
const SUP=(table,id,txt)=>!peutSupprimer()?"":`<button type="button" class="btn petit danger" data-sup="${table}:${id}">${txt||"Supprimer"}</button>`;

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
const F_ELEVE=[{c:"Prenom",kind:"text",label:"Prénom"},{c:"Nom",kind:"text",label:"Nom"},{c:"Naissance",kind:"date",label:"Date de naissance"},{c:"Classe",kind:"text",label:"Classe",liste:"classes"},{c:"Niveau",kind:"text",label:"Niveau"},{c:"INE",kind:"text",label:"INE"},{c:"Sexe",kind:"text",label:"Sexe"},{c:"Arrivee",kind:"date",label:"Date d'arrivée à l'école"},{c:"Ecole_origine",kind:"text",label:"École d'origine"},{c:"Dossier_origine",kind:"choice",label:"Dossier de l'école d'origine",choices:LISTES.dossier_origine}];
const F_RADIE=[{c:"Depart",kind:"date",label:"Date de radiation"},{c:"Motif_depart",kind:"choice",label:"Motif",choices:LISTES.motifs_depart},{c:"Destination",kind:"text",label:"École ou établissement d'accueil"}];
const F_RENC=[{c:"Date",kind:"date",label:"Date"},{c:"Type",kind:"choice",label:"Type",choices:LISTES.type_rencontre},{c:"Auteur",kind:"text",label:"Auteur"},{c:"Presents",kind:"text",label:"Présents"},{c:"Important",kind:"area",label:"À retenir : information importante",rows:3},{c:"Dit",kind:"area",label:"Ce qui a été dit",rows:5},{c:"Decisions",kind:"area",label:"Décisions et préconisations",rows:3},{c:"Resume",kind:"area",label:"Résumé du bilan (quelques lignes)",rows:4}];
const F_MDPH=[{c:"Nature",kind:"chips",label:"Nature de la notification",choices:LISTES.nature_mdph},{c:"Date_notification",kind:"date",label:"Notifiée le"},{c:"Debut",kind:"date",label:"Début"},{c:"Fin",kind:"date",label:"Jusqu'au"},{c:"Quotite_AESH",kind:"num",label:"Quotité AESH (h/semaine)"},{c:"AESH",kind:"ref",refTable:"AESH",label:"AESH (liste de l'école)"},{c:"Enseignant_referent",kind:"ref",refTable:"Professionnels",label:"Enseignant référent"},{c:"Note",kind:"area",label:"Note",rows:2}];
const motifsPai=()=>{const l=String(reglage("motifs_pai","")||"").split(/[;\n]/).map(x=>x.trim()).filter(Boolean);return l.length?l:LISTES.motifs_pai};
const F_PAI=[{c:"Date",kind:"date",label:"Date du PAI"},{c:"Renouvellement",kind:"date",label:"À renouveler le"},{c:"Motif",kind:"chips",label:"Motif du PAI",get choices(){return motifsPai()}},{c:"Note",kind:"area",label:"Note",rows:2}];
/* Du 1er juillet à la mi-septembre : les PAI à renouveler pour la rentrée sont signalés (dates réglables). */
function fenetrePaiRentree(t){
  const md=(k,def)=>{const [m,d]=String(reglage(k,def)||def).split("-").map(Number);return Date.UTC(t.getUTCFullYear(),(m||1)-1,d||1)};
  return {debut:md("pai_rappel_debut","07-01"),fin:md("pai_rappel_fin","09-15")};
}

/* ---------- Calculs : situation d'un élève, alertes ---------- */
function mdphActif(m,t){const d=versDate(m.Debut),f=versDate(m.Fin);return (!d||d<=t)&&(!f||f>=t)}
function parcoursAnnee(id,an){return deEleve("Parcours",id).find(p=>p.Annee===an)}
function alertes(){
  const t=aujourdhui(),A=[],ids=T.Eleves.filter(present).map(e=>e.id);
  const mMdph=reglageNb("alerte_mdph_mois",6),mPai=reglageNb("alerte_pai_mois",2),mEss=reglageNb("alerte_ess_mois",12),mSuivi=reglageNb("alerte_suivi_mois",3);
  for(const id of ids){
    const ms=deEleve("MDPH",id),vivantes=ms.filter(m=>!versDate(m.Fin)||versDate(m.Fin)>=t);
    for(const m of ms){const f=versDate(m.Fin);if(!f)continue;
      if(f<t&&!vivantes.length)A.push({k:"mdph",n:0,e:id,txt:`Notification MDPH échue le ${fr(m.Fin)}`});
      else if(f>=t&&f<=plusMois(t,mMdph)&&!ms.some(x=>x!==m&&(!versDate(x.Fin)||versDate(x.Fin)>f)))A.push({k:"mdph",n:1,e:id,txt:`Notification MDPH jusqu'au ${fr(m.Fin)} : penser au renouvellement`})}
    const pai=deEleve("PAI",id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
    const fen=fenetrePaiRentree(t),enJuillet=t.getTime()>=fen.debut&&t.getTime()<=fen.fin;
    if(pai&&enJuillet&&!pai.Renouvellement)A.push({k:"pai",n:1,e:id,txt:"PAI : date de renouvellement à fixer pour la rentrée"});
    else if(pai&&pai.Renouvellement){const r=versDate(pai.Renouvellement);if(r<t)A.push({k:"pai",n:0,e:id,txt:`PAI à renouveler (échu le ${fr(pai.Renouvellement)})`});else if(enJuillet&&r.getTime()<=fen.fin)A.push({k:"pai",n:1,e:id,txt:`PAI à renouveler pour la rentrée (avant le ${fr(pai.Renouvellement)})`});else if(r<=plusMois(t,mPai))A.push({k:"pai",n:1,e:id,txt:`PAI à renouveler avant le ${fr(pai.Renouvellement)}`})}
    const p=parcoursAnnee(id,anneeScolaire());
    if(ms.some(m=>mdphActif(m,t))||(p&&p.PPS)){
      const dern=deEleve("Rencontres",id).filter(r=>r.Type==="ESS").map(r=>versDate(r.Date)).filter(Boolean).sort((a,b)=>b-a)[0];
      if(!dern||dern<plusMois(t,-mEss))A.push({k:"ess",n:1,e:id,txt:`ESS annuelle à programmer (dernière : ${dern?fr(dern.getTime()/1000):"aucune"})`});
    }
    for(const s of deEleve("Suivis",id)){const d=versDate(s.Date_preconisation);
      if((s.Etat==="Préconisé"||s.Etat==="Demandé")&&d&&d<=plusMois(t,-mSuivi)){A.push({k:"suivi",n:1,e:id,txt:`Suivi ${nomSuivi(s)?"("+nomSuivi(s)+") ":""}préconisé le ${fr(s.Date_preconisation)} : pas de nouvelles ?`})}}
  }
  for(const id of ids){if(par("Eleves",id).Dossier_origine==="À demander")A.push({k:"dossier",n:1,e:id,txt:"Dossier de l'école d'origine à demander"})}
  const seuil=reglageNb("conflit_seuil",3),an0=anneeScolaire();
  if(seuil>0)for(const id of ids){const c=entretiensEleve(id,an0);if(c.agresseur>=seuil)A.push({k:"conflit",n:1,e:id,txt:`${c.agresseur} entretiens de conflit comme agresseur cette année`})}
  return A.sort((a,b)=>a.n-b.n);
}
const FILTRES=[["SUIVRE","👁 À suivre"],["PAI","PAI"],["MDPH","MDPH"],["PPS","PPS"],["PAP","PAP"],["PPRE","PPRE"],["UPE2A","Allophones"],["TROUBLES","Troubles (bilan)"]];
function aFlag(id,f){
  if(f==="MDPH")return deEleve("MDPH",id).some(m=>mdphActif(m,aujourdhui()));
  if(f==="SUIVRE")return !!(par("Eleves",id)||{}).A_suivre;
  if(f==="TROUBLES")return deEleve("Suivis",id).some(s=>liste(s.Troubles).length);
  const p=parcoursAnnee(id,anneeScolaire());
  if(f==="PAI")return !!(p&&p.PAI)||deEleve("PAI",id).length>0;
  return !!(p&&p[f]);
}
function detailFiltre(id,f){
  const t=aujourdhui();
  if(f==="SUIVRE"){const e=par("Eleves",id),pr=prochainRappel(id);return [e.Motif_suivi,pr?`rappel : ${pr.Texte||""} (${libelleEcheance(pr)})`:""].filter(Boolean).join(" · ")}
  if(f==="MDPH")return deEleve("MDPH",id).filter(m=>mdphActif(m,t)).map(m=>`${liste(m.Nature).join(", ")||"Notification"}${m.Fin?` jusqu'au ${fr(m.Fin)}`:""}${m.Quotite_AESH?` · AESH ${m.Quotite_AESH} h/sem.`:""}`).join(" ; ");
  if(f==="TROUBLES")return [...new Set(deEleve("Suivis",id).flatMap(s=>liste(s.Troubles)))].join(", ");
  if(f==="PAI"){const p=deEleve("PAI",id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];return p&&p.Renouvellement?`à renouveler le ${fr(p.Renouvellement)}`:""}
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
  return maj+`<div class="barre noprint">${retour}<span class="titre"></span>
   ${PREF.pastilleRappels?(()=>{const n=rappelsBientot();return `<a class="btn petit" href="#rappels" data-nav="rappels" title="Rappels en retard ou à faire bientôt" aria-label="À faire">📋 <span class="mot">À faire</span> <span class="pastille ${n.some(enRetard)?"rouge":"orange"}">${n.length}</span></a>`})():""}
   <button class="btn petit" id="btn-annuler" data-act="annuler" aria-label="Annuler (Ctrl+Z)" title="Annuler (Ctrl+Z)">↶ <span class="mot">Annuler</span></button>
   <a class="btn petit" href="#reglages" data-nav="reglages" aria-label="Réglages" title="Réglages">⚙ <span class="mot">Réglages</span></a></div>`;
}
/* Une petite pastille par classe, sous la recherche : toucher affiche les élèves de la classe, retoucher les masque. */
function pastillesClasses(){
  const pr=T.Eleves.filter(present),cl={};pr.forEach(e=>{const c=e.Classe||"Sans classe";cl[c]=(cl[c]||0)+1});
  const ks=Object.keys(cl).sort((a,b)=>a.localeCompare(b,"fr"));
  return ks.length?`<div class="chips noprint" style="margin-top:8px">${ks.map(c=>`<button type="button" class="chip" data-classe="${esc(c)}" aria-pressed="${S.classe===c}">${esc(c)} <b>${cl[c]}</b></button>`).join("")}</div>`:"";
}
function vueAccueil(){
  const q=norm(S.recherche),pres=T.Eleves.filter(present),vis=k=>!PREF.masques.includes(k),classes=[...new Set(T.Eleves.map(e=>e.Classe).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"fr"));
  const ligne=e=>`<a class="eleve" href="#eleve/${e.id}" data-nav="eleve/${e.id}"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")}${e.Statut==="Archivé"?" · radié":""}</span><span class="pastilles">${pastilles(e.id)}</span></a>`;
  const B={
    recherche:()=>`<div class="carte"><div class="ligne-recherche"><input id="recherche" type="search" placeholder="Chercher un élève (nom ou prénom)" value="${esc(S.recherche)}" aria-label="Chercher un élève">${vis("nouveau")?`<button class="btn plein" data-act="nouveau">+ Nouvel élève</button>`:""}<a class="btn" href="#aesh" data-nav="aesh">👥 AESH</a></div>${pastillesClasses()}</div>`,
    listes:()=>`<div class="carte noprint"><span class="lab">Voir la liste des élèves avec :</span><div class="chips" style="margin-top:6px">${FILTRES.filter(f=>PREF.listes.includes(f[0])).map(([k,l])=>`<button type="button" class="chip" data-filtre="${k}" aria-pressed="${S.filtre===k}">${l} <b>${pres.filter(e=>aFlag(e.id,k)).length}</b></button>`).join("")}</div></div>`,
    alertes:()=>{const A=alertes().filter(a=>PREF.alertes.includes(a.k));return `<details class="carte alertes" ${A.length?"open":""}><summary>Alertes <span class="pastille ${A.some(a=>a.n===0)?"rouge":"orange"}">${A.length}</span></summary>${A.length?A.map(a=>`<a class="alerte n${a.n}" href="#eleve/${a.e}" data-nav="eleve/${a.e}"><b>${esc(nomEleve(par("Eleves",a.e)))}</b> ${esc(a.txt)}</a>`).join(""):`<p class="aide">Rien à signaler. Les délais se règlent dans ⚙ Réglages.</p>`}</details>`},
    rappels:()=>blocRappelsAccueil(),
    entretiens:()=>{const an=anneeScolaire(),seuil=reglageNb("conflit_seuil",3),L=pres.map(e=>({e,n:entretiensEleve(e.id,an).conflits,ag:entretiensEleve(e.id,an).agresseur})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n||nomEleve(a.e).localeCompare(nomEleve(b.e),"fr")).slice(0,8);
      return L.length?`<details class="carte"><summary>Entretiens de conflit ${an} <span class="aide">élèves les plus concernés</span></summary>${L.map(x=>`<a class="eleve" href="#eleve/${x.e.id}/entretiens" data-nav="eleve/${x.e.id}/entretiens"><b>${esc(nomEleve(x.e))}</b><span class="aide">${esc(x.e.Classe||"")}</span><span class="pastille ${seuil>0&&x.ag>=seuil?"orange":""}">${x.n} conflit${x.n>1?"s":""}${x.ag?` · ${x.ag} comme agresseur`:""}</span></a>`).join("")}</details>`:""},
    nouveau:()=>vis("recherche")?"":`<div class="carte"><button class="btn plein" data-act="nouveau">+ Nouvel élève</button></div>`,
    classes:()=>{
      if(!pres.length)return `<div class="carte"><p class="aide">Aucun élève pour l'instant. Ajoute-en un (fictif tant que le DPD n'a pas répondu), ou importe la liste d'ONDE.</p></div>`;
      const c=S.classe,L=c?pres.filter(e=>(e.Classe||"Sans classe")===c).sort((a,b)=>nomEleve(a).localeCompare(nomEleve(b),"fr")):[];
      return c&&L.length?`<div class="carte"><h2>${esc(c)} · ${L.length} élève${L.length>1?"s":""}</h2>${L.map(e=>`<div class="ligne-sup">${ligne(e)}${peutSupprimer()?`<a class="btn petit danger noprint" href="#purge/${e.id}" data-nav="purge/${e.id}" title="Supprimer le dossier de ${esc(nomEleve(e))}" aria-label="Supprimer le dossier de ${esc(nomEleve(e))}">🗑</a>`:""}</div>`).join("")}
        ${c!=="Sans classe"&&peutSupprimer()?`<div class="noprint" style="margin-top:10px"><button class="btn petit danger" data-classe-sup="${esc(c)}">Supprimer la classe « ${esc(c)} »…</button><p class="aide" style="margin:4px 0 0">Les ${L.length} élève${L.length>1?"s":""} passent « Sans classe » ; aucun dossier n'est effacé. Ctrl+Z annule.</p></div>`:""}</div>`:""},
    archives:()=>{const arch=T.Eleves.filter(e=>!present(e));if(!arch.length)return "";const lim=plusMois(aujourdhui(),-reglageNb("archivage_mois",12));
      return `<details class="carte"><summary>Élèves radiés <span class="aide">${arch.length}</span></summary>${arch.map(e=>`${ligne(e)}${versDate(e.Depart)&&versDate(e.Depart)<lim?`<p class="msg">Parti(e) le ${fr(e.Depart)} : suppression proposée (plus de ${reglageNb("archivage_mois",12)} mois).</p>`:""}`).join("")}<div class="actions noprint" style="margin-top:8px"><a class="btn petit" href="#purge" data-nav="purge">Aide à la suppression</a></div></details>`}
  };
  const liste=`<datalist id="classes">${classes.map(c=>`<option value="${esc(c)}">`).join("")}</datalist>`;
  if(q&&vis("recherche")){
    const L=T.Eleves.filter(e=>norm(nomEleve(e)).includes(q)||norm((e.Nom||"")+" "+(e.Prenom||"")).includes(q)).sort((a,b)=>nomEleve(a).localeCompare(nomEleve(b),"fr"));
    return B.recherche()+`<div class="carte"><h2>${L.length} résultat${L.length>1?"s":""}</h2>${L.map(ligne).join("")||`<p class="aide">Personne ne correspond.</p>`}</div>`;
  }
  if(S.filtre){
    const L=pres.filter(e=>aFlag(e.id,S.filtre)).sort((a,b)=>(a.Classe||"").localeCompare(b.Classe||"","fr")||nomEleve(a).localeCompare(nomEleve(b),"fr")),nom=(FILTRES.find(f=>f[0]===S.filtre)||[])[1];
    return `<div class="carte noprint"><a class="btn petit" href="#accueil" data-nav="accueil">← Retour à l'accueil</a>${S.filtre==="SUIVRE"?` <a class="btn petit plein" href="#tableau" data-nav="tableau">Voir en tableau</a>`:""}</div>`+(vis("listes")?B.listes():"")+`<div class="carte"><h2>${nom} · ${L.length} élève${L.length>1?"s":""}</h2>${L.map(e=>`<a class="eleve" href="#eleve/${e.id}" data-nav="eleve/${e.id}"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")}</span><span class="aide" style="flex-basis:100%">${esc(detailFiltre(e.id,S.filtre))}</span></a>`).join("")||`<p class="aide">Personne pour l'instant.</p>`}</div>`;
  }
  return ordreBlocs().filter(vis).map(k=>B[k]()).join("")+liste;
}
function contact(pr){if(!pr)return "";return `<span class="aide">${esc(pr.Type||"")}${pr.Telephone?` · <a href="tel:${esc(pr.Telephone.replace(/\s/g,""))}">${esc(pr.Telephone)}</a>`:""}${pr.Mail?` · <a href="mailto:${esc(pr.Mail)}">${esc(pr.Mail)}</a>`:""}</span>`}
const ONGLETS=[["resume","Résumé"],["parcours","Parcours"],["suivis","Suivi extérieur"],["rencontres","RDV parents"],["entretiens","Entretiens élève"],["mdph","MDPH et PAI"]];
function vueEleve(){
  const e=par("Eleves",S.id);if(!e)return `<div class="carte"><p>Élève introuvable.</p></div>`;
  let h=`<div class="carte"><div class="entete-eleve"><div><h2 style="margin:0">${esc(nomEleve(e))}</h2><span class="aide">${esc(e.Classe||"Sans classe")}${e.Naissance?` · né(e) le ${fr(e.Naissance)} (${age(e.Naissance)})`:""}${e.Arrivee?` · arrivé(e) le ${fr(e.Arrivee)}${e.Ecole_origine?" de "+esc(e.Ecole_origine):""}`:""}${e.Statut==="Archivé"?` · radié${e.Depart?" le "+fr(e.Depart):""}${e.Motif_depart?" ("+esc(e.Motif_depart)+")":""}`:""}</span></div>
   ${(()=>{const m=[["Naissance","date de naissance"],["Classe","classe"],["INE","INE"],["Niveau","niveau"]].filter(([k])=>!e[k]).map(x=>x[1]);return m.length&&present(e)?`<p class="aide noprint" style="flex-basis:100%">À compléter : ${m.join(", ")}.</p>`:""})()}
   <div class="noprint actions"><button class="btn petit" data-act="modifier">${S.edit?"Fermer":"Modifier"}</button>${champ("Eleves",e,{c:"A_suivre",kind:"bool",label:"👁 À suivre"})}
    <details class="menu-plus"><summary class="btn petit" title="Imprimer, fiche de passage, supprimer…" aria-label="Plus d'actions">⋯</summary><div class="menu-liste"><button class="btn petit" data-act="imprimer">🖨 Imprimer la fiche</button><a class="btn petit" href="#passage/${e.id}" data-nav="passage/${e.id}">📄 Fiche de passage</a>${peutSupprimer()?`<a class="btn petit danger" href="#purge/${e.id}" data-nav="purge/${e.id}">🗑 Supprimer l'élève</a>`:""}</div></details></div></div>
   ${S.edit?`<div class="noprint">${champs("Eleves",e,F_ELEVE)}${present(e)?"":`<h3 style="margin-top:10px">Radiation</h3>${champs("Eleves",e,F_RADIE)}`}<div class="actions" style="margin-top:8px">${present(e)?`<button class="btn petit" data-act="archiver">Radier (l'élève quitte l'école)</button>`:`<button class="btn petit" data-act="reactiver">Réactiver (l'élève est de retour)</button>`}${peutSupprimer()?`<a class="btn petit danger" href="#purge/${e.id}" data-nav="purge/${e.id}">Effacer tout le dossier (droit d'effacement)…</a>`:""}</div></div>`:""}${suivreEleve(e)}</div>
   <div class="onglets noprint" role="tablist">${ONGLETS.map(([k,l])=>`<button role="tab" data-onglet="${k}" aria-selected="${S.onglet===k}">${l}</button>`).join("")}</div>`;
  return h+({resume:ongletResume,parcours:ongletParcours,suivis:ongletSuivis,rencontres:ongletRencontres,entretiens:ongletEntretiens,mdph:ongletMdph})[S.onglet](e)+`<datalist id="classes">${[...new Set(T.Eleves.map(x=>x.Classe).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join("")}</datalist>`;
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
function ligneSuivi(s){
  const bil=s.Bilan_date?`<br><span class="aide">Bilan du ${fr(s.Bilan_date)}${liste(s.Troubles).length?" : "+esc(liste(s.Troubles).join(", ")):""}</span>`:"",fic=(liste(s.CR).length?" 📎":"")+(s.Lien?" 🔗":"");
  const pr=par("Professionnels",s.Professionnel);
  return `<p style="margin:0 0 8px"><b>${esc(nomSuivi(s)||"Suivi à préciser")}</b>${fic} · ${esc(s.Etat||"")}${s.Etat==="Préconisé"?` le ${fr(s.Date_preconisation)}`:s.Debut?` depuis le ${fr(s.Debut)}`:""}${s.Frequence?` · ${esc(s.Frequence)}`:""}${s.Fin&&(s.Etat==="Terminé"||s.Etat==="Arrêté")?` · ${s.Etat.toLowerCase()} le ${fr(s.Fin)}`:""}${pr?`<br>${contact(pr)}`:""}${s.Note?`<br><span class="aide">${esc(s.Note)}</span>`:""}${bil}</p>`;
}
/* Dernier entretien avec l'élève (conflit, confidence…) : date, type, suites. Les notes restent dans l'onglet Entretiens et ne s'impriment pas avec la fiche. */
function carteDernierEntretien(e){
  const L=(T.Entretiens||[]).filter(r=>r.Eleve===e.id).sort((a,b)=>(b.Date||0)-(a.Date||0)),r=L[0],an=anneeScolaire(),c=entretiensEleve(e.id,an);
  if(!r&&c.total)return `<div class="carte noprint"><h3>Entretiens avec l'élève</h3><p style="margin:0">Cité(e) dans ${c.cites.length} conflit${c.cites.length>1?"s":""} d'autres élèves cette année.</p>${blocCompteurs(c)}<p class="noprint" style="margin:6px 0 0"><a href="#" data-onglet="entretiens">Voir les entretiens</a></p></div>`;
  if(!r)return `<div class="carte noprint"><h3>Entretiens avec l'élève</h3><p class="aide">Aucun entretien avec l'élève noté. <a href="#" data-onglet="entretiens">En noter un</a></p></div>`;
  const noms=participantsDe(r),j=Math.max(0,Math.round((aujourdhui().getTime()/1000-r.Date)/86400)),suites=liste(r.Suites_cases);
  return `<div class="carte noprint"><h3>Entretiens avec l'élève</h3><p style="margin:0">Dernier : <b>${fr(r.Date)}</b> <span class="aide">(${j===0?"aujourd'hui":j===1?"hier":"il y a "+j+" jours"})</span> · ${esc(r.Type||"Entretien")}${r.Role?` · ${esc(e.Prenom||"l'élève")} : <b>${esc(r.Role.toLowerCase())}</b>`:""}${r.Auteur?` · noté par ${esc(r.Auteur)}`:""}</p>
   ${noms.length?`<p style="margin:6px 0 0">Avec ${noms.map(p=>{const x=par("Eleves",p.eleve);return x?`<a href="#eleve/${x.id}" data-nav="eleve/${x.id}">${esc(nomEleve(x))}</a>${p.role?` (${esc(p.role.toLowerCase())})`:""}`:""}).filter(Boolean).join(", ")}</p>`:""}
   ${suites.length||r.Suites?`<p style="margin:6px 0 0"><b>Suites</b> ${suites.map(x=>`<span class="pastille">${esc(x)}</span>`).join(" ")}${r.Suites?`<br>${esc(r.Suites).replace(/\n/g,"<br>")}`:""}</p>`:""}
   <details class="sous" data-mem="cpt${e.id}" ${OUT.mem["cpt"+e.id]?"open":""}><summary>${c.total} entretien${c.total>1?"s":""} cette année${c.conflits?` dont ${c.conflits} de conflit`:""} : compteurs</summary>${blocCompteurs(c)}</details>
   <p class="noprint" style="margin:6px 0 0"><a href="#" data-onglet="entretiens">Voir les entretiens</a></p></div>`;
}
function ongletResume(e){
  const an=anneeScolaire(),p=parcoursAnnee(e.id,an),t=aujourdhui();
  let h=`<div class="carte"><h3>Dernière réunion ou RDV parents</h3>`;
  const r=deEleve("Rencontres",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
  if(r){
    h+=`<p><b>${fr(r.Date)}</b> · ${esc(r.Type||"Rencontre")}${r.Auteur?` · noté par ${esc(r.Auteur)}`:""}${r.Presents?`<br><span class="aide">Présents : ${esc(r.Presents)}</span>`:""}</p>`
     +(r.Important?`<div class="important"><b>À retenir</b><br>${esc(r.Important).replace(/\n/g,"<br>")}</div>`:"")
     +(r.Decisions?`<p><b>Décisions et préconisations</b><br>${esc(r.Decisions).replace(/\n/g,"<br>")}</p>`:"")
     +(r.Resume?`<p><b>Résumé du bilan</b><br>${esc(r.Resume).replace(/\n/g,"<br>")}</p>`:"")
     +(!r.Important&&!r.Decisions&&!r.Resume?`<p class="aide">Rien de rempli pour cette réunion.</p>`:"")
     +`<p class="noprint"><a href="#" data-onglet="rencontres">Voir tous les RDV parents et réunions</a></p>`;
  }else h+=`<p class="aide">Aucune réunion ou RDV parents noté. <a href="#" data-onglet="rencontres">En noter un</a></p>`;
  h+=`</div>`;
  h+=carteDernierEntretien(e);
  const pre=preconisations(e.id);
  if(pre.length)h+=`<div class="carte"><h3>Préconisations en cours</h3><ul style="margin:0;padding-left:20px">${pre.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`;
  const su=deEleve("Suivis",e.id),vivants=su.filter(s=>s.Etat!=="Terminé"&&s.Etat!=="Arrêté"),finis=su.filter(s=>s.Etat==="Terminé"||s.Etat==="Arrêté");
  h+=`<div class="carte"><h3>Suivi extérieur</h3>${vivants.map(ligneSuivi).join("")||`<p class="aide">Aucun suivi extérieur en cours.</p>`}${finis.length?`<details class="sous"><summary>Suivis extérieurs terminés ou arrêtés (${finis.length})</summary>${finis.map(ligneSuivi).join("")}</details>`:""}</div>`;
  const ms=deEleve("MDPH",e.id).sort((a,b)=>(b.Debut||0)-(a.Debut||0)),pai=deEleve("PAI",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0))[0];
  if(ms.length||pai){h+=`<div class="carte"><h3>MDPH et PAI</h3>`+ms.map(m=>`<p style="margin:0 0 8px">${badgeMdph(m,t)} ${liste(m.Nature).map(esc).join(", ")||"Notification"}${m.Fin?` jusqu'au <b>${fr(m.Fin)}</b>`:""}${m.Quotite_AESH?` · AESH <b>${esc(m.Quotite_AESH)} h/semaine</b>`:""}${m.AESH&&par("AESH",m.AESH)?` (${esc(nomAesh(par("AESH",m.AESH)))})`:m.Nom_AESH?` (${esc(m.Nom_AESH)})`:""}</p>`).join("")+(pai?`<p style="margin:0">PAI du ${fr(pai.Date)}${pai.Renouvellement?`, à renouveler le <b>${fr(pai.Renouvellement)}</b>`:""}</p>`:"")+`</div>`}
  h+=sectionRappelsEleve(e);
  const ce=entretiensEleve(e.id,an);
  h+=`<div class="carte"><h3>Cette année · ${an}</h3>`;
  if(p){
    const flags=GROUPES.flatMap(g=>g.f).filter(f=>f.kind==="bool"&&p[f.c]).map(f=>`<span class="pastille">${esc(f.label)}</span>`).join(" ");
    h+=`<p>${p.Travail?`Travail <b>${esc(p.Travail)}</b>/4`:""}${p.Travail&&p.Comportement?" · ":""}${p.Comportement?`comportement <b>${esc(p.Comportement)}</b>/4`:""}</p>${flags?`<p class="pastilles" style="margin-left:0;flex-wrap:wrap">${flags}</p>`:""}
     ${liste(p.Amenagements).length?`<p><b>Aménagements :</b> ${liste(p.Amenagements).map(esc).join(", ")}</p>`:""}${p.Points_appui?`<p><b>Points d'appui :</b> ${esc(p.Points_appui)}</p>`:""}`;
  }else h+=`<p class="aide">Pas encore de parcours pour cette année. <a href="#" data-onglet="parcours">Le créer</a></p>`;
  return h+`</div>`;
}
function badgeMdph(m,t){const f=versDate(m.Fin);if(f&&f<t)return `<span class="pastille rouge">échue</span>`;if(f&&f<=plusMois(t,reglageNb("alerte_mdph_mois",6)))return `<span class="pastille orange">bientôt échue</span>`;return `<span class="pastille ok">en cours</span>`}
/* Le bilan ortho réalisé se note une seule fois : « Bilan effectué » dans le suivi extérieur. */
function bilanOrtho(id){return deEleve("Suivis",id).filter(s=>/orthophon/i.test(s.Type||"")&&s.Bilan_date).sort((a,b)=>b.Bilan_date-a.Bilan_date)[0]}
function infoBilanOrtho(p){const b=bilanOrtho(p.Eleve);
  return `<p class="aide" style="margin:8px 0 0">${b?`✓ <b>Bilan ortho réalisé le ${fr(b.Bilan_date)}</b>${liste(b.Troubles).length?" : "+esc(liste(b.Troubles).join(", ")):""}`:p.Bilan_ortho_realise?"✓ <b>Bilan ortho réalisé</b>":"Bilan ortho réalisé : à noter"} <a href="#" data-onglet="suivis">dans Suivi extérieur</a>.</p>`}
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
function typesSuivi(cur){const vus=new Set(),o=[];for(const t of [...LISTES.types_suivi_base,...T.Professionnels.map(p=>p.Type).filter(Boolean),cur]){if(!t)continue;const k=norm(t);if(!vus.has(k)){vus.add(k);o.push(t)}}return o.sort((a,b)=>a.localeCompare(b,"fr"))}
function carteSuivi(s){
  const pr=par("Professionnels",s.Professionnel),etat=s.Etat||"",L=s.Type?T.Professionnels.filter(p=>norm(p.Type)===norm(s.Type)):[];
  const defs=[{c:"Type",kind:"choice",label:"Type de suivi",choices:typesSuivi(s.Type)}];
  if(s.Type){if(L.length||s.Professionnel)defs.push({c:"Professionnel",kind:"ref",refTable:"Professionnels",type:s.Type,label:"Nom (liste de l'annuaire)"});else defs.push({c:"Nom_libre",kind:"text",label:"Nom (pas dans l'annuaire)"})}
  defs.push({c:"Etat",kind:"choice",label:"État",choices:LISTES.etat_suivi.includes(etat)||!etat?LISTES.etat_suivi:[...LISTES.etat_suivi,etat]},{c:"Date_preconisation",kind:"date",label:"Préconisé le"});
  if(["En cours","Terminé","Arrêté"].includes(etat))defs.push({c:"Debut",kind:"date",label:"Début"});
  if(etat==="Terminé"||etat==="Arrêté")defs.push({c:"Fin",kind:"date",label:etat==="Arrêté"?"Arrêté le":"Terminé le"});
  defs.push({c:"Frequence",kind:"freq",label:"Fréquence"},{c:"Note",kind:"area",label:"Note",rows:2});
  return `<div class="carte"><div class="entete-eleve"><b>${esc(nomSuivi(s)||"Suivi")}</b>${contact(pr)}</div>${champs("Suivis",s,defs)}${blocBilan(s)}${blocFichiers(s)}${modelesRappel(s)}<div class="noprint">${SUP("Suivis",s.id)}</div></div>`;
}
/* Bilan : un bouton, puis la date et les troubles à cocher (liste commune, réglable, complétable sur place). */
function blocBilan(s){
  if(!s.Bilan_date)return `<div class="noprint" style="margin-top:8px"><button type="button" class="btn petit plein" data-bilan="${s.id}">✓ Bilan effectué</button></div>`;
  const L=troublesListe(),autres=liste(s.Troubles).filter(t=>!L.includes(t));
  return `<div class="sous-bloc" style="margin-top:10px;padding-top:8px;border-top:1px solid #e3e3e3"><h4 style="margin:0 0 6px">Bilan</h4>
   ${champ("Suivis",s,{c:"Bilan_date",kind:"date",label:"Bilan effectué le"})}
   ${(()=>{const coches=liste(s.Troubles);if(!coches.length&&OUT.mem["tr"+s.id]!==false)OUT.mem["tr"+s.id]=true;const ouvert=!coches.length||OUT.mem["tr"+s.id];
     if(!ouvert)return `<div class="ch large"><span class="lab">Troubles identifiés</span><div class="chips">${coches.map(t=>`<span class="pastille">${esc(t)}</span>`).join(" ")} <button type="button" class="btn petit noprint" data-tr-ouvrir="${s.id}">Modifier les troubles</button></div></div>`;
     return champ("Suivis",s,{c:"Troubles",kind:"chips",label:"Troubles identifiés",get choices(){return [...L,...autres]}})+`<div class="noprint" style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><input data-trouble-txt="${s.id}" placeholder="Autre trouble…" style="flex:1;min-width:180px"><button type="button" class="btn petit" data-trouble-add="${s.id}" title="Ajoute ce trouble à la liste de l'école et le coche ici">+ Ajouter à la liste</button>${coches.length?`<button type="button" class="btn petit plein" data-tr-fermer="${s.id}">Terminé</button>`:""}</div>`})()}</div>`;
}
function blocFichiers(s){
  const ok=/^https?:\/\//i.test(String(s.Lien||"").trim()),lien=ok||s.Lien||OUT.mem["ln"+s.id];
  return `<div class="ch large" style="margin-top:8px"><span class="lab">Fichiers (compte rendu, bilan)</span><div class="pj">${puces("Suivis",s,"CR")}${ok?`<a class="btn petit" href="${esc(s.Lien.trim())}" target="_blank" rel="noopener">🔗 Ouvrir le lien</a>`:""}</div>
   ${zoneDepot("Suivis",s,"CR")}
   ${lien?champ("Suivis",s,{c:"Lien",kind:"text",type:"url",label:"Lien vers le fichier (Nuage, ENT…)"}):`<button type="button" class="lien-aide noprint" data-ln-ouvrir="${s.id}">+ Mettre plutôt un lien (Nuage, ENT…)</button>`}
   ${S.aidePJ==="s"+s.id?aidePJ({...s,Date:s.Bilan_date||s.Date_preconisation},"Suivis","Compte rendu (fichier)"):""}</div>`;
}
/* Emploi du temps d'une AESH : créneaux par jour, heures prévues par élève comparées aux heures notifiées. */
function edtAesh(a,L){
  const J=joursEcole(),C=(T.Creneaux||[]).filter(c=>c.AESH===a.id),tri=(x,y)=>(minutes(x.Debut)||0)-(minutes(y.Debut)||0);
  const eleves=[...new Map([...L.map(m=>par("Eleves",m.Eleve)),...C.map(c=>par("Eleves",c.Eleve))].filter(Boolean).map(e=>[e.id,e])).values()];
  const cel=c=>{const e=par("Eleves",c.Eleve);return `<div class="cren"><b>${esc(c.Debut||"?")}–${esc(c.Fin||"?")}</b> ${esc(e?nomEleve(e):"?")}${c.Note?`<br><span class="aide">${esc(c.Note)}</span>`:""}${peutSupprimer()?` <button type="button" class="lien-sup noprint" data-cren-sup="${c.id}" title="Retirer ce créneau">✕</button>`:""}</div>`};
  const total=C.reduce((x,c)=>x+dureeH(c),0);
  const bilan=L.map(m=>{const e=par("Eleves",m.Eleve),h=C.filter(c=>c.Eleve===m.Eleve).reduce((x,c)=>x+dureeH(c),0),n=+m.Quotite_AESH||0;return `<span class="pastille ${n&&Math.abs(h-n)>0.01?"orange":""}">${esc(nomEleve(e))} : ${+h.toFixed(2)} h prévues${n?" / "+n+" h notifiées":""}</span>`}).join(" ");
  return `<h4 style="margin:12px 0 6px">Emploi du temps <span class="aide">${+total.toFixed(2)} h par semaine${a.Quotite?" / "+esc(a.Quotite)+" h de travail":""}</span></h4>
   <div class="edt-wrap"><table class="edt"><tr>${J.map(j=>`<th>${esc(j)}</th>`).join("")}</tr><tr>${J.map(j=>`<td>${C.filter(c=>c.Jour===j).sort(tri).map(cel).join("")||'<span class="aide">—</span>'}</td>`).join("")}</tr></table></div>
   ${bilan?`<p style="margin:6px 0">${bilan}</p>`:""}
   <div class="noprint ajout-cren"><select data-cren-jour="${a.id}">${J.map(j=>`<option>${esc(j)}</option>`).join("")}</select>
    <input data-cren-debut="${a.id}" type="time" step="300" aria-label="Début"> <span>à</span> <input data-cren-fin="${a.id}" type="time" step="300" aria-label="Fin">
    <select data-cren-eleve="${a.id}"><option value="">Élève…</option>${eleves.map(e=>`<option value="${e.id}">${esc(nomEleve(e))}</option>`).join("")}<optgroup label="Autres élèves">${T.Eleves.filter(e=>present(e)&&!eleves.some(x=>x.id===e.id)).sort((x,y)=>nomEleve(x).localeCompare(nomEleve(y),"fr")).map(e=>`<option value="${e.id}">${esc(nomEleve(e))} · ${esc(e.Classe||"")}</option>`).join("")}</optgroup></select>
    <button type="button" class="btn petit plein" data-cren-add="${a.id}">+ Créneau</button>
    <button type="button" class="btn petit" data-aesh-print="${a.id}">Imprimer son emploi du temps</button></div>`;
}
/* Page AESH : qui accompagne qui, heures notifiées par élève et temps de travail de chaque AESH. */
function vueAesh(){
  const t=aujourdhui(),A=(T.AESH||[]).slice().sort((a,b)=>nomAesh(a).localeCompare(nomAesh(b),"fr"));
  const actives=(T.MDPH||[]).filter(m=>mdphActif(m,t)&&present(par("Eleves",m.Eleve)||{Statut:"Archivé"}));
  const besoin=m=>(+m.Quotite_AESH>0)||liste(m.Nature).some(n=>/AESH/i.test(n));
  const sans=actives.filter(m=>besoin(m)&&!(m.AESH&&par("AESH",m.AESH)));
  const ligneE=m=>{const e=par("Eleves",m.Eleve);return `<a class="eleve" href="#eleve/${e.id}/mdph" data-nav="eleve/${e.id}/mdph"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")}${m.Quotite_AESH?` · ${esc(m.Quotite_AESH)} h/sem.`:""}${liste(m.Nature).length?` · ${esc(liste(m.Nature).join(", "))}`:""}</span></a>`};
  let h=`<div class="carte"><h2>AESH de l'école</h2><p class="aide">Chaque AESH avec les élèves qu'elle accompagne (notifications MDPH en cours). On choisit l'AESH d'un élève dans son onglet « MDPH et PAI ».</p><button class="btn plein noprint" data-aesh-add="1">+ Ajouter une AESH</button> <button class="btn noprint" data-act="imprimer">Imprimer</button></div>`;
  if(sans.length&&!S.aeshSeul)h+=`<div class="carte"><h3>Élèves avec une AESH notifiée, sans AESH attribuée <span class="pastille orange">${sans.length}</span></h3>${sans.map(ligneE).join("")}</div>`;
  if(!A.length)h+=`<div class="carte"><p class="aide">Aucune AESH dans la liste.</p></div>`;
  for(const a of A){
    if(S.aeshSeul&&S.aeshSeul!==a.id)continue;
    const L=actives.filter(m=>m.AESH===a.id),heures=L.reduce((x,m)=>x+(+m.Quotite_AESH||0),0),ouvert=!!OUT.mem["ae"+a.id];
    h+=`<details class="carte" data-mem="ae${a.id}" ${ouvert?"open":""}><summary><b>${esc(nomAesh(a))}</b> <span class="aide">${L.length} élève${L.length>1?"s":""} · ${heures} h notifiées${a.Quotite?` · ${esc(a.Quotite)} h de travail`:""}</span>${a.Quotite&&heures>+a.Quotite?` <span class="pastille orange">plus d'heures notifiées que de temps de travail</span>`:""}</summary>
     ${L.map(ligneE).join("")||`<p class="aide">Aucun élève attribué.</p>`}
     ${edtAesh(a,L)}
     <div class="noprint" style="margin-top:8px">${champs("AESH",a,[{c:"Prenom",kind:"text",label:"Prénom"},{c:"Nom",kind:"text",label:"Nom"},{c:"Quotite",kind:"num",label:"Temps de travail (h/semaine)"},{c:"Note",kind:"area",rows:2,label:"Note (emploi du temps, contact…)"}])}${SUP("AESH",a.id)}</div></details>`;
  }
  return h;
}
function ongletSuivis(e){
  const L=deEleve("Suivis",e.id).sort((a,b)=>(b.Date_preconisation||0)-(a.Date_preconisation||0));
  let h=`<div class="carte noprint"><button class="btn plein" data-nv-toggle="suivis">+ Ajouter un suivi extérieur</button> <button class="btn" data-act="nouveau-pro">+ Nouveau professionnel dans l'annuaire</button>${S.nouveauPro?formPro():""}${tuilesNouveau("suivis")}</div>`;
  if(!L.length)h+=`<div class="carte"><p class="aide">Aucun suivi extérieur noté.</p></div>`;
  return h+L.map(carteSuivi).join("");
}
function formPro(){return `<form class="grille" data-form="pro" style="margin-top:10px"><label class="ch"><span class="lab">Type (orthophoniste, CMP…)</span><input name="Type" list="types" required></label><label class="ch"><span class="lab">Nom</span><input name="Nom" required></label><label class="ch"><span class="lab">Téléphone</span><input name="Telephone" type="tel"></label><label class="ch"><span class="lab">Mail</span><input name="Mail" type="email"></label><div class="ch large"><button class="btn plein" type="submit">Ajouter à l'annuaire</button></div></form><datalist id="types">${[...new Set(T.Professionnels.map(r=>r.Type).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join("")}</datalist>`}
function carteRencontre(r,e){
  const an=anneeScolaire(versDate(r.Date)||undefined),p=parcoursAnnee(e.id,an),ouvert=!!OUT.mem["r"+r.id];
  const parcours=p?`<details class="sous" data-mem="rp${r.id}" ${OUT.mem["rp"+r.id]?"open":""}><summary>Parcours ${an} : mêmes cases que l'onglet Parcours, à remplir au fil de la rencontre</summary>${blocParcours(p,"rg"+r.id+"-",true)}</details>`:`<div class="noprint" style="margin-top:8px"><button class="btn petit" data-act="creer-parcours-an" data-an="${an}">Créer le parcours ${an} pour le remplir ici</button></div>`;
  return `<details class="carte" data-mem="r${r.id}" ${ouvert?"open":""}><summary>${fr(r.Date)} · ${esc(r.Type||"Rencontre")} <span class="aide">${esc(r.Auteur||"")}</span></summary>${champs("Rencontres",r,F_RENC)}
   <div class="ch large" style="margin-top:8px"><span class="lab">Compte rendu joint</span><div class="pj">${puces("Rencontres",r,"CR")||`<span class="aide">Aucun</span>`}</div>
   ${zoneDepot("Rencontres",r,"CR")}${S.aidePJ===r.id?aidePJ(r):""}</div>${parcours}<div class="noprint" style="margin-top:8px">${SUP("Rencontres",r.id)}</div></details>`;
}
function ongletRencontres(e){
  const L=deEleve("Rencontres",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0));
  let h=`<div class="carte noprint"><button class="btn plein" data-nv-toggle="rencontres">+ Nouveau RDV parents ou réunion</button>${tuilesNouveau("rencontres")}<p class="aide">Entretien avec les parents, équipe éducative ou ESS : date, ce qui a été dit, décisions, résumé du bilan, compte rendu joint. Touche une rencontre pour l'ouvrir.</p></div>`;
  if(!L.length)h+=`<div class="carte"><p class="aide">Aucun RDV parents ou réunion noté.</p></div>`;
  return h+L.map(r=>carteRencontre(r,e)).join("");
}
/* Pièces jointes : puces qui ouvrent le fichier (✕ pour le directeur) et zone de dépôt (glisser, choisir ou photographier). */
function puces(t,r,c){return liste(r[c]).map(id=>`<span class="puce-pj"><a class="btn petit" href="#" data-pj="${id}">📎 ${esc(ATT[id]||"fichier "+id)}</a>${peutSupprimer()?`<button type="button" class="lien-sup noprint" data-pj-retirer="${t}:${r.id}:${c}:${id}" title="Retirer ce fichier">✕</button>`:""}</span>`).join("")}
function zoneDepot(t,r,c,photo){
  const k=`${t}:${r.id}:${c}`,enCours=S.envoiPJ===k;
  return `<label class="depot noprint ${enCours?"envoi":""}" data-depot="${k}"><input type="file" data-fichier="${k}" accept="application/pdf,image/*" multiple hidden>
   <span>${enCours?"⏳ Envoi en cours…":`📥 <b>Glisse un fichier ici</b> ou touche pour le choisir${photo?" (ou prendre une photo)":""}`}</span><span class="aide">PDF ou image, ${TAILLE_MAX_PJ} Mo au plus</span></label>
   <button type="button" class="lien-aide noprint" ${t==="Suivis"?`data-pj-suivi="${r.id}"`:`data-act="aide-pj" data-id="${r.id}"`}>Ça ne marche pas ? Joindre par Grist</button>`;
}
function aidePJ(r,table="Rencontres",col="Compte rendu joint"){return `<div class="aidepj noprint"><p><b>Pour joindre un fichier (3 gestes) :</b></p><ol><li>Dans le menu de gauche de Grist, ouvre <b>Données source</b>, puis la table <b>${table}</b>.</li><li>Trouve la ligne du <b>${fr(r.Date)}</b> (${esc(nomEleve(par("Eleves",r.Eleve)))}) et dépose ton fichier dans la colonne <b>${col}</b>.</li><li>Reviens ici et touche <b>Actualiser</b>.</li></ol><button class="btn petit plein" data-act="actualiser">Actualiser</button></div>`}
const F_ENT=[{c:"Date",kind:"date",label:"Date"},{c:"Type",kind:"choice",label:"Type",choices:LISTES.types_entretien},{c:"Auteur",kind:"text",label:"Auteur"}];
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
  const T1=kind==="rencontres"?LISTES.type_rencontre:kind==="entretiens"?LISTES.types_entretien:TUILES_SUIVI;
  const autres=kind==="suivis"?typesSuivi("").filter(t=>!TUILES_SUIVI.some(x=>norm(x)===norm(t))):[];
  return `<div class="tuiles-types"><span class="aide" style="flex-basis:100%">Choisis le type :</span>${T1.map(t=>`<button type="button" class="chip tuile-type" data-nouveau="${kind}" data-val="${esc(t)}">${esc(t)}</button>`).join("")}
   ${kind==="suivis"?`<select data-nouveau-autre="suivis" class="tuile-type"><option value="">Autre…</option>${autres.map(t=>`<option>${esc(t)}</option>`).join("")}<option value="__libre">Autre (à préciser dans la fiche)</option></select>`:""}</div>`;
}
function carteEntretien(r,e){
  const noms=nomsParticipants(r),p=periodeDe(r.Date),ouvert=!!OUT.mem["e"+r.id],suites=liste(r.Suites_cases);
  return `<details class="carte" data-mem="e${r.id}" ${ouvert?"open":""}><summary>${fr(r.Date)} · ${esc(r.Type||"Entretien")}${r.Role?` · ${esc(r.Role.toLowerCase())}`:""}${p?` · P${p}`:""}${noms.length?` · avec ${esc(noms.join(", "))}`:""}${suites.length?` · ${esc(suites.join(", ").toLowerCase())}`:""}${liste(r.Fiche).length?" · 📎":""} <span class="aide">${esc(r.Auteur||"")}</span></summary>${champs("Entretiens",r,F_ENT)}
   ${champ("Entretiens",r,{c:"Role",kind:"seg",label:`Rôle de ${e.Prenom||"l'élève"} dans la situation`,get choices(){return rolesConflit()}})}
   ${blocParticipants(r)}
   ${champ("Entretiens",r,{c:"Note",kind:"area",rows:5,label:"Ce qui a été dit (reste factuel et bref)"})}
   ${champ("Entretiens",r,{c:"Suites_cases",kind:"chips",label:"Suites données",get choices(){return suitesEntretien()}})}
   ${champ("Entretiens",r,{c:"Suites",kind:"area",rows:2,label:"Précisions sur les suites (vigilance, accord de la famille…)"})}
   <div class="ch large" style="margin-top:8px"><span class="lab">Fiche de réflexion</span><div class="pj">${puces("Entretiens",r,"Fiche")||`<span class="aide">Aucune</span>`}</div>
   ${zoneDepot("Entretiens",r,"Fiche",true)}${S.aidePJ===r.id?aidePJ(r,"Entretiens","Fiche de réflexion"):""}</div>
   <div class="noprint" style="margin-top:8px">${SUP("Entretiens",r.id)}</div></details>`;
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
  const t=aujourdhui(),M=deEleve("MDPH",e.id).sort((a,b)=>(b.Debut||0)-(a.Debut||0)),P=deEleve("PAI",e.id).sort((a,b)=>(b.Date||0)-(a.Date||0));
  return `<div class="carte noprint"><button class="btn plein" data-act="ajout-mdph">+ Notification MDPH</button> <button class="btn" data-act="ajout-pai">+ PAI</button></div>`
   +(()=>{const C=(T.Creneaux||[]).filter(c=>c.Eleve===e.id);if(!C.length)return "";const J=joursEcole(),tot=C.reduce((x,c)=>x+dureeH(c),0);
      return `<div class="carte"><h3>Accompagnement AESH prévu <span class="aide">${+tot.toFixed(2)} h par semaine</span></h3>${J.map(j=>{const L=C.filter(c=>c.Jour===j).sort((x,y)=>(minutes(x.Debut)||0)-(minutes(y.Debut)||0));return L.length?`<p style="margin:0 0 4px"><b>${esc(j)}</b> : ${L.map(c=>`${esc(c.Debut)}–${esc(c.Fin)} avec ${esc(nomAesh(par("AESH",c.AESH))||"?")}`).join(" · ")}</p>`:""}).join("")}<p class="aide noprint" style="margin:4px 0 0"><a href="#aesh" data-nav="aesh">Modifier dans la page AESH</a></p></div>`})()
   +M.map(m=>`<div class="carte"><h3>Notification MDPH ${badgeMdph(m,t)}</h3>${champs("MDPH",m,m.Nom_AESH?[...F_MDPH,{c:"Nom_AESH",kind:"text",label:"Nom de l'AESH (ancienne saisie)"}]:F_MDPH)}<p class="aide noprint" style="margin:6px 0 0">${(T.AESH||[]).length?"":"Aucune AESH dans la liste. "}<a href="#aesh" data-nav="aesh">${(T.AESH||[]).length?"Voir les AESH de l'école":"Ajouter les AESH de l'école"}</a></p><div class="noprint">${SUP("MDPH",m.id)}</div></div>`).join("")
   +P.map(p=>`<div class="carte"><h3>PAI</h3>${champs("PAI",p,F_PAI)}<div class="noprint actions"><button type="button" class="btn petit" data-pai-rentree="${p.id}" title="Met la date de renouvellement au 1er septembre de la prochaine rentrée">À renouveler à la rentrée prochaine</button>${SUP("PAI",p.id)}</div></div>`).join("")
   +(M.length||P.length?"":`<div class="carte"><p class="aide">Rien de noté.</p></div>`);
}

const REG=[["alerte_mdph_mois","Fin de notification MDPH : prévenir … mois avant"],["alerte_ess_mois","ESS annuelle : prévenir après … mois sans ESS"],["alerte_pai_mois","PAI : prévenir … mois avant le renouvellement"],["alerte_suivi_mois","Suivi demandé : prévenir après … mois sans nouvelles"],["archivage_mois","Élève parti : proposer la suppression après … mois"],["conflit_seuil","Entretiens de conflit comme agresseur : prévenir à partir de … par année (0 = jamais)"],["roles_conflit","Rôles proposés dans un conflit (séparés par des ;)","text"],["suites_entretien","Suites proposées après un entretien (séparées par des ;)","text"],["troubles","Troubles proposés après un bilan (séparés par des ;)","text"],["jours_ecole","Jours d'école pour l'emploi du temps des AESH (séparés par des ;)","text"],["periode_P2","P2 commence le (mois-jour, ex. 11-02)","text"],["periode_P3","P3 commence le (mois-jour, ex. 01-04)","text"],["periode_P4","P4 commence le (mois-jour, ex. 03-08)","text"],["periode_P5","P5 commence le (mois-jour, ex. 05-03)","text"],["annee_fin","Fin de l'année scolaire (mois-jour, ex. 07-04)","text"],["motifs_pai","Motifs de PAI proposés (séparés par des ;)","text"],["pai_rappel_debut","Alerte PAI de la rentrée : à partir du (mois-jour, ex. 07-01)","text"],["pai_rappel_fin","… et jusqu'au (mois-jour, ex. 09-15)","text"],["rappel_jours","Rappels : compter « bientôt » dans … jours (compteur de la barre)"],["rappel_modeles","Modèles de rappel d'un suivi, séparés par « ; » ({type} = suivi, {pro} = professionnel)","text"]];
function section(id,titre,corps,ouvert){const o=OUT.ouverts[id];return `<details class="carte" data-sec="${id}" ${(o===undefined?ouvert:o)?"open":""}><summary>${titre}</summary>${corps}</details>`}
function vueReglages(){
  const reg=cles=>REG.filter(([k])=>cles.includes(k)).map(([k,l,ty])=>{const r=(T.Reglages||[]).find(x=>x.Cle===k);return r?champ("Reglages",r,{c:"Valeur",kind:"text",type:ty==="text"?"text":"number",label:l}):""}).join("");
  const LISTES_R=["troubles","roles_conflit","suites_entretien","motifs_pai","jours_ecole","rappel_modeles"],CAL_R=["periode_P2","periode_P3","periode_P4","periode_P5","annee_fin"];
  const ALERTES_R=REG.map(x=>x[0]).filter(k=>!LISTES_R.includes(k)&&!CAL_R.includes(k));
  return `<div class="carte noprint"><button class="btn petit" data-act="tout-deplier">Tout déplier</button> <button class="btn petit" data-act="tout-replier">Tout replier</button></div>`
  +section("listes","Listes proposées (troubles, rôles, suites, PAI…)",`<p class="aide">Une valeur par élément, séparées par « ; ». Ces listes sont communes à toute l'équipe.</p><div class="grille">${reg(LISTES_R)}</div>`,true)
  +section("alertes","Alertes et délais",`<div class="grille">${reg(ALERTES_R)}</div>`)
  +section("periodes","Périodes de l'année",`<div class="grille">${reg(CAL_R)}</div>`)
  +section("accueil","Page d'accueil",`<p class="aide">Change l'ordre des blocs avec ↑ ↓ et masque ce que tu n'utilises pas. <b>Rien n'est supprimé</b> : les données restent dans le document. Ce réglage est <b>commun à toute l'équipe</b> : si tu le changes, tes collègues voient le même accueil.</p>
    <div>${ordreBlocs().map((k,i,o)=>`<div class="ligne-bloc"><button type="button" class="chip" data-pref="bloc:${k}" aria-pressed="${!PREF.masques.includes(k)}">${BLOCS[k]}</button><button type="button" class="btn petit" data-pref="haut:${k}" aria-label="Monter" ${i===0?"disabled":""}>↑</button><button type="button" class="btn petit" data-pref="bas:${k}" aria-label="Descendre" ${i===o.length-1?"disabled":""}>↓</button></div>`).join("")}</div>
    <h3 style="margin-top:12px">Listes proposées</h3><div class="chips">${FILTRES.map(([k,l])=>`<button type="button" class="chip" data-pref="liste:${k}" aria-pressed="${PREF.listes.includes(k)}">${l}</button>`).join("")}</div>
    <h3 style="margin-top:12px">Alertes affichées</h3><div class="chips">${Object.keys(ALERTES_T).map(k=>`<button type="button" class="chip" data-pref="alerte:${k}" aria-pressed="${PREF.alertes.includes(k)}">${ALERTES_T[k]}</button>`).join("")}</div>
    <h3 style="margin-top:12px">Pastilles sur chaque élève</h3><div class="chips">${FILTRES.map(([k,l])=>`<button type="button" class="chip" data-pref="pastille:${k}" aria-pressed="${PREF.pastilles.includes(k)}">${l}</button>`).join("")}</div>
    <h3 style="margin-top:12px">Rappels et suivi</h3><div class="chips"><button type="button" class="chip" data-pref="opt:pastilleRappels" aria-pressed="${PREF.pastilleRappels}">Compteur « À faire » dans la barre</button><button type="button" class="chip" data-pref="opt:rappelsFiche" aria-pressed="${PREF.rappelsFiche}">Section « À faire » sur la fiche</button><button type="button" class="chip" data-pref="opt:theta" aria-pressed="${PREF.theta}">Bouton ➕ Thêta</button></div>
    <p style="margin-top:12px"><button type="button" class="btn petit" data-pref="reset:x">Remettre l'affichage de départ</button></p>`,true)
  +`<h3 class="noprint" style="margin:18px 4px 6px;color:#567">Avancé</h3>`
  +section("droits","Droits de suppression",`<p>Droits détectés : <b>${PROPRIO===true?"propriétaire du document":"éditeur"}</b>. ${peutSupprimer()?"Les boutons de suppression (🗑, « Supprimer… ») sont affichés.":"Les boutons de suppression sont masqués : seul le directeur, propriétaire du document, supprime."}</p>
    <label class="ch"><input type="checkbox" data-forcer-suppr ${forcerSuppr()?"checked":""}> Toujours afficher les boutons de suppression sur cet appareil <span class="aide">(si la détection se trompe ; Grist refusera quand même aux éditeurs)</span></label>`)
  +section("import","Élèves : importer depuis ONDE",`<p class="aide">Ajoute les nouveaux élèves, met à jour les classes à la rentrée, propose de radier ceux qui sont partis et crée le parcours de l'année. Le fichier est lu dans ton navigateur : rien ne passe par un autre service.</p><a class="btn plein" href="#import" data-nav="import">Importer un fichier ONDE</a>`,false)
  +section("install","Installation du document",`<p class="aide">Crée les tables et listes qui manquent. Ne supprime rien et ne remplace rien.</p><div id="etat-tables" class="aide"></div><button class="btn plein" data-act="installer">Installer / compléter le document</button><pre id="journal" hidden></pre>`,false)
  +section("apropos","À propos",`<p class="aide">Version ${VERSION}. Les données sont dans ton document Grist, hébergé par l'État. Cette page publique ne contient aucune donnée d'élève.</p><p class="aide">Ctrl+Z annule la dernière modification. Tant que le DPD de l'académie n'a pas répondu : élèves fictifs seulement.</p>`,false);
}

/* ---------- Affichage et navigation ---------- */
async function rendre(){
  const y=window.scrollY;
  if(S.vue==="reglages"&&S.pret){for(const [k,l] of REGLAGES_DEFAUT){if(!(T.Reglages||[]).some(r=>r.Cle===k)){const v=REGLAGES_DEFAUT.find(x=>x[0]===k)[1];await ajouter("Reglages",{Cle:k,Valeur:v},"réglage");PILE.pop()}}}
  $("app").innerHTML=barre()+({accueil:vueAccueil,eleve:vueEleve,reglages:vueReglages,import:vueImport,guide:vueGuide,rappels:vueRappels,tableau:vueTableau,purge:vuePurge,calendrier:vueCalendrier,passage:vuePassage,aesh:vueAesh})[S.vue]();
  majBoutonAnnuler();window.scrollTo(0,y);
}
function lireHash(){
  const h=location.hash.replace(/^#/,"").split("/");
  if(h[0]==="eleve"&&par("Eleves",+h[1])){S.vue="eleve";S.id=+h[1];S.onglet=h[2]||"resume"}
  else if(h[0]==="reglages")S.vue="reglages";else if(h[0]==="import")S.vue="import";else if(h[0]==="nouvel-eleve")S.vue="guide";else if(h[0]==="rappels")S.vue="rappels";else if(h[0]==="calendrier")S.vue="calendrier";else if(h[0]==="aesh")S.vue="aesh";else if(h[0]==="passage"){S.vue="passage";S.passageId=+h[1]||0}else if(h[0]==="purge"){S.vue="purge";S.purgeId=+h[1]||0}else if(h[0]==="tableau"){S.vue="tableau";S.dernierListe="liste/SUIVRE"}else S.vue="accueil";
  if(S.vue!=="guide")razGuide();
  if(S.vue!=="import")razImport(); // les données du fichier ne restent pas en mémoire
  S.filtre=(S.vue==="accueil"&&h[0]==="liste"&&FILTRES.some(f=>f[0]===h[1]))?h[1]:null;
  if(S.vue==="accueil")S.dernierListe=S.filtre?"liste/"+S.filtre:"accueil";
  S.edit=false;S.nouveauPro=false;
}
function aller(h){if(h==="accueil"){S.recherche="";S.filtre=null} // « Accueil » = vraie page d'accueil, recherche effacée
  history.pushState(null,"","#"+h);lireHash();window.scrollTo(0,0);rendre()}
