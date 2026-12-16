/* Kit « Outils de classe partagés » : bouton « 📖 Notice » dans chaque outil (kit seulement : chargé quand MODE_APP).
   Il se range à côté du lien « ← Outils » (ou dans l'en-tête des Réglages de Flash maths) et ouvre le chapitre de l'outil dans notice/ (adresse notice/#<outil>).
   Aucun bouton en double : si la page a déjà un lien vers la notice, rien n'est ajouté. */
(function(){
  var chemin=location.pathname.replace(/\/index\.html$/,"/").split("/").filter(Boolean), outil=chemin[chemin.length-1]||"";
  var OUTILS={"ma-classe":1,"correcteur":1,"problemes":1,"flash":1,"fiches-claires":1,"groupes":1,"plan":1}; if(!OUTILS[outil])return;
  var url="../notice/#"+outil;
  function lien(cls){var a=document.createElement("a");a.href=url;a.className="kit-notice "+(cls||"");a.textContent="📖 Notice";a.title="Mode d’emploi de cet outil";a.setAttribute("data-kit-notice","1");return a}
  function poser(){
    if(document.querySelector("[data-kit-notice]"))return;
    var s=document.querySelector(".hubnav");                         /* Groupes, Plan : la barre Outils / Ma classe / Groupes / Plan */
    if(s){s.appendChild(lien());return}
    var r=document.querySelector("a.retour[href='../']");            /* Ma classe, Correcteur, Problèmes */
    if(r){r.insertAdjacentElement("afterend",lien("retour"));return}
    var t=document.getElementById("tm-back");                        /* Fiches Claires */
    if(t&&t.getAttribute("href")==="../"){t.insertAdjacentElement("afterend",lien("btn"));return}
    var f=document.querySelector("#settings a.btn[href='../']");     /* Flash maths : dans les Réglages */
    if(f){f.insertAdjacentElement("afterend",lien("btn"));return}
  }
  var st=document.createElement("style");st.textContent=".kit-notice{margin-left:8px;padding:6px 10px;border-radius:999px;border:1px solid var(--trait,#ccd);background:var(--surface,#fff);color:var(--encre,#1F2A37);font:600 14px/1.2 inherit;text-decoration:none;white-space:nowrap;align-self:center;flex:none}.kit-notice:hover{border-color:var(--outil,#2E6DB4)}.hubnav .kit-notice{margin-left:auto}";
  (document.head||document.documentElement).appendChild(st);
  function go(){poser();new MutationObserver(poser).observe(document.body,{childList:true,subtree:true});setTimeout(function(){try{}catch(e){}},0)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
