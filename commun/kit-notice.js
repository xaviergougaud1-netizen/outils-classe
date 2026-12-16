/* Kit « Outils de classe partagés » : boutons « 📖 Notice » et « 💬 Signaler » dans chaque outil (kit seulement : chargé quand MODE_APP).
   Ils se rangent à côté du lien « ← Outils » (ou dans l'en-tête des Réglages de Flash maths).
   - Notice : ouvre le chapitre de l'outil dans notice/ (adresse notice/#<outil>).
   - Signaler : ouvre le formulaire Google de l'auteur (sans compte, aucune adresse affichée), avec le nom de l'outil et sa version déjà remplis.
   Aucun bouton en double : si la page en a déjà, rien n'est ajouté. */
(function(){
  var chemin=location.pathname.replace(/\/index\.html$/,"/").split("/").filter(Boolean), outil=chemin[chemin.length-1]||"";
  var NOMS={"ma-classe":"Ma classe","correcteur":"Correcteur de calcul posé","problemes":"Ateliers de problèmes","flash":"Flash maths","fiches-claires":"Fiches Claires","groupes":"Groupes","plan":"Plan de classe"};
  if(!NOMS[outil])return;
  var FORM="https://docs.google.com/forms/d/e/1FAIpQLScRmFUJgJ4kNZ6jwvz7tZdnRL4aFQwQHmkFy_baqGI9o-Ufcg/viewform?usp=pp_url&entry.847240816=XVERSIONX"; /* XVERSIONX = outil + version */
  function versionOutil(){try{return typeof VERSION!=="undefined"?String(VERSION):""}catch(e){return ""}}
  function urlForm(){return FORM.replace("XVERSIONX",encodeURIComponent((NOMS[outil]+" "+versionOutil()).trim()))}
  function bouton(txt,titre,attr,cls){var a=document.createElement("a");a.className="kit-notice "+(cls||"");a.textContent=txt;a.title=titre;a.setAttribute(attr,"1");return a}
  function paire(cls){
    var n=bouton("📖 Notice","Mode d’emploi de cet outil","data-kit-notice",cls); n.href="../notice/#"+outil;
    var s=bouton("💬 Signaler","Un problème, une idée ? Un petit formulaire, sans compte (aucun prénom d’élève)","data-kit-signaler",cls); s.href=urlForm(); s.target="_blank"; s.rel="noopener";
    s.addEventListener("click",function(){s.href=urlForm()});
    return [n,s];
  }
  function apres(ancre,cls){var p=paire(cls); ancre.insertAdjacentElement("afterend",p[0]); p[0].insertAdjacentElement("afterend",p[1])}
  function poser(){
    if(document.querySelector("[data-kit-notice]"))return;
    var s=document.querySelector(".hubnav");                         /* Groupes, Plan : la barre Outils / Ma classe / Groupes / Plan */
    if(s){var p=paire(); s.appendChild(p[0]); s.appendChild(p[1]); return}
    var r=document.querySelector("a.retour[href='../']");            /* Ma classe, Correcteur, Problèmes */
    if(r){apres(r,"retour");return}
    var t=document.getElementById("tm-back");                        /* Fiches Claires */
    if(t&&t.getAttribute("href")==="../"){apres(t,"btn");return}
    var f=document.querySelector("#settings a.btn[href='../']");     /* Flash maths : dans les Réglages */
    if(f){apres(f,"btn");return}
  }
  var st=document.createElement("style");st.textContent=".kit-notice{margin-left:8px;padding:6px 10px;border-radius:999px;border:1px solid var(--trait,#ccd);background:var(--surface,#fff);color:var(--encre,#1F2A37);font:600 14px/1.2 inherit;text-decoration:none;white-space:nowrap;align-self:center;flex:none}.kit-notice:hover{border-color:var(--outil,#2E6DB4)}.hubnav [data-kit-notice]{margin-left:auto}.hubnav [data-kit-signaler]{margin-left:4px}";
  (document.head||document.documentElement).appendChild(st);
  function go(){poser();new MutationObserver(poser).observe(document.body,{childList:true,subtree:true})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
