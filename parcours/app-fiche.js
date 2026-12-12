/* Création par cases (RDV parents, entretiens, suivis extérieurs) et élèves concernés par un entretien avec leur rôle. */
async function creerAvecType(kind,val){
  const id0=S.id;
  if(kind==="rencontres"){const id=await ajouter("Rencontres",{Eleve:id0,Date:aujSec(),Type:val,Presents_cases:["L",...presentsParDefaut(par("Eleves",id0))]},"rencontre");OUT.mem["r"+id]=true;OUT.mem["edr"+id]=true}
  else if(kind==="entretiens"){const id=await ajouter("Entretiens",{Eleve:id0,Date:aujSec(),Type:val},"entretien");OUT.mem["e"+id]=true;OUT.mem["ede"+id]=true}
  else if(kind==="suivis"){const id=await ajouter("Suivis",{Eleve:id0,Type:val==="__libre"?"":val,Etat:"En cours"},"suivi extérieur");OUT.mem["s"+id]=true;OUT.mem["eds"+id]=true}
  S.nouveau=null;rendre();
}
async function roleParticipant(cle,role){
  if(/^L/.test(cle)){ // ancien « autre élève » : on le transforme en ligne de la table Participants
    const [rid,eid]=cle.slice(1).split("-").map(Number),r=par("Entretiens",rid);
    await ajouter("Participants",{Entretien:rid,Eleve:eid,Role:role},"rôle d'un élève concerné");
    await modifier("Entretiens",rid,"Autre_eleve",0,"ancien lien");
  }else{
    const p=par("Participants",+cle);await modifier("Participants",+cle,"Role",p.Role===role?"":role,"rôle d'un élève concerné");
  }
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-nv-toggle],[data-nouveau],[data-part-role],[data-part-del]");if(!b)return;
  try{
    if(b.dataset.nvToggle){S.nouveau=S.nouveau===b.dataset.nvToggle?null:b.dataset.nvToggle;return rendre()}
    if(b.dataset.nouveau)return await creerAvecType(b.dataset.nouveau,b.dataset.val);
    if(b.dataset.partRole){const [cle,role]=b.dataset.partRole.split("|");await roleParticipant(cle,role);return rendre()}
    if(b.dataset.partDel){const cle=b.dataset.partDel;
      if(/^L/.test(cle)){const [rid]=cle.slice(1).split("-").map(Number);await modifier("Entretiens",rid,"Autre_eleve",0,"élève retiré de l'entretien")}
      else await supprimer("Participants",+cle,"élève retiré de l'entretien");
      return rendre()}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
document.addEventListener("change",async ev=>{
  const s=ev.target.closest("[data-part-add],[data-nouveau-autre]");if(!s||!s.value)return;
  try{
    if(s.dataset.partAdd){const rid=+s.dataset.partAdd;await ajouter("Participants",{Entretien:rid,Eleve:+s.value,Role:""},"élève ajouté à l'entretien");OUT.mem["e"+rid]=true;return rendre()}
    if(s.dataset.nouveauAutre)return await creerAvecType(s.dataset.nouveauAutre,s.value);
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Pastilles de classes de l'accueil : une classe à la fois, la même touche la referme. */
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-classe]");if(!b)return;
  S.classe=S.classe===b.dataset.classe?null:b.dataset.classe;rendre();
});

/* Supprimer une classe : elle n'existe que par l'étiquette des élèves, donc ils passent « Sans classe » (aucun dossier effacé, annulable). */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-classe-sup]");if(!b)return;
  const c=b.dataset.classeSup;if(!confirmer(b,"Oui, supprimer la classe"))return;
  try{
    const L=T.Eleves.filter(e=>e.Classe===c);if(!L.length)return;
    const ids=L.map(e=>e.id);
    await envoyer([["BulkUpdateRecord","Eleves",ids,{Classe:ids.map(()=>"")}]]);
    ids.forEach(i=>majLocal("Eleves",i,"Classe",""));
    PILE.push({label:"suppression de la classe "+c,undo:async()=>{await envoyer([["BulkUpdateRecord","Eleves",ids,{Classe:ids.map(i=>c)}]]);ids.forEach(i=>majLocal("Eleves",i,"Classe",c))}});
    majBoutonAnnuler();S.classe=null;toast("Classe « "+c+" » supprimée ; "+ids.length+" élève(s) sans classe");rendre();
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

document.addEventListener("change",ev=>{
  const c=ev.target.closest("[data-forcer-suppr]");if(!c)return;
  try{localStorage.setItem("parcours-forcer-suppr",c.checked?"1":"0")}catch(e){}
  rendre();
});

/* 0.17 : bilan d'un suivi extérieur, troubles ajoutés à la liste, fichier joint, AESH. */
async function ajouterTrouble(sid,txt){
  txt=txt.trim();if(!txt)return toast("Écris d'abord le trouble");
  const L=troublesListe();
  if(!L.some(t=>norm(t)===norm(txt))){
    const r=(T.Reglages||[]).find(x=>x.Cle==="troubles"),val=[...L,txt].join("; ");
    try{if(r)await modifier("Reglages",r.id,"Valeur",val,"liste des troubles");else await ajouter("Reglages",{Cle:"troubles",Valeur:val},"liste des troubles")}
    catch(e){toast("Ajouté à ce suivi ; la liste commune des troubles est modifiable par la direction seulement")}
  }
  const s=par("Suivis",sid),cur=liste(s.Troubles),nom=troublesListe().find(t=>norm(t)===norm(txt))||txt;
  if(!cur.includes(nom))await modifier("Suivis",sid,"Troubles",["L",...cur,nom],"trouble coché");
  toast("✓ « "+nom+" » ajouté");rendre();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-bilan],[data-trouble-add],[data-pj-suivi],[data-aesh-add]");if(!b)return;
  try{
    if(b.dataset.bilan){
      const s=par("Suivis",+b.dataset.bilan),d=aujourdhuiSec();
      await modifier("Suivis",s.id,"Bilan_date",d,"bilan effectué");
      if(/orthophon/i.test(s.Type||"")){const p=parcoursAnnee(s.Eleve,anneeScolaire());if(p&&!p.Bilan_ortho_realise)await modifier("Parcours",p.id,"Bilan_ortho_realise",true,"bilan ortho réalisé")}
      toast("✓ Bilan noté : coche les troubles identifiés");return rendre();
    }
    if(b.dataset.troubleAdd){const i=document.querySelector(`[data-trouble-txt="${b.dataset.troubleAdd}"]`);return await ajouterTrouble(+b.dataset.troubleAdd,i?i.value:"")}
    if(b.dataset.pjSuivi){const k="s"+b.dataset.pjSuivi;S.aidePJ=S.aidePJ===k?null:k;return rendre()}
    if(b.dataset.aeshAdd){const id=await ajouter("AESH",{Prenom:"",Nom:""},"nouvelle AESH");OUT.mem["ae"+id]=true;rendre();const i=document.querySelector(`[data-t=AESH][data-id="${id}"][data-c=Prenom]`);if(i)i.focus();return}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
document.addEventListener("keydown",ev=>{
  const i=ev.target.closest&&ev.target.closest("[data-trouble-txt]");if(!i||ev.key!=="Enter")return;
  ev.preventDefault();ajouterTrouble(+i.dataset.troubleTxt,i.value).catch(e=>toast("⚠ "+(e&&e.message||e)));
});


/* Dépôt de fichiers : glisser-déposer sur la zone, ou choix (et photo sur téléphone). */
async function deposer(k,fichiers){
  const [t,id,c]=k.split(":");if(!fichiers||!fichiers.length)return;
  S.envoiPJ=k;rendre();
  try{const n=await envoyerPJ(t,+id,c,fichiers);toast(`✓ ${n} fichier${n>1?"s":""} joint${n>1?"s":""}`)}
  catch(e){toast("⚠ Fichier non joint : "+(e&&e.message||e))}
  S.envoiPJ=null;rendre();
}
document.addEventListener("change",ev=>{const i=ev.target.closest("[data-fichier]");if(i)deposer(i.dataset.fichier,i.files)});
for(const tp of ["dragenter","dragover"])document.addEventListener(tp,ev=>{const z=ev.target.closest&&ev.target.closest("[data-depot]");if(!z)return;ev.preventDefault();z.classList.add("survol")});
document.addEventListener("dragleave",ev=>{const z=ev.target.closest&&ev.target.closest("[data-depot]");if(z)z.classList.remove("survol")});
document.addEventListener("drop",ev=>{const z=ev.target.closest&&ev.target.closest("[data-depot]");if(!z)return;ev.preventDefault();z.classList.remove("survol");deposer(z.dataset.depot,ev.dataTransfer&&ev.dataTransfer.files)});
/* Glisser un fichier ailleurs dans la page ne doit pas l'ouvrir à la place du widget. */
window.addEventListener("dragover",ev=>ev.preventDefault());window.addEventListener("drop",ev=>ev.preventDefault());
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-pj-retirer]");if(!b)return;
  if(!confirmer(b,"Retirer ?"))return;
  const [t,id,c,pj]=b.dataset.pjRetirer.split(":"),r=par(t,+id);
  try{await modifier(t,+id,c,["L",...liste(r[c]).filter(x=>x!==+pj)],"fichier retiré");toast("Fichier retiré de la fiche (↶ Annuler)");rendre()}
  catch(e){toast("⚠ "+(e&&e.message||e));await recharger()}
});

document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-tr-ouvrir],[data-tr-fermer]");if(!b)return;
  if(b.dataset.trOuvrir)OUT.mem["tr"+b.dataset.trOuvrir]=true;else OUT.mem["tr"+b.dataset.trFermer]=false;rendre();
});

document.addEventListener("click",ev=>{const b=ev.target.closest("[data-ln-ouvrir]");if(!b)return;OUT.mem["ln"+b.dataset.lnOuvrir]=true;rendre();const i=document.querySelector(`[data-t=Suivis][data-id="${b.dataset.lnOuvrir}"][data-c=Lien]`);if(i)i.focus()});
/* Menu ⋯ de la fiche : se ferme quand on touche ailleurs. */
document.addEventListener("click",ev=>{for(const m of document.querySelectorAll(".menu-plus[open]"))if(!m.contains(ev.target))m.open=false});

/* Commentaires rapides du Résumé. */
async function ajouterNote(eid){
  const t=document.getElementById("note-txt"),d=document.getElementById("note-date"),txt=(t&&t.value||"").trim();
  if(!txt){if(t)t.focus();return toast("Écris d'abord la note")}
  if(d&&d.value&&isoSaisie(d.value)===null)return toast("⚠ Date illisible : écris jj/mm/aaaa");const jour=d&&d.value?enSecondes(d.value):aujourdhuiSec();
  const imp=!!(document.getElementById("note-imp")||{}).checked;
  await ajouter("Notes",{Eleve:+eid,Date:jour,Texte:txt,Important:imp},"note");
  toast("✓ Note enregistrée");rendre();const n=document.getElementById("note-txt");if(n)n.focus();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-note-ajout],[data-note-ouvrir],[data-note-fermer]");if(!b)return;
  try{
    if(b.dataset.noteAjout)return await ajouterNote(b.dataset.noteAjout);
    if(b.dataset.noteOuvrir){OUT.mem["n"+b.dataset.noteOuvrir]=true;return rendre()}
    if(b.dataset.noteFermer){OUT.mem["n"+b.dataset.noteFermer]=false;return rendre()}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
document.addEventListener("keydown",ev=>{
  if(ev.target.id!=="note-txt"||ev.key!=="Enter"||!(ev.ctrlKey||ev.metaKey))return;
  ev.preventDefault();const b=document.querySelector("[data-note-ajout]");if(b)ajouterNote(b.dataset.noteAjout).catch(e=>toast("⚠ "+(e&&e.message||e)));
});

/* Un professionnel présent à une réunion : son suivi extérieur est créé (« En cours ») s'il n'existe pas, et son nom renseigné s'il manquait. */
async function suiviDepuisPresent(r,role,nom){
  const ts=TYPE_SUIVI_PRECO(role);if(!ts)return;
  const pro=nom?(T.Professionnels||[]).find(p=>p.Nom===nom&&racineSuivi(p.Type)===racineSuivi(ts)):null;
  const s=deEleve("Suivis",r.Eleve).find(x=>racineSuivi(x.Type)===racineSuivi(ts)&&!/terminé|arrêté/i.test(x.Etat||""));
  if(!s){await ajouter("Suivis",{Eleve:r.Eleve,Type:ts,Etat:"En cours",Professionnel:pro?pro.id:0,Note:`Présent(e) en ${typeCourt(r)} le ${fr(r.Date)}`},"suivi extérieur");toast(`✓ Suivi « ${ts} » ajouté dans Suivi extérieur`)}
  else if(pro&&!s.Professionnel){await modifier("Suivis",s.id,"Professionnel",pro.id,"professionnel du suivi");toast(`✓ ${nom} indiqué dans le suivi`)}
}
/* Depuis le Résumé ou un suivi : ouvrir directement la réunion ou l'entretien. */
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-voir]");if(!b)return;
  const [onglet,id]=b.dataset.voir.split("|");
  if(onglet==="suivis"){const s=par("Suivis",+id);if(!s)return;aller(`eleve/${s.Eleve}/suivis`);
    setTimeout(()=>{const d=document.querySelector(`[data-ancre="s${id}"]`);if(d){const c=d.closest(".carte");c.scrollIntoView({behavior:"smooth",block:"start"});c.classList.add("eclair");setTimeout(()=>c.classList.remove("eclair"),1600)}},80);return}
  const pre=onglet==="rencontres"?"r":"e",x=par(onglet==="rencontres"?"Rencontres":"Entretiens",+id);if(!x)return;
  OUT.mem[pre+id]=true;if(onglet==="entretiens")S.anneeEnt=anneeScolaire(versDate(x.Date)||undefined);
  aller(`eleve/${x.Eleve}/${onglet==="rencontres"&&estEss(x)?"mdph":onglet}`);
  setTimeout(()=>{const d=document.querySelector(`[data-mem="${pre}${id}"]`);if(d)d.scrollIntoView({behavior:"smooth",block:"start"})},80);
});
/* Réunions : présents à cocher, « Autre », réglages des champs affichés. */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-presence],[data-presence-off],[data-presence-autre],[data-pres-qui],[data-pres-qui-annuler],[data-pres-nouveau-ok],[data-aut-ajouter]");if(!b)return;
  try{
    if(b.dataset.presQuiAnnuler){S.presChoix=null;return rendre()}
    if(b.dataset.presNouveauOk){
      const inp=document.querySelector("[data-pres-nouveau]"),nom=inp?inp.value.trim():"";if(!nom||!S.presChoix)return toast("Écris d'abord le nom");
      const [id,...rest]=S.presChoix.split("|"),role=rest.join("|"),r=par("Rencontres",+id),cur=liste(r.Presents_cases);
      let nomFinal=nom,msg="";
      if(!/^(enseignant|atsem)$/.test(norm(role))){
        if(norm(role)==="aesh"){const ex=(T.AESH||[]).find(a=>norm(nomAesh(a))===norm(nom));if(!ex){await creerRef("AESH","",nom);msg=" ajoutée à la liste des AESH"}else nomFinal=nomAesh(ex)}
        else{const t=await trouverOuCreerPro(role,nom);nomFinal=t.pro.Nom||nom;if(t.cree)msg=" ajouté(e) à l'annuaire"}
      }
      S.presChoix=null;const val=role+SEP_PRES+nomFinal;
      if(!cur.includes(val))await modifier("Rencontres",+id,"Presents_cases",["L",...cur,val],"présents");
      await suiviDepuisPresent(r,role,nomFinal);if(msg)toast("✓ "+nomFinal+msg);return rendre()}
    if(b.dataset.autAjouter){
      const id=b.dataset.autAjouter,r=par("Rencontres",+id),f=document.querySelector(`[data-aut-fonction="${id}"]`),n=document.querySelector(`[data-aut-nom="${id}"]`);
      const fonc=f?f.value.trim():"",nom=n?n.value.trim():"";if(!fonc)return toast("Écris d'abord la fonction");
      const cur=liste(r.Presents_cases);let nomFinal=nom,msg="";
      if(nom){const t=await trouverOuCreerPro(fonc,nom);nomFinal=t.pro.Nom||nom;if(t.cree)msg=" ajouté(e) à l'annuaire"}
      const val=nomFinal?fonc+SEP_PRES+nomFinal:fonc;
      if(cur.includes(val))return toast("Déjà dans les présents");
      await modifier("Rencontres",+id,"Presents_cases",["L",...cur,val],"présents");
      await suiviDepuisPresent(r,fonc,nomFinal);try{proposerTypePresent(fonc)}catch(e){}
      if(msg)toast("✓ "+nomFinal+msg);return rendre()}
    if(b.dataset.presQui!=null&&S.presChoix){const [id,...rest]=S.presChoix.split("|"),p=rest.join("|"),r=par("Rencontres",+id),cur=liste(r.Presents_cases);
      S.presChoix=null;await modifier("Rencontres",+id,"Presents_cases",["L",...cur,b.dataset.presQui?p+SEP_PRES+b.dataset.presQui:p],"présents");
      await suiviDepuisPresent(r,p,b.dataset.presQui);return rendre()}
    if(b.dataset.presenceAutre){const id=b.dataset.presenceAutre,r=par("Rencontres",+id);
      if(r.Presents){OUT.mem["pa"+id]=true}else OUT.mem["pa"+id]=!OUT.mem["pa"+id];rendre();
      const i=document.querySelector(`[data-t=Rencontres][data-id="${id}"][data-c=Presents]`);if(i&&OUT.mem["pa"+id])i.focus();return}
    if(b.dataset.presenceOff){const [id,...rest]=b.dataset.presenceOff.split("|"),x=rest.join("|"),r=par("Rencontres",+id);
      S.presChoix=null;await modifier("Rencontres",+id,"Presents_cases",["L",...liste(r.Presents_cases).filter(y=>y!==x)],"présents");return rendre()}
    const [id,...rest]=b.dataset.presence.split("|"),p=rest.join("|"),r=par("Rencontres",+id),cur=liste(r.Presents_cases);
    if(roleAChoisir(p)){S.presChoix=S.presChoix===id+"|"+p?null:id+"|"+p;return rendre()}
    if(cur.includes(p)){await modifier("Rencontres",+id,"Presents_cases",["L",...cur.filter(x=>x!==p)],"présents");return rendre()}
    await modifier("Rencontres",+id,"Presents_cases",["L",...cur,p],"présents");await suiviDepuisPresent(r,p,"");rendre();
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
/* Champs facultatifs d'une réunion (Réglages › Réunions) : un interrupteur par champ, commun à l'équipe. */
document.addEventListener("click",async ev=>{
  const c=ev.target.closest&&ev.target.closest("[data-reunion-champ]");if(!c)return;
  const k=c.dataset.reunionChamp,on=reunionChamps().includes(k),L=reunionChamps().filter(x=>x!==k);if(!on)L.push(k);
  try{await ecrireReglage("reunion_champs",L.join(";"));toast(on?"Champ masqué dans les nouvelles réunions":"✓ Champ affiché dans chaque réunion");rendre()}
  catch(e){toast("⚠ "+(e&&e.message||e))}
});

/* Préconisations d'une réunion : cocher → choisir l'échéance du rappel ; ortho, ergo, psychomotricité → suivi extérieur « préconisé ». */
const TYPE_SUIVI_PRECO=p=>/orthophon/i.test(p)?"Orthophoniste":/ergo/i.test(p)?"Ergothérapeute":/psychomot/i.test(p)?"Psychomotricien":/\bcmp\b/i.test(p)?"CMP":"";
async function cocherPreco(rid,p,ech){
  const r=par("Rencontres",rid),cur=liste(r.Preconisations);
  if(!cur.includes(p))await modifier("Rencontres",rid,"Preconisations",["L",...cur,p],"préconisation");
  try{await creerAide(r,p)}catch(e){toast("⚠ Aide non créée : "+(e&&e.message||e))}
  if(ech!=="aucun"){
    let v={Echeance_type:"Jour",Echeance:secDe(plusMois(aujourdhui(),1))};
    if(ech==="periode"){const pp="P"+Math.min(5,periodeDe(aujourdhuiSec())+1);v={Echeance_type:"Période",Periode:pp,Echeance:echeanceRappel("Période",null,pp)}}
    if(ech==="date"){const d=(document.getElementById("preco-date")||{}).value;if(!d)return toast("Choisis d'abord la date");if(!isoSaisie(d))return toast("⚠ Date illisible : écris jj/mm/aaaa");v={Echeance_type:"Jour",Echeance:enSecondes(d)}}
    const aut=lsGet("parcours-auteur","");
    await ajouter("Rappels",{Eleve:r.Eleve,Texte:`${p} (préconisé le ${fr(r.Date)}) : où en est la famille ?`,Source:"Rencontres:"+rid,Responsable:aut,...v},"rappel de préconisation");
  }
  const ts=TYPE_SUIVI_PRECO(p);
  if(ts&&!deEleve("Suivis",r.Eleve).some(s=>s.Type===ts&&!/terminé|arrêté/i.test(s.Etat||"")))
    await ajouter("Suivis",{Eleve:r.Eleve,Type:ts,Etat:"Préconisé",Date_preconisation:r.Date||aujourdhuiSec(),Note:"Préconisé en "+(r.Type||"réunion").toLowerCase()},"suivi préconisé");
  S.preco=null;toast(ech==="aucun"?"✓ Coché":"✓ Coché, rappel créé"+(ts?" et suivi extérieur ajouté":""));rendre();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-preco],[data-preco-ech]");if(!b)return;
  try{
    if(b.dataset.preco){
      const [rid,...rest]=b.dataset.preco.split("|"),p=rest.join("|"),r=par("Rencontres",+rid),cur=liste(r.Preconisations);
      if(!cur.includes(p)){S.preco=b.dataset.preco;return rendre()}
      await modifier("Rencontres",+rid,"Preconisations",["L",...cur.filter(x=>x!==p)],"préconisation retirée");
      try{await retirerAide(r,p)}catch(e){}
      const rap=(T.Rappels||[]).filter(x=>x.Source==="Rencontres:"+rid&&!x.Fait&&String(x.Texte||"").startsWith(p+" (préconisé"));
      if(rap.length&&peutSupprimer()){await envoyer([["BulkRemoveRecord","Rappels",rap.map(x=>x.id)]]);await charger();toast("Décoché, rappel retiré")}
      else toast(rap.length?"Décoché (le rappel reste : coche-le « fait » si besoin)":"Décoché");
      return rendre();
    }
    const ech=b.dataset.precoEch;if(!S.preco)return;
    if(ech==="annuler"){S.preco=null;return rendre()}
    const [rid,...rest]=S.preco.split("|");await cocherPreco(+rid,rest.join("|"),ech);
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-ref-defaut]");if(!b)return;
  try{const id=await referentEcole();if(id)await modifier("MDPH",+b.dataset.refDefaut,"Enseignant_referent",id,"enseignant référent");rendre()}
  catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Réglages › Classes et équipe : une ligne Classes par classe, créée au premier remplissage. */
document.addEventListener("change",async ev=>{
  const i=ev.target.closest("[data-classe-equipe]");if(!i)return;
  const [c,col]=i.dataset.classeEquipe.split("|"),l=ligneClasse(c),v=i.value.trim();
  try{if(l)await modifier("Classes",l.id,col,v,"équipe de la classe");else await ajouter("Classes",{Classe:c,[col]:v},"équipe de la classe");toast("✓ "+c+" : enregistré")}
  catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Champs à suggestions (« combo ») : on écrit, les noms (ordre alphabétique) apparaissent ; « Ajouter » crée la fiche si absente.
   Deux usages : un lien vers une fiche (data-combo) ou une liste de noms séparés par « ; » (data-combo-noms, équipe des classes). */
function listeCombo(i){
  const l=i.parentElement.querySelector(".combo-liste");if(!l)return;
  let L,q;
  if(i.dataset.combo){const [, , , table,type]=i.dataset.combo.split("|");q=i.value.trim();L=choixRef(table,type)}
  else if(i.dataset.comboUn){q=i.value.trim();L=tousEnseignants().sort((a,b)=>a.localeCompare(b,"fr")).map(n=>({id:n,nom:n}))}
  else{q=i.value.split(";").pop().trim();const deja=i.value.split(";").map(x=>norm(x.trim()));L=(i.dataset.comboNoms==="ATSEM"?toutesAtsem():tousEnseignants()).filter(n=>!deja.slice(0,-1).includes(norm(n))).sort((a,b)=>a.localeCompare(b,"fr")).map(n=>({id:n,nom:n,plus:""}))}
  const nq=norm(q),F=L.filter(x=>!nq||norm(x.nom).includes(nq)),exact=L.some(x=>norm(x.nom)===nq);
  l.innerHTML=F.map(x=>`<button type="button" data-combo-val="${esc(String(x.id))}">${esc(x.nom)}${x.plus?` <span class="aide">${esc(x.plus)}</span>`:""}</button>`).join("")
    +(i.dataset.combo&&nq&&!exact?`<button type="button" class="ajout" data-combo-ajout="1">➕ Ajouter « ${esc(q)} »</button>`:"")
    +(!F.length&&!nq?`<span class="aide" style="padding:6px">Aucun nom pour l'instant : écris-le.</span>`:"");
  l.hidden=!l.innerHTML;
}
const estCombo=el=>el&&el.closest&&el.closest("[data-combo],[data-combo-noms]");
document.addEventListener("input",ev=>{const i=estCombo(ev.target);if(i)listeCombo(i)});
document.addEventListener("focusin",ev=>{const i=estCombo(ev.target);if(i)listeCombo(i)});
document.addEventListener("click",ev=>{if(!ev.target.closest(".combo"))for(const l of document.querySelectorAll(".combo-liste"))l.hidden=true});
document.addEventListener("keydown",ev=>{const i=estCombo(ev.target);if(!i||ev.key!=="Enter")return;ev.preventDefault();const b=i.parentElement.querySelector(".combo-liste button");if(b)b.click()});
async function choisirCombo(i,val,ajout){
  if(i.dataset.comboUn){i.value=val;i.dispatchEvent(new Event("change",{bubbles:true}));const l=i.parentElement.querySelector(".combo-liste");if(l)l.hidden=true;return}
  if(i.dataset.comboNoms){const p=i.value.split(";").map(x=>x.trim());p[p.length-1]=val;i.value=p.filter(Boolean).join("; ")+"; ";i.dispatchEvent(new Event("change",{bubbles:true}));i.focus();listeCombo(i);return}
  const [t,id,c,table,type]=i.dataset.combo.split("|");
  const rid=ajout?await creerRef(table,type,i.value):+val;
  await modifier(t,+id,c,rid,"choix");
  if(t==="Suivis"&&par("Suivis",+id).Nom_libre)await modifier("Suivis",+id,"Nom_libre","","ancien nom");
  if(ajout)toast("✓ « "+i.value.trim()+" » ajouté"+(table==="AESH"?" aux AESH de l'école":" à l'annuaire"));
  rendre();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-combo-val],[data-combo-ajout]");if(!b)return;
  const i=b.closest(".combo").querySelector("input");
  try{await choisirCombo(i,b.dataset.comboVal,!!b.dataset.comboAjout)}catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
/* Récapitulatif dans la liste d'une classe ; statut d'un trouble (diagnostiqué ou plausible). */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-recap-classe],[data-trouble-statut]");if(!b)return;
  try{
    if(b.dataset.recapClasse){S.recapClasse=!S.recapClasse;return rendre()}
    const [sid,st,...rest]=b.dataset.troubleStatut.split("|"),tr=rest.join("|"),s=par("Suivis",+sid),cur=liste(s.Troubles_plausibles);
    const nv=st==="plausible"?[...new Set([...cur,tr])]:cur.filter(x=>x!==tr);
    if(!("Troubles_plausibles" in s))return toast("⚠ Ajoute d'abord cette colonne : Réglages › « Installation du document » › « Installer / compléter le document »");
    await modifier("Suivis",+sid,"Troubles_plausibles",["L",...nv],"statut du trouble");rendre();
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Coller l'équipe : « Classe | enseignants | ATSEM » par ligne ; crée ou remplace la ligne de chaque classe. */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-equipe-coller]");if(!b)return;
  const t=(document.getElementById("equipe-coller")||{}).value||"",L=t.split("\n").map(l=>l.split("|").map(x=>x.trim())).filter(x=>x[0]);
  if(!L.length)return toast("Colle d'abord les lignes « Classe | enseignants | ATSEM »");
  try{
    const acts=[];
    for(const [c,ens="",at=""] of L){const l=ligneClasse(c),v={Enseignants:ens,ATSEM:at};acts.push(l?["UpdateRecord","Classes",l.id,v]:["AddRecord","Classes",null,{Classe:c,...v}])}
    await envoyer(acts);await charger();toast(`✓ Équipe enregistrée pour ${L.length} classe${L.length>1?"s":""}`);rendre();
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Lecture / modification d'une carte ; fiche du spécialiste ouverte depuis son nom. */
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-edition],[data-pro-fiche]");if(!b)return;
  if(b.dataset.edition){const k="ed"+b.dataset.edition;OUT.mem[k]=!OUT.mem[k];return rendre()}
  S.proFiche=S.proFiche===b.dataset.proFiche?null:b.dataset.proFiche;rendre();
});

/* Créneaux (jour et heure) d'un suivi en cours */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-sc-plus],[data-sc-sup]");if(!b)return;
  try{
    if(b.dataset.scPlus){
      if(!(await tablesPresentes()).has("SuiviCreneaux"))return toast("Il faut d'abord « Mettre à jour maintenant » (par le directeur)");
      const id=await ajouter("SuiviCreneaux",{Suivi:+b.dataset.scPlus,Jour:"",Debut:"",Fin:""},"créneau du suivi");
      await rendre();const i=document.querySelector(`[data-t=SuiviCreneaux][data-id="${id}"]`);if(i)i.focus();return;
    }
    if(b.dataset.scSup){await supprimer("SuiviCreneaux",+b.dataset.scSup,"créneau retiré");toast("Retiré (↶ Annuler)");return rendre()}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});

/* Entrée dans les champs « nouvelle personne » d'une réunion. */
document.addEventListener("keydown",ev=>{
  if(ev.key!=="Enter")return;const t=ev.target;if(!t.matches)return;
  if(t.matches("[data-pres-nouveau]")){ev.preventDefault();const b=document.querySelector("[data-pres-nouveau-ok]");if(b)b.click()}
  else if(t.matches("[data-aut-fonction],[data-aut-nom]")){ev.preventDefault();const id=t.dataset.autFonction||t.dataset.autNom,b=document.querySelector(`[data-aut-ajouter="${id}"]`);if(b)b.click()}
});
