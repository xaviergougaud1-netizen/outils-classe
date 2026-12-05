/* Parcours élève : import de la liste des élèves exportée d'ONDE.
   Tout se passe dans le navigateur : le fichier est lu ici puis envoyé uniquement au document Grist.
   Rien n'est écrit tant que l'aperçu n'est pas validé. L'import ne supprime jamais rien. */

const CHAMPS_IMP=[
  {k:"nom",label:"Nom",noms:["nom","nom de famille","nom d'usage","nom usage"],requis:true},
  {k:"prenom",label:"Prénom",noms:["prenom","prenoms"],requis:true},
  {k:"naissance",label:"Date de naissance",noms:["date de naissance","naissance","date naissance"]},
  {k:"ine",label:"INE",noms:["ine","numero ine","identifiant national"]},
  {k:"sexe",label:"Sexe",noms:["sexe"]},
  {k:"niveau",label:"Niveau",noms:["niveau"]},
  {k:"classe",label:"Classe (ONDE : « Libellé »)",noms:["libelle","classe","libelle classe"]},
  {k:"annee",label:"Année scolaire",noms:["annee scolaire","annee"]}
];
const IMP0=()=>({etape:"choix",texte:"",entetes:[],lignes:[],map:{},a:null,sel:{},rapport:null,erreur:""});
let IMP=IMP0();
const razImport=()=>{IMP=IMP0()};

/* ---------- Lecture du fichier ---------- */
function decoderFichier(buf){const u=new Uint8Array(buf);try{return new TextDecoder("utf-8",{fatal:true}).decode(u).replace(/^﻿/,"")}catch(e){return new TextDecoder("windows-1252").decode(u)}}
function lireCSV(txt){
  const l1=txt.split(/\r?\n/,1)[0],sep=[";","\t",","].map(s=>[s,l1.split(s).length]).sort((a,b)=>b[1]-a[1])[0][0],rows=[];
  let row=[],cur="",q=false;
  const fin=()=>{row.push(cur);cur="";if(row.some(x=>x.trim()!==""))rows.push(row.map(x=>x.trim()));row=[]};
  for(let i=0;i<txt.length;i++){const c=txt[i];
    if(q){if(c==='"'){if(txt[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
    else if(c==='"')q=true;
    else if(c===sep){row.push(cur);cur=""}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&txt[i+1]==="\n")i++;fin()}
    else cur+=c}
  if(cur!==""||row.length)fin();
  return rows;
}
const nh=s=>norm(s).replace(/\s+/g," ").trim();
function devinerColonnes(entetes,memo){
  const map={},h=entetes.map(nh);
  for(const c of CHAMPS_IMP){
    let i=-1;
    if(memo&&memo[c.k]!=null&&memo[c.k]!==""){i=entetes.indexOf(memo[c.k])}
    if(i<0)i=h.findIndex(x=>c.noms.includes(x));
    map[c.k]=i;
  }
  return map;
}
function dateImport(s){
  s=String(s||"").trim();let m;
  if((m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/)))return Date.UTC(+m[3],+m[2]-1,+m[1])/1000;
  if((m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)))return Date.UTC(+m[1],+m[2]-1,+m[3])/1000;
  return null;
}
function anneeImport(lignes,col){
  const n={};
  if(col>=0)for(const l of lignes){const v=l[col]||"";let m=v.match(/(\d{4})\D+(\d{4})/),a=m?`${m[1]}-${m[2]}`:((m=v.match(/(\d{4})/))?`${m[1]}-${+m[1]+1}`:"");if(a)n[a]=(n[a]||0)+1}
  const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];
  return top?top[0]:anneeScolaire();
}

/* ---------- Analyse (aucune écriture) ---------- */
const cleEleve=(nom,prenom,naiss)=>norm(nom).replace(/\s+/g," ").trim()+"|"+norm(prenom).replace(/\s+/g," ").trim()+"|"+(naiss||"");
const estInitiale=n=>{const s=String(n||"").replace(/[^A-Za-zÀ-ÿ]/g,"");return s.length>0&&s.length<=1};
const ineNet=s=>String(s||"").replace(/\s+/g,"").toUpperCase();
function analyser(){
  const g=(l,k)=>IMP.map[k]>=0?(l[IMP.map[k]]||"").trim():"";
  const vus=new Set(),recs=[];let doublons=0,sansNom=0;
  IMP.lignes.forEach((l,i)=>{
    const r={i,nom:g(l,"nom"),prenom:g(l,"prenom"),naissance:dateImport(g(l,"naissance")),ine:ineNet(g(l,"ine")),sexe:g(l,"sexe"),niveau:g(l,"niveau"),classe:g(l,"classe")};
    if(!r.nom&&!r.prenom){sansNom++;return}
    const k=r.ine||cleEleve(r.nom,r.prenom,r.naissance);
    if(vus.has(k)){doublons++;return}vus.add(k);recs.push(r);
  });
  const E=T.Eleves,parIne={},parCle={},parNom={};
  for(const e of E){if(e.INE)parIne[ineNet(e.INE)]=e;parCle[cleEleve(e.Nom,e.Prenom,e.Naissance)]=e;(parNom[cleEleve(e.Nom,e.Prenom,"")]=parNom[cleEleve(e.Nom,e.Prenom,"")]||[]).push(e)}
  const a={annee:anneeImport(IMP.lignes,IMP.map.annee),nouveau:[],classe:[],maj:[],inchange:[],retour:[],verif:[],absents:[],doublons,sansNom,total:recs.length},touche=new Set();
  for(const r of recs){
    let e=(r.ine&&parIne[r.ine])||parCle[cleEleve(r.nom,r.prenom,r.naissance)];
    if(e&&touche.has(e.id)){a.doublons++;continue}
    if(e){
      touche.add(e.id);
      if(e.INE&&r.ine&&ineNet(e.INE)!==r.ine){a.verif.push({r,e,motif:"même nom et même naissance, mais INE différent"});continue}
      if(!present(e)){a.retour.push({r,e});continue}
      const d={};
      if(r.classe&&norm(r.classe)!==norm(e.Classe||""))d.Classe=r.classe;
      if(r.niveau&&r.niveau!==(e.Niveau||""))d.Niveau=r.niveau;
      if(r.ine&&!e.INE)d.INE=r.ine;
      if(r.sexe&&!e.Sexe)d.Sexe=r.sexe;
      if(r.naissance&&!e.Naissance)d.Naissance=r.naissance;
      if(!Object.keys(d).length)a.inchange.push({r,e});
      else if(d.Classe)a.classe.push({r,e,d});else a.maj.push({r,e,d});
    }else{
      const proches=(parNom[cleEleve(r.nom,r.prenom,"")]||[]).filter(x=>!touche.has(x.id));
      const ini=norm(r.nom).replace(/[^a-z]/g,"").slice(0,1),part=E.filter(x=>!touche.has(x.id)&&estInitiale(x.Nom)&&norm(x.Prenom)===norm(r.prenom)&&ini&&norm(x.Nom).replace(/[^a-z]/g,"")===ini);
      if(proches.length)a.verif.push({r,e:proches[0],motif:"même nom et prénom, naissance différente ou absente"});
      else if(part.length)a.verif.push({r,e:part[0],motif:"même prénom et même initiale du nom (fiche saisie avec une initiale) : à fusionner pour compléter le nom"});
      else a.nouveau.push({r});
    }
  }
  for(const e of E)if(present(e)&&!touche.has(e.id)&&!a.verif.some(v=>v.e.id===e.id))a.absents.push(e);
  IMP.a=a;
  IMP.sel={absents:{},retour:{},verif:{},parcours:true};
  a.absents.forEach(e=>IMP.sel.absents[e.id]={on:false,motif:"Passage au collège"});
  a.retour.forEach(x=>IMP.sel.retour[x.e.id]=false);
  a.verif.forEach((x,i)=>IMP.sel.verif[i]="ignorer");
}

/* ---------- Application ---------- */
const ARIPORT=["PAI","PAP","PPS","PPRE","UPE2A"];
async function appliquerImport(){
  const a=IMP.a,sel=IMP.sel,an=a.annee,avant=new Set(T.Eleves.map(e=>e.id)),avantP=new Set(T.Parcours.map(p=>p.id));
  const maj=[],undo=[],ajouts=[],suivre=[]; // suivre : élèves présents après l'import (pour le parcours)
  const modif=(e,d,tag)=>{const old={};for(const k of Object.keys(d))old[k]=e[k]===undefined?null:e[k];undo.push({id:e.id,old});maj.push(["UpdateRecord","Eleves",e.id,d]);Object.assign(e,d)};
  const rap={nouveaux:0,classes:0,maj:0,retours:0,radies:0,fusions:0,parcours:0,reportes:0};
  for(const x of a.classe){modif(x.e,x.d);suivre.push({e:x.e,classe:x.r.classe});rap.classes++}
  for(const x of a.maj){modif(x.e,x.d);suivre.push({e:x.e,classe:x.r.classe});rap.maj++}
  for(const x of a.inchange)suivre.push({e:x.e,classe:x.r.classe});
  for(const x of a.retour)if(sel.retour[x.e.id]){modif(x.e,{Statut:"Présent",Depart:null,Motif_depart:null,Classe:x.r.classe||x.e.Classe,Niveau:x.r.niveau||x.e.Niveau});suivre.push({e:x.e,classe:x.r.classe});rap.retours++}
  a.verif.forEach((x,i)=>{const c=sel.verif[i];
    if(c==="fusionner"){const d={};if(estInitiale(x.e.Nom)&&x.r.nom)d.Nom=x.r.nom;if(x.r.classe)d.Classe=x.r.classe;if(x.r.niveau)d.Niveau=x.r.niveau;if(x.r.ine&&!x.e.INE)d.INE=x.r.ine;if(x.r.sexe&&!x.e.Sexe)d.Sexe=x.r.sexe;if(x.r.naissance&&!x.e.Naissance)d.Naissance=x.r.naissance;if(Object.keys(d).length)modif(x.e,d);suivre.push({e:x.e,classe:x.r.classe});rap.fusions++}
    else if(c==="nouveau")ajouts.push(x.r)});
  a.nouveau.forEach(x=>ajouts.push(x.r));
  for(const e of a.absents){const s=sel.absents[e.id];if(s&&s.on){modif(e,{Statut:"Archivé",Depart:Math.floor(aujourdhui().getTime()/1000),Motif_depart:s.motif||null});rap.radies++}}
  const acts=[...maj];
  if(ajouts.length){const col=k=>ajouts.map(r=>r[k]===""||r[k]==null?null:r[k]);
    acts.push(["BulkAddRecord","Eleves",ajouts.map(()=>null),{Nom:ajouts.map(r=>r.nom),Prenom:ajouts.map(r=>r.prenom),Naissance:col("naissance"),Classe:col("classe"),Niveau:col("niveau"),INE:col("ine"),Sexe:col("sexe"),Statut:ajouts.map(()=>"Présent")}]);rap.nouveaux=ajouts.length}
  if(acts.length)await envoyer(acts);
  await charger();
  const nouveauxEleves=T.Eleves.filter(e=>!avant.has(e.id));
  // Parcours de l'année pour les élèves présents dans l'export
  const parcAjout=[],classePar=[];
  if(sel.parcours){
    const liste=[...suivre,...nouveauxEleves.map(e=>({e,classe:e.Classe}))];
    for(const {e,classe} of liste){
      const rows=T.Parcours.filter(p=>p.Eleve===e.id),ex=rows.find(p=>p.Annee===an);
      if(ex){if(classe&&norm(classe)!==norm(ex.Classe||"")){classePar.push({id:ex.id,old:ex.Classe||"",neuf:classe})}continue}
      const prev=rows.filter(p=>p.Annee&&p.Annee<an).sort((x,y)=>y.Annee.localeCompare(x.Annee))[0];
      const v={Eleve:e.id,Annee:an,Classe:classe||e.Classe||"",Enseignant:enseignantsDe(classe||e.Classe).join(", ")};let reporte=[];
      if(prev){for(const k of ARIPORT)if(prev[k]){v[k]=true;reporte.push(k)}if(liste_non_vide(prev.Amenagements)){v.Amenagements=prev.Amenagements;reporte.push("aménagements")}
        if(reporte.length){v.Commentaire=`Reporté de ${prev.Annee} (${reporte.join(", ")}) : à vérifier.`;rap.reportes++}}
      parcAjout.push(v);
    }
    const acts2=[];
    if(parcAjout.length){const cles=Object.keys(parcAjout.reduce((o,v)=>Object.assign(o,v),{}));acts2.push(["BulkAddRecord","Parcours",parcAjout.map(()=>null),Object.fromEntries(cles.map(k=>[k,parcAjout.map(v=>v[k]===undefined?null:v[k])]))])}
    for(const c of classePar)acts2.push(["UpdateRecord","Parcours",c.id,{Classe:c.neuf}]);
    if(acts2.length){await envoyer(acts2);await charger()}
    rap.parcours=parcAjout.length;
  }
  const nouveauxP=T.Parcours.filter(p=>!avantP.has(p.id)).map(p=>p.id);
  const ajoutesE=T.Eleves.filter(e=>!avant.has(e.id)).map(e=>e.id);
  PILE.push({label:"import ONDE",undo:async()=>{
    const acts3=[];
    if(nouveauxP.length)acts3.push(["BulkRemoveRecord","Parcours",nouveauxP]);
    if(ajoutesE.length)acts3.push(["BulkRemoveRecord","Eleves",ajoutesE]);
    for(const u of undo)acts3.push(["UpdateRecord","Eleves",u.id,u.old]);
    for(const c of classePar)acts3.push(["UpdateRecord","Parcours",c.id,{Classe:c.old}]);
    await envoyer(acts3);await charger();
  }});
  majBoutonAnnuler();
  IMP.rapport=rap;IMP.etape="fait";
}
const liste_non_vide=v=>Array.isArray(v)&&v.length>1;

/* ---------- Affichage ---------- */
const nomImp=r=>`${r.prenom||""} ${(r.nom||"").toUpperCase()}`.trim();
function vueImport(){
  const retour=`<div class="carte noprint"><a class="btn petit" href="#reglages" data-nav="reglages">← Retour aux réglages</a></div>`;
  const titre=`<div class="carte"><h2>Importer les élèves depuis ONDE</h2><p class="aide">Le fichier est lu dans ton navigateur puis envoyé uniquement à ton document Grist : il ne passe par aucun autre service. Rien n'est écrit avant ta validation, et rien n'est supprimé. Tu peux annuler l'import tout de suite après (↶ Annuler ou Ctrl+Z).</p></div>`;
  if(IMP.etape==="choix")return retour+titre+`<div class="carte"><h3>1. Choisir le fichier</h3>
    <p><input type="file" id="imp-fichier" data-imp-file accept=".csv,.txt,.tsv"></p>
    <p class="aide">Export de la liste des élèves depuis ONDE, au format CSV. Si tu n'as qu'un fichier Excel, enregistre-le d'abord en CSV, ou copie-colle les lignes (titres compris) ci-dessous.</p>
    <textarea id="imp-texte" data-imp-texte rows="5" placeholder="… ou colle ici le tableau, avec la ligne des titres">${esc(IMP.texte)}</textarea>
    ${IMP.erreur?`<p class="msg">${esc(IMP.erreur)}</p>`:""}
    <div class="actions" style="margin-top:8px"><button class="btn plein" data-imp="lire">Lire le fichier</button></div></div>`;
  if(IMP.etape==="colonnes"){
    const opts=sel=>`<option value="-1">— non utilisée —</option>`+IMP.entetes.map((h,i)=>`<option value="${i}" ${i===sel?"selected":""}>${esc(h)}</option>`).join("");
    return retour+titre+`<div class="carte"><h3>2. Associer les colonnes</h3><p class="aide">${IMP.lignes.length} ligne${IMP.lignes.length>1?"s":""} lue${IMP.lignes.length>1?"s":""}. Vérifie que chaque information vient de la bonne colonne ; ton choix sera retenu pour la prochaine fois.</p>
    <div class="grille">${CHAMPS_IMP.map(c=>`<label class="ch"><span class="lab">${c.label}${c.requis?" *":""}</span><select data-imp-map="${c.k}">${opts(IMP.map[c.k])}</select></label>`).join("")}</div>
    ${IMP.erreur?`<p class="msg">${esc(IMP.erreur)}</p>`:""}
    <div class="actions" style="margin-top:8px"><button class="btn petit" data-imp="recommencer">Changer de fichier</button><button class="btn plein" data-imp="analyser">Voir l'aperçu</button></div></div>`;
  }
  if(IMP.etape==="apercu"){
    const a=IMP.a,sel=IMP.sel,nbPres=T.Eleves.filter(present).length;
    const bloc=(t,n,corps,ouvert)=>n?`<details class="carte" ${ouvert?"open":""}><summary>${t} <span class="pastille ${ouvert?"orange":"ok"}">${n}</span></summary>${corps}</details>`:"";
    const ligne=(r,suite)=>`<div class="ligne-imp"><b>${esc(nomImp(r))}</b> <span class="aide">${suite||""}</span></div>`;
    const alerteAbs=a.absents.length>=3&&a.absents.length>nbPres*0.4?`<p class="msg">⚠ Beaucoup d'élèves manquent dans le fichier (${a.absents.length} sur ${nbPres}). L'export est peut-être partiel (une seule classe ?). Coche seulement ceux qui ont vraiment quitté l'école.</p>`:"";
    return retour+titre+`<div class="carte"><h3>3. Aperçu, rien n'est encore écrit</h3>
      <p>Année scolaire du fichier : <b>${esc(a.annee)}</b> · ${a.total} élève${a.total>1?"s":""} lu${a.total>1?"s":""}${a.doublons?` · ${a.doublons} doublon${a.doublons>1?"s":""} ignoré${a.doublons>1?"s":""}`:""}${a.sansNom?` · ${a.sansNom} ligne${a.sansNom>1?"s":""} sans nom ignorée${a.sansNom>1?"s":""}`:""}</p>
      <label class="coche"><input type="checkbox" data-imp-parc ${sel.parcours?"checked":""}> Créer le parcours ${esc(a.annee)} des élèves du fichier (aménagements, PAI, PAP, PPS, PPRE et UPE2A de l'an dernier reportés « à vérifier »)</label></div>`
    +bloc("Nouveaux élèves, ajoutés",a.nouveau.length,a.nouveau.map(x=>ligne(x.r,esc(x.r.classe))).join(""),true)
    +bloc("Changement de classe",a.classe.length,a.classe.map(x=>ligne(x.r,`${esc(x.e.Classe||"sans classe")} → <b>${esc(x.d.Classe)}</b>`)).join(""),true)
    +bloc("Informations complétées (INE, niveau…)",a.maj.length,a.maj.map(x=>ligne(x.r,Object.keys(x.d).map(k=>({INE:"INE",Niveau:"niveau",Sexe:"sexe",Naissance:"naissance"})[k]).join(", "))).join(""),false)
    +bloc("Élèves déjà à jour",a.inchange.length,a.inchange.map(x=>ligne(x.r,esc(x.e.Classe))).join(""),false)
    +bloc("Élèves radiés qui reviennent dans le fichier",a.retour.length,`<p class="aide">Coche ceux à réactiver.</p>`+a.retour.map(x=>`<label class="coche"><input type="checkbox" data-imp-ret="${x.e.id}" ${sel.retour[x.e.id]?"checked":""}> ${esc(nomEleve(x.e))} <span class="aide">${esc(x.r.classe||"")}</span></label>`).join(""),true)
    +bloc("À vérifier",a.verif.length,a.verif.map((x,i)=>`<div class="ligne-imp"><b>${esc(nomImp(x.r))}</b> <span class="aide">${esc(x.r.classe||"")} · ${esc(x.motif)} (fiche existante : ${esc(nomEleve(x.e))}${x.e.Naissance?", né(e) le "+fr(x.e.Naissance):""})</span>
        <select data-imp-verif="${i}"><option value="ignorer" ${sel.verif[i]==="ignorer"?"selected":""}>Ne rien faire pour l'instant</option><option value="fusionner" ${sel.verif[i]==="fusionner"?"selected":""}>C'est le même élève : mettre à jour la fiche</option><option value="nouveau" ${sel.verif[i]==="nouveau"?"selected":""}>C'est un autre élève : créer une fiche</option></select></div>`).join(""),true)
    +bloc("Absents du fichier : radier ?",a.absents.length,`${alerteAbs}<p class="aide">Je ne radie rien sans ton accord. Coche ceux qui ont quitté l'école. <button class="btn petit" data-imp="abs-tous">Tout cocher</button> <button class="btn petit" data-imp="abs-aucun">Tout décocher</button></p>`
      +a.absents.map(e=>`<div class="ligne-imp"><label class="coche"><input type="checkbox" data-imp-abs="${e.id}" ${sel.absents[e.id].on?"checked":""}> <b>${esc(nomEleve(e))}</b> <span class="aide">${esc(e.Classe||"")}</span></label> <select data-imp-motif="${e.id}">${LISTES.motifs_depart.map(m=>`<option ${sel.absents[e.id].motif===m?"selected":""}>${esc(m)}</option>`).join("")}</select></div>`).join(""),true)
    +`<div class="carte"><div class="actions"><button class="btn petit" data-imp="recommencer">Recommencer</button><button class="btn plein" data-imp="appliquer">Importer maintenant</button></div></div>`;
  }
  const r=IMP.rapport;
  return retour+titre+`<div class="carte"><h3>✓ Import terminé</h3><ul>
    <li>${r.nouveaux} nouvel${r.nouveaux>1?"s":""} élève${r.nouveaux>1?"s":""} ajouté${r.nouveaux>1?"s":""}</li><li>${r.classes} changement${r.classes>1?"s":""} de classe</li><li>${r.maj+r.fusions} fiche${r.maj+r.fusions>1?"s":""} complétée${r.maj+r.fusions>1?"s":""}</li><li>${r.retours} élève${r.retours>1?"s":""} réactivé${r.retours>1?"s":""} · ${r.radies} radié${r.radies>1?"s":""}</li><li>${r.parcours} parcours créé${r.parcours>1?"s":""}${r.reportes?` (dont ${r.reportes} avec des éléments reportés à vérifier)`:""}</li></ul>
    <p class="aide">Une erreur ? ↶ Annuler (ou Ctrl+Z) défait tout l'import, tant que cette page reste ouverte.</p>
    <div class="actions"><a class="btn plein" href="#accueil" data-nav="accueil">Aller à l'accueil</a></div></div>`;
}

/* ---------- Événements ---------- */
function lireTexte(){
  const txt=IMP.texte.trim();
  if(!txt){IMP.erreur="Choisis un fichier ou colle le tableau.";return rendre()}
  const rows=lireCSV(txt);
  if(rows.length<2){IMP.erreur="Je ne trouve pas de ligne de titres suivie d'élèves.";return rendre()}
  let memo=null;try{memo=JSON.parse(reglage("import_map","{}"))}catch(e){}
  IMP.entetes=rows[0];IMP.lignes=rows.slice(1);IMP.map=devinerColonnes(IMP.entetes,memo);IMP.erreur="";IMP.etape="colonnes";rendre();
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-imp]");if(!b)return;
  const a=b.dataset.imp;
  try{
    if(a==="lire"){const t=$("imp-texte");if(t&&t.value)IMP.texte=t.value;return lireTexte()}
    if(a==="recommencer"){razImport();return rendre()}
    if(a==="analyser"){
      if(IMP.map.nom<0||IMP.map.prenom<0){IMP.erreur="Il faut au moins les colonnes Nom et Prénom.";return rendre()}
      const memo={};for(const c of CHAMPS_IMP)memo[c.k]=IMP.map[c.k]>=0?IMP.entetes[IMP.map[c.k]]:"";
      ecrireReglage("import_map",JSON.stringify(memo));IMP.erreur="";analyser();IMP.etape="apercu";return rendre();
    }
    if(a==="abs-tous"||a==="abs-aucun"){for(const id of Object.keys(IMP.sel.absents))IMP.sel.absents[id].on=a==="abs-tous";return rendre()}
    if(a==="appliquer"){b.disabled=true;b.textContent="Import en cours…";await appliquerImport();return rendre()}
  }catch(err){toast("Import interrompu : "+err.message);IMP.erreur="Import interrompu : "+err.message;rendre()}
});
document.addEventListener("change",async ev=>{
  const el=ev.target,d=el.dataset;
  if(d.impFile!==undefined&&el.files&&el.files[0]){IMP.texte=decoderFichier(await el.files[0].arrayBuffer());return lireTexte()}
  if(d.impTexte!==undefined){IMP.texte=el.value;return}
  if(d.impMap)IMP.map[d.impMap]=parseInt(el.value);
  if(d.impParc!==undefined)IMP.sel.parcours=el.checked;
  if(d.impRet)IMP.sel.retour[d.impRet]=el.checked;
  if(d.impAbs)IMP.sel.absents[d.impAbs].on=el.checked;
  if(d.impMotif)IMP.sel.absents[d.impMotif].motif=el.value;
  if(d.impVerif)IMP.sel.verif[d.impVerif]=el.value;
});
