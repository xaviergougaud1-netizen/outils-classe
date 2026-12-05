/* Parcours élève : page « AESH de l'école » (qui accompagne qui, emploi du temps). */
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

/* Emploi du temps des AESH : ajout et retrait de créneaux, impression d'une seule AESH. */
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-cren-add],[data-cren-sup],[data-aesh-print]");if(!b)return;
  try{
    if(b.dataset.crenAdd){
      const id=b.dataset.crenAdd,v=k=>(document.querySelector(`[data-cren-${k}="${id}"]`)||{}).value||"";
      const d=v("debut"),f=v("fin"),el=+v("eleve");
      if(!el)return toast("Choisis l'élève");if(minutes(d)==null||minutes(f)==null||minutes(f)<=minutes(d))return toast("Indique une heure de début et une heure de fin");
      const chev=(T.Creneaux||[]).find(c=>c.AESH===+id&&c.Jour===v("jour")&&minutes(c.Debut)<minutes(f)&&minutes(c.Fin)>minutes(d));
      await ajouter("Creneaux",{AESH:+id,Eleve:el,Jour:v("jour"),Debut:d,Fin:f},"créneau AESH");
      OUT.mem["ae"+id]=true;toast(chev?"⚠ Ajouté, mais il chevauche un autre créneau":"✓ Créneau ajouté");return rendre();
    }
    if(b.dataset.crenSup){await supprimer("Creneaux",+b.dataset.crenSup,"créneau AESH");toast("Créneau retiré (↶ Annuler)");return rendre()}
    if(b.dataset.aeshPrint){const id=+b.dataset.aeshPrint;S.aeshSeul=id;OUT.mem["ae"+id]=true;rendre();setTimeout(()=>{window.print();S.aeshSeul=null;rendre()},300);return}
  }catch(e){toast("⚠ Pas enregistré : "+(e&&e.message||e));await recharger()}
});
