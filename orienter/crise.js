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
  // Pages : fonctions définies plus bas (étapes 2 et 3 du plan, dev/PLAN-crise.md).
  pages: {},
  // « pour » : e = enseignant, d = directeur, ed = les deux. Le texte avant « : » est en gras.
  maintenant: [
    { pour: "ed", t: "Sécurité de tous : éloigne le groupe plutôt que l'élève si c'est plus sûr. L'élève ne reste jamais seul sans surveillance." },
    { pour: "e", t: "Donne le signal convenu dans l'école : un adulte vient, la classe rejoint la classe voisine." },
    { pour: "ed", t: "Posture : reste calme, peu de mots, à distance, sans argumenter ni tourner le dos. Retire les objets dangereux." },
    { pour: "ed", t: "Intervention physique : uniquement en cas de danger grave et immédiat pour l'élève ou pour autrui. Brève et proportionnée, à deux adultes si possible, puis écris-la. Jamais de châtiment corporel ni de traitement humiliant." },
    { pour: "ed", t: "Blessé ou malaise : appelle le 15. Danger grave, intrusion ou élève sorti de l'école : appelle le 17." },
    { pour: "e", t: "Préviens le directeur tout de suite." },
    { pour: "d", t: "Rejoins la classe, prends en charge les autres élèves ou l'élève en crise avec l'enseignant, et préviens l'IEN si le fait est grave." }
  ],
  fugue: [
    "Un adulte reste avec la classe, un autre cherche l'élève (jamais seul si possible), le directeur appelle le 17 puis la famille.",
    "Note l'heure de la disparition, le dernier endroit où il a été vu, ce qu'il portait.",
    "Reste joignable : le directeur centralise les appels."
  ],
  apres: [
    { id: "soins", pour: "ed", t: "Soigne ou fais examiner l'élève ou l'adulte blessé (15 en cas de doute)." },
    { id: "calme", pour: "ed", t: "Retour au calme dans un lieu surveillé : l'élève n'est jamais laissé seul." },
    { id: "classe", pour: "e", t: "Laisse aux autres élèves un temps de parole et rassure-les." },
    { id: "dir", pour: "e", t: "Préviens le directeur le jour même, même si tout est calmé." },
    { id: "famille", pour: "ed", t: "Informe la famille le jour même, de vive voix puis par écrit : des faits, sans jugement. Les réprimandes sont portées à la connaissance des parents sans attendre." },
    { id: "rapport", pour: "ed", t: "Rédige un rapport factuel, daté et signé : date, heure, lieu, faits observés, témoins, suites données." },
    { id: "ien", pour: "d", t: "Informe l'IEN le jour même pour un fait grave." },
    { id: "faits", pour: "d", t: "Faits établissement : le directeur valide et transmet. Les faits de gravité 2 et 3 doivent être déclarés." },
    { id: "dialogue", pour: "ed", t: "Plus tard, quand l'élève est apaisé : dialogue au calme, on nomme les faits et ce qui sera réparé." },
    { id: "parents", pour: "d", t: "Propose un rendez-vous aux parents. Si les faits se répètent, vois l'onglet « Ça dure » (équipe éducative)." },
    { id: "rsst", pour: "ed", adulte: true, t: "Adulte touché : fiche RSST en ligne (ARENA, registre santé et sécurité au travail 44). Un fait par fiche, sans nom d'élève ni de collègue." },
    { id: "accident", pour: "ed", adulte: true, t: "Adulte blessé : déclaration d'accident de service dans les 15 jours avec un certificat médical. Un arrêt de travail est transmis sous 48 h." },
    { id: "pf", pour: "ed", adulte: true, t: "Adulte menacé ou agressé : protection fonctionnelle demandée par écrit au DASEN, par la voie hiérarchique. Une plainte reste possible." },
    { id: "danger", pour: "ed", t: "Si l'élève est peut-être en danger chez lui (la violence peut en être un signe) : voir l'onglet Protéger (information préoccupante)." }
  ],
  sources: [
    { t: "Règlement départemental des écoles de Loire-Atlantique (DSDEN 44)", u: "https://www.ac-nantes.fr/media/20122/download" },
    { t: "RSST dématérialisé de l'académie de Nantes (accès par ARENA)", u: "https://sconet.ac-nantes.fr/rsst44/webapp/" },
    { t: "Guide ministériel de prévention des risques professionnels (accident de service, protection fonctionnelle)" },
    { t: "Faits établissement : à déclarer par le directeur (gravité 2 et 3)" }
  ]
};
var COCHE_C = {}; // cases cochées de « Juste après » : en mémoire seulement, rien n'est enregistré

function lignesC(L, role, fait) {
  // « Ce que je fais » d'abord ; le reste est replié.
  var mien = L.filter(function (x) { return x.pour === "ed" || x.pour === role.charAt(0); });
  var autre = L.filter(function (x) { return mien.indexOf(x) < 0; });
  return { mien: mien, autre: autre };
}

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

function listeFaire(L) {
  return '<ol class="etapes-c">' + L.map(function (x) { return '<li>' + esc(x.t) + '</li>'; }).join("") + '</ol>';
}
function listeCoche(L) {
  return L.map(function (x) {
    return '<label class="coche"><input type="checkbox" data-cc="' + x.id + '" ' + (COCHE_C[x.id] ? "checked" : "") + '><span>' + esc(x.t) +
      (x.adulte ? ' <span class="badge info">si un adulte est touché</span>' : '') + '</span></label>';
  }).join("");
}
function sourcesC() {
  return sec("c-sources", "Sources", "#475166", "lien", '<ul>' + CRISE.sources.map(function (x) {
    return '<li>' + (x.u ? '<a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>' : esc(x.t)) + '</li>';
  }).join("") + '</ul>', "");
}
function majCompteC() {
  var b = document.getElementById("cc-compte"), z = document.getElementById("cc-liste");
  if (b && z) { var n = z.querySelectorAll("input:checked").length; b.textContent = n + " / " + z.querySelectorAll("input").length; }
}
function cocherC(t) { if (t.checked) COCHE_C[t.dataset.cc] = true; else delete COCHE_C[t.dataset.cc]; majCompteC(); }
function effacerC() { COCHE_C = {}; rendre(); toast("Liste décochée"); }

CRISE.pages.maintenant = function () {
  var role = roleCrise(), g = lignesC(CRISE.maintenant, role);
  var h = urgencesHTML(true);
  h += '<div class="encadre"><h4>Ce que je fais</h4>' + listeFaire(g.mien) + '</div>';
  if (g.autre.length) h += sec("c-autre-m", role === "directeur" ? "Ce que fait l'enseignant" : "Ce que fait le directeur", "#64748B", "groupe", listeFaire(g.autre), "");
  h += sec("c-fugue", "Si l'élève s'enfuit", "#B03A48", "alerte", '<ul>' + CRISE.fugue.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>', "");
  h += '<div class="note">' + ic("info") + ' Le signal convenu et les noms des adultes à appeler dépendent de ton école : ils seront dans le protocole de l\'école (bientôt).</div>';
  return h + sourcesC();
};
CRISE.pages.apres = function () {
  var role = roleCrise(), g = lignesC(CRISE.apres, role);
  var h = '<div class="encadre" id="cc-liste"><h4>Ce que je fais <span class="badge info" id="cc-compte">' + g.mien.filter(function (x) { return COCHE_C[x.id]; }).length + ' / ' + g.mien.length + '</span></h4>' + listeCoche(g.mien) +
    '<div class="rangee" style="margin-top:8px"><button class="btn petit" data-act="c-effacer">' + ic("poubelle") + '<span>Tout décocher</span></button></div>' +
    '<p class="muted" style="margin-bottom:0">Les cases restent seulement en mémoire : rien n\'est enregistré, et elles se vident si tu fermes la page.</p></div>';
  if (g.autre.length) h += sec("c-autre-a", role === "directeur" ? "Ce que fait l'enseignant" : "Ce que fait le directeur", "#64748B", "groupe", listeCoche(g.autre), "");
  h += '<div class="rangee"><button class="btn" data-act="p-page" data-v="accueil">' + ic("bouclier") + 'Enfant en danger : Protéger</button></div>';
  return h + sourcesC();
};
