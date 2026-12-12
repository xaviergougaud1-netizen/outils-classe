/* Parcours élève : page d'accueil (recherche, classes, listes, alertes, blocs réglables). */
/* AESH qui accompagnent un élève : celles de son emploi du temps, sinon celle de sa notification MDPH en cours. */
function aeshDe(id){
  const ids=new Set((T.Creneaux||[]).filter(c=>c.Eleve===id&&c.AESH).map(c=>c.AESH));
  if(!ids.size)for(const m of (T.MDPH||[]).filter(m=>m.Eleve===id&&m.AESH&&mdphActif(m,aujourdhui())))ids.add(m.AESH);
  return [...ids].map(a=>nomAesh(par("AESH",a))).filter(Boolean).sort((a,b)=>a.localeCompare(b,"fr"));
}
/* Une petite pastille par classe, sous la recherche : toucher affiche les élèves de la classe, retoucher les masque. */
function pastillesClasses(){
  const pr=T.Eleves.filter(present),cl={},ens=enseignantCourant(),mes=ens?new Set(classesDe(ens).map(norm)):null;
  pr.forEach(e=>{const c=e.Classe||"Sans classe";cl[c]=(cl[c]||0)+1;if(e.Dispositif)cl[e.Dispositif]=(cl[e.Dispositif]||0)+1});
  /* Un enseignant ne voit que les pastilles de ses classes et dispositifs (l'enseignant d'ULIS : ULIS ; celui de la classe d'accueil : sa classe). */
  const ks=Object.keys(cl).filter(c=>!mes||mes.has(norm(c))).sort((a,b)=>(estDispositif(a)-estDispositif(b))||a.localeCompare(b,"fr"));
  return ks.length?`<div class="chips noprint" style="margin-top:8px">${ks.map(c=>`<button type="button" class="chip ${estDispositif(c)?"chip-dispositif":""}" data-classe="${esc(c)}" aria-pressed="${S.classe===c}">${esc(c)} <b>${cl[c]}</b></button>`).join("")}</div>`:"";
}
function vueAccueil(){
  const q=norm(S.recherche),pres=T.Eleves.filter(present),vis=k=>!PREF.masques.includes(k),classes=[...new Set(T.Eleves.map(e=>e.Classe).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"fr"));
  const ligne=e=>`<a class="eleve" href="#eleve/${e.id}" data-nav="eleve/${e.id}"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")}${e.Statut==="Archivé"?" · radié":""}${present(e)&&aeshDe(e.id).length?` · AESH : ${esc(aeshDe(e.id).join(", "))}`:""}</span><span class="pastilles">${e.Dispositif&&present(e)?`<span class="pastille dispositif" title="Élève du dispositif ${esc(e.Dispositif)}">${esc(e.Dispositif)}</span>`:""}${pastilles(e.id)}</span></a>`;
  const B={
    recherche:()=>`<div class="carte"><div class="ligne-recherche"><input id="recherche" type="search" placeholder="Chercher un élève (nom ou prénom)" value="${esc(S.recherche)}" aria-label="Chercher un élève">${vis("nouveau")?`<button class="btn plein" data-act="nouveau">+ Nouvel élève</button>`:""}</div>${pastillesClasses()}</div>`,
    listes:()=>enseignantCourant()!==null?"":`<div class="carte noprint"><span class="lab">Voir la liste des élèves avec :</span><div class="chips" style="margin-top:6px">${FILTRES.filter(f=>PREF.listes.includes(f[0])).map(([k,l])=>`<button type="button" class="chip" data-filtre="${k}" aria-pressed="${S.filtre===k}">${l} <b>${pres.filter(e=>aFlag(e.id,k)).length}</b></button>`).join("")}</div></div>`,
    alertes:()=>{const A=alertes().filter(a=>PREF.alertes.includes(a.k));return `<details class="carte alertes" ${A.length?"open":""}><summary>Alertes <span class="pastille ${A.some(a=>a.n===0)?"rouge":"orange"}">${A.length}</span></summary>${A.length?A.map(a=>a.prop?carteProposition(a.prop,true):`<a class="alerte n${a.n}" href="#eleve/${a.e}" data-nav="eleve/${a.e}"><b>${esc(nomEleve(par("Eleves",a.e)))}</b> ${esc(a.txt)}</a>`).join(""):`<p class="aide">Rien à signaler. Les délais se règlent dans ⚙ Réglages.</p>`}</details>`},
    rappels:()=>blocRappelsAccueil(),
    entretiens:()=>{const an=anneeScolaire(),seuil=reglageNb("conflit_seuil",3),L=pres.map(e=>({e,n:entretiensEleve(e.id,an).conflits,ag:entretiensEleve(e.id,an).agresseur})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n||nomEleve(a.e).localeCompare(nomEleve(b.e),"fr")).slice(0,8);
      return L.length?`<details class="carte"><summary>Entretiens de conflit ${an} <span class="aide">élèves les plus concernés</span></summary>${L.map(x=>`<a class="eleve" href="#eleve/${x.e.id}/entretiens" data-nav="eleve/${x.e.id}/entretiens"><b>${esc(nomEleve(x.e))}</b><span class="aide">${esc(x.e.Classe||"")}</span><span class="pastille ${seuil>0&&x.ag>=seuil?"orange":""}">${x.n} conflit${x.n>1?"s":""}${x.ag?` · ${x.ag} comme agresseur`:""}</span></a>`).join("")}</details>`:""},
    nouveau:()=>vis("recherche")?"":`<div class="carte"><button class="btn plein" data-act="nouveau">+ Nouvel élève</button></div>`,
    classes:()=>{
      if(!pres.length)return `<div class="carte"><p class="aide">Aucun élève pour l'instant. Ajoute-en un (fictif tant que le DPD n'a pas répondu), ou importe la liste d'ONDE.</p></div>`;
      const c=S.classe,disp=estDispositif(c),L=c?pres.filter(e=>disp?e.Dispositif===c:(e.Classe||"Sans classe")===c).sort((a,b)=>nomEleve(a).localeCompare(nomEleve(b),"fr")):[];
      return c&&L.length?`<div class="carte"><div class="entete-eleve"><h2>${esc(c)} · ${L.length} élève${L.length>1?"s":""}</h2><span class="noprint"><button type="button" class="chip" data-recap-classe="1" aria-pressed="${!!S.recapClasse}">Récapitulatif</button> ${S.recapClasse?`<button class="btn petit" data-act="imprimer">🖨 Imprimer</button>`:""}</span></div>${[...enseignantsDe(c),...atsemDe(c).map(n=>n+" (ATSEM)")].length?`<p class="aide" style="margin:-4px 0 8px">${esc([...enseignantsDe(c),...atsemDe(c).map(n=>n+" (ATSEM)")].join(", "))}</p>`:""}${L.map(e=>`<div class="ligne-sup">${ligne(e)}${peutSupprimer()?`<a class="btn petit danger noprint" href="#purge/${e.id}" data-nav="purge/${e.id}" title="Supprimer le dossier de ${esc(nomEleve(e))}" aria-label="Supprimer le dossier de ${esc(nomEleve(e))}">🗑</a>`:""}</div>${S.recapClasse?`<div class="recap-classe">${recapEleve(e,false)}</div>`:""}`).join("")}
        ${c!=="Sans classe"&&!disp&&peutSupprimer()?`<div class="noprint" style="margin-top:10px"><button class="btn petit danger" data-classe-sup="${esc(c)}">Supprimer la classe « ${esc(c)} »…</button><p class="aide" style="margin:4px 0 0">Les ${L.length} élève${L.length>1?"s":""} passent « Sans classe » ; aucun dossier n'est effacé. Ctrl+Z annule.</p></div>`:""}</div>`:""},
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
    return `<div class="carte noprint"><a class="btn petit" href="#accueil" data-nav="accueil">← Retour à l'accueil</a>${S.filtre==="SUIVRE"?` <a class="btn petit plein" href="#tableau" data-nav="tableau">Voir en tableau</a>`:""}</div>`+(vis("listes")?B.listes():"")+`<div class="carte"><h2>${nom} · ${L.length} élève${L.length>1?"s":""}</h2>${L.map(e=>`<a class="eleve" href="#eleve/${e.id}" data-nav="eleve/${e.id}"><b>${esc(nomEleve(e))}</b><span class="aide">${esc(e.Classe||"")}</span><span class="aide" style="flex-basis:100%">${S.filtre==="TROUBLES"?escSigles(detailFiltre(e.id,S.filtre)):esc(detailFiltre(e.id,S.filtre))}</span></a>`).join("")||`<p class="aide">Personne pour l'instant.</p>`}</div>`;
  }
  return ordreBlocs().filter(vis).map(k=>B[k]()).join("")+liste;
}
