/* Parcours élève : accès des enseignants et « vue enseignant » du directeur.
   Rôle : un collègue (éditeur) ne voit que les élèves de sa ou ses classes (Réglages › L'école › Classes et équipe).
          C'est un masquage dans le widget : les tables restent lisibles dans Grist (choix de la direction, v0.49).
          Le directeur (propriétaire) voit tout ; « 👁 Vue enseignant » lui montre exactement ce que voit un collègue
          (ses élèves, sans Protection ni réglages réservés, mêmes refus d'écriture), pour la séance seulement.
   Fonctions : enseignantCourant, restreindre (appelée après chaque lecture des tables), entrerVueEns, sortirVueEns, ecranQuiEsTu.
   Données : réglage commun « acces_par_classe » (1/0) ; sur l'appareil, « parcours-je-suis » (nom choisi par le collègue). */
let PROPRIO_REEL=null;
const CLE_JE_SUIS=(window.DEMO?"demo-":"")+"parcours-je-suis";
const accesParClasse=()=>String(reglage("acces_par_classe","1"))!=="0";
const jeSuis=()=>String(lsGet(CLE_JE_SUIS,"")||"");
/* null = aucune restriction ; "" = restriction, nom pas encore choisi ; sinon le nom de l'enseignant. */
function enseignantCourant(){
  if(VUE_ENS)return VUE_ENS;
  if(CLASSE_DIR)return CLASSE_DIR;
  if(PROPRIO!==false||!accesParClasse())return null;
  const n=jeSuis();return n&&tousEnseignants().some(x=>norm(x)===norm(n))?n:"";
}
const classesDe=nom=>(T.Classes||[]).filter(x=>decoupe(x.Enseignants).some(n=>norm(n)===norm(nom))).map(x=>x.Classe);
function restreindre(){
  const ens=enseignantCourant();if(ens===null)return;
  const C=new Set(classesDe(ens).map(norm)),ok=new Set(T.Eleves.filter(e=>C.has(norm(e.Classe||""))||C.has(norm(e.Dispositif||""))).map(e=>e.id));
  T.Eleves=T.Eleves.filter(e=>ok.has(e.id));
  for(const n of TABLES){const L=T[n];if(n==="Eleves"||!L||!L.length||!("Eleve" in L[0]))continue;T[n]=L.filter(r=>!r.Eleve||ok.has(r.Eleve))}
  const su=new Set((T.Suivis||[]).map(s=>s.id));T.SuiviCreneaux=(T.SuiviCreneaux||[]).filter(c=>su.has(c.Suivi));
}
/* Nom proposé d'office : celui de l'équipe qui ressemble le plus au nom du compte Grist (« Xavier Gougaud » → « M. Gougaud »). */
function nomProbable(){
  const a=norm(monAuteur()||"").split(/[^a-z]+/).filter(x=>x.length>2);if(!a.length)return "";
  return tousEnseignants().find(n=>norm(n).split(/[^a-z]+/).some(m=>m.length>2&&a.includes(m)))||"";
}
function ecranQuiEsTu(){
  const L=tousEnseignants().sort((a,b)=>a.localeCompare(b,"fr")),p=nomProbable();
  return `<div class="carte"><h2>Qui es-tu ?</h2><p>Touche ton nom : tu verras les élèves de ta classe. ${L.length?"":"<b>Aucun enseignant n'est encore indiqué pour les classes</b> : demande à la direction de le faire (Réglages › L'école)."}</p>
   <div class="chips">${L.map(n=>`<button type="button" class="chip" data-je-suis="${esc(n)}" ${n===p?'aria-pressed="true"':""}>${esc(n)} <span class="aide">${esc(classesDe(n).join(", "))}</span></button>`).join("")}</div>
   <p class="aide" style="margin-top:10px">Ton nom n'est pas là, ou tu travailles avec plusieurs classes (RASED, décharge…) ? Demande à la direction de l'ajouter à la classe voulue.</p></div>`;
}
async function entrerVueEns(nom){
  if(PROPRIO_REEL===null)PROPRIO_REEL=PROPRIO;
  VUE_ENS=nom;CLASSE_DIR=null;PROPRIO=false;S.rapMenu=null;OUT.mem={};
  await charger();aller("accueil");toast("👁 Vue de "+nom);
}
async function sortirVueEns(){
  VUE_ENS=null;CLASSE_DIR=null;if(PROPRIO_REEL!==null)PROPRIO=PROPRIO_REEL;PROPRIO_REEL=null;OUT.mem={};
  await charger();aller("accueil");toast("Retour à ta vue");
}
/* Depuis la vue enseignant : le directeur gère la classe de cet enseignant avec TOUS ses droits (suppression, radiation, réglages…).
   Seule la liste d'élèves reste celle de l'enseignant. Rien n'est donné à l'enseignant : c'est un mode du directeur, pour la séance. */
async function entrerClasseDir(){
  const nom=VUE_ENS;if(!nom||PROPRIO_REEL!==true)return;
  VUE_ENS=null;CLASSE_DIR=nom;PROPRIO=PROPRIO_REEL;S.rapMenu=null;OUT.mem={};
  await charger();aller("accueil");toast("🏫 Classe de "+nom+" : tu as tous tes droits");
}
/* Bandeau et menu de la barre. */
function bandeauVueEns(){
  if(VUE_ENS)return `<div class="bandeau vue-ens noprint">👁 <b>Vue de ${esc(VUE_ENS)}</b> (${esc(classesDe(VUE_ENS).join(", ")||"aucune classe")}) : tu vois et peux faire exactement ce qu'il ou elle peut. Ce que tu modifies est vraiment enregistré. <span class="actions" style="margin-top:6px">${PROPRIO_REEL===true?`<button class="btn petit" data-classe-dir="1" title="Mêmes élèves, mais avec tous tes droits de directeur (l'enseignant, lui, ne les a pas)">🏫 Gérer la classe en tant que directeur</button>`:""}<button class="btn petit plein" data-vue-ens-sortir="1">Revenir à ma vue</button></span></div>`;
  if(CLASSE_DIR)return `<div class="bandeau vue-ens dir noprint">🏫 <b>Classe de ${esc(CLASSE_DIR)}</b> (${esc(classesDe(CLASSE_DIR).join(", ")||"aucune classe")}) gérée en directeur : tu as <b>tous tes droits</b>, seulement sur ses élèves. L'enseignant ne les a pas. <span class="actions" style="margin-top:6px"><button class="btn petit" data-vue-ens="${esc(CLASSE_DIR)}">👁 Revenir à la vue enseignant</button><button class="btn petit plein" data-vue-ens-sortir="1">Revenir à ma vue</button></span></div>`;
  return "";
}
function boutonVueEns(){
  if(VUE_ENS||CLASSE_DIR||PROPRIO!==true)return "";
  const L=tousEnseignants().sort((a,b)=>a.localeCompare(b,"fr"));
  return `<details class="menu-plus"><summary class="btn petit" title="Voir l'outil comme un enseignant" aria-label="Vue enseignant">👁 <span class="mot">Vue enseignant</span></summary><div class="menu-liste">${L.map(n=>`<button class="btn petit" data-vue-ens="${esc(n)}">${esc(n)} <span class="aide">${esc(classesDe(n).join(", "))}</span></button>`).join("")||`<p class="aide" style="margin:4px">Indique d'abord les enseignants des classes : Réglages › L'école.</p>`}</div></details>`;
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-je-suis],[data-vue-ens],[data-vue-ens-sortir],[data-je-change],[data-acces-classe],[data-classe-dir]");if(!b)return;
  try{
    if(b.dataset.accesClasse){const avant=accesParClasse()?"1":"0";await ecrireReglage("acces_par_classe",avant==="1"?"0":"1");PILE.push({label:"accès des enseignants",undo:async()=>ecrireReglage("acces_par_classe",avant)});majBoutonAnnuler();toast(avant==="1"?"Les enseignants voient tous les élèves":"✓ Chaque enseignant ne voit que sa classe");return rendre()}
    if(b.dataset.jeSuis){lsSet(CLE_JE_SUIS,b.dataset.jeSuis);await charger();return aller("accueil")}
    if(b.dataset.jeChange){lsSet(CLE_JE_SUIS,"");await charger();return aller("accueil")}
    if(b.dataset.vueEns)return entrerVueEns(b.dataset.vueEns);
    if(b.dataset.vueEnsSortir)return sortirVueEns();
    if(b.dataset.classeDir)return entrerClasseDir();
  }catch(e){toast("⚠ "+(e&&e.message||e))}
});
