/* Boussole élève : onglet « Crise » (contenus et écrans).
   Rôle : aider enseignants et directeur face à un élève dont le comportement met en danger (avec ou sans handicap reconnu).
   Fonctions : vueCrise() (écrans), CRISE (données), PAGES_C (tuiles de l'écran n° 1).
   Données lues : R.role (enseignant | directeur). Aucune donnée sur un élève n'est enregistrée.
   Utilise ic, esc, sec, aller, R, S, sauverR, définis dans index.html (appelés seulement après le chargement). */

const PAGES_C = [
  ["maintenant", "Maintenant", "alerte", "Un élève est en crise : que faire, dans l'ordre."],
  ["apres", "Juste après", "fichier", "Ce qu'on écrit, qui on prévient, comment on en reparle."],
  ["dure", "Ça dure", "boussole", "Les leviers, du plus proche au plus spécialisé."],
  ["touche", "Je suis touché(e)", "bouclier", "Un adulte blessé ou menacé : protection et déclarations."]
];

const CRISE = {
  roles: [["enseignant", "Enseignant·e"], ["directeur", "Directeur·rice"]],
  // Contenus des quatre pages : remplis aux étapes 2 et 3 du plan (dev/PLAN-crise.md).
  pages: {}
};

function roleCrise() { return R.role === "directeur" ? "directeur" : "enseignant"; }

function retourC() { return '<button class="btn petit" data-act="c-page" data-v="accueil">' + ic("retour") + 'Crise</button>'; }

function choixRoleC() {
  var r = roleCrise();
  return '<div class="rangee" role="group" aria-label="Je suis">' + CRISE.roles.map(function (x) {
    return '<button class="btn' + (r === x[0] ? ' plein' : '') + '" data-act="c-role" data-v="' + x[0] + '" aria-pressed="' + (r === x[0]) + '">' + x[1] + '</button>';
  }).join("") + '</div>';
}

function vueCrise() {
  var pg = S.p.page, ids = PAGES_C.map(function (x) { return x[0]; });
  if (ids.indexOf(pg) < 0) pg = "accueil";
  if (pg === "accueil") {
    var h = '<p class="muted">Un élève dont le comportement met en danger la classe ou lui-même. Choisis ce qui correspond à ta situation.</p>';
    h += '<div class="encadre" style="padding:12px"><b>Je suis</b> ' + choixRoleC() + '</div>';
    h += '<div class="grille-tuiles">' + PAGES_C.map(function (x, i) {
      return '<button class="tuile-choix" style="--c:var(--outil-orienter)" data-act="c-page" data-v="' + x[0] + '"><span class="tuile" style="background:var(--outil-orienter)">' + ic(x[2]) + '</span><b>' + (i + 1) + '. ' + x[1] + '</b><span class="nb">' + x[3] + '</span></button>';
    }).join("") + '</div>';
    return h;
  }
  var p = PAGES_C.find(function (x) { return x[0] === pg; });
  var corps = CRISE.pages[pg];
  return retourC() + '<h2>' + esc(p[1]) + '</h2><div class="rangee" style="margin-bottom:10px">' + choixRoleC() + '</div>' +
    (corps ? corps() : '<div class="note">' + ic("info") + ' Contenu en préparation (version 1.9.0, étapes suivantes).</div>');
}
