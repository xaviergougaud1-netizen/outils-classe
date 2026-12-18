/* Boussole élève : onglet « Crise » (contenus et écrans).
   Rôle : aider enseignants et directeur face à un élève dont le comportement met en danger (avec ou sans handicap reconnu).
   Fonctions : vueCrise() (écrans), CRISE (données), PAGES_C (tuiles de l'écran n° 1).
   Données lues : R.role (enseignant | directeur). Aucune donnée sur un élève n'est enregistrée.
   Utilise ic, esc, sec, aller, R, S, sauverR, définis dans index.html (appelés seulement après le chargement). */

const PAGES_C = [
  ["maintenant", "Maintenant", "alerte", "Un élève est en crise : que faire, dans l'ordre."],
  ["apres", "Juste après", "fichier", "Ce qu'on écrit, qui on prévient, comment on en reparle."],
  ["dure", "Ça dure", "boussole", "Les leviers, du plus proche au plus spécialisé."],
  ["touche", "Je suis touché(e)", "bouclier", "Un adulte blessé ou menacé : protection et déclarations."],
  ["phare", "Harcèlement (pHARe)", "groupe", "Fiche alerte-suivi, équipe pHARe de la circonscription Blain-Nozay.", "bn"]
];
// Pages visibles : la page pHARe est propre à la circonscription Blain-Nozay (masquée en « sans secteur »).
function pagesC() { return PAGES_C.filter(function (x) { return !(x[4] === "bn" && R.secteur === "aucun"); }); }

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
  // Page « Ça dure » : niveaux du plus proche au plus spécialisé. « pro » = fiche du Répertoire.
  limites: [
    "Pas d'exclusion définitive à l'école primaire. Deux mesures existent : la suspension conservatoire de l'accès à l'école, 5 jours au plus, et le changement d'école décidé par le DASEN (R411-11-1). Elles ne valent que si le comportement intentionnel et répété d'un élève fait peser un risque caractérisé sur la sécurité ou la santé d'un autre élève.",
    "L'élève n'est jamais laissé seul sans surveillance. Pas de châtiment corporel ni de traitement humiliant. Les réprimandes sont portées sans attendre à la connaissance des parents (règlement départemental 44).",
    "Pas de renvoi à la maison ni de réduction du temps de classe décidés seul : l'obligation scolaire s'applique. Un emploi du temps réduit ne se décide que dans le cadre d'un PPS (décision de la CDAPH) ou, à titre temporaire, avec l'IEN et l'accord écrit des parents (information à confirmer auprès de ton IEN).",
    "Le règlement départemental ne parle pas de la privation de récréation : en cas de doute, demande à ton IEN."
  ],
  leviers: [
    { id: "c-niv-classe", titre: "1. Dans la classe", couleur: "#0F8F6C", picto: "ecole", items: [
      { t: "Observe : note quand, où, avant quoi, après quoi (une grille simple sur 2 semaines)." },
      { t: "Aménage : place, emploi du temps visuel, consignes courtes, pauses prévues, coin calme surveillé." },
      { t: "Renforce le positif et pose un contrat simple avec l'élève (un ou deux objectifs, à très court terme)." },
      { t: "Prépare les transitions et les moments à risque (récréation, rangement, changement de salle)." }
    ] },
    { id: "c-niv-ecole", titre: "2. Dans l'école", couleur: "#B03A48", picto: "groupe", items: [
      { t: "Conseil des maîtres : partager les observations, décider de la conduite commune (mêmes règles, mêmes mots)." },
      { t: "Protocole individuel : ce qu'on fait pour cet élève, qui fait quoi (en mémoire, imprimable : bientôt)." },
      { t: "Accueil temporaire dans une autre classe : prévu par le règlement départemental, exceptionnel, jamais seul." },
      { t: "Aide spécialisée : Rased (aide pédagogique et aide rééducative).", pro: "rasedg" },
      { t: "Psychologue de l'Éducation nationale.", pro: "psyen" },
      { t: "PPRE, pour un coup de pouce sur les apprentissages.", pro: "ppre" },
      { t: "Livret de parcours inclusif : y noter les adaptations, avec des faits.", pro: "lpi" }
    ] },
    { id: "c-niv-circo", titre: "3. Circonscription et équipe éducative", couleur: "#7C3AED", picto: "structure", items: [
      { t: "IEN et conseiller pédagogique : appui, regard extérieur, décisions qui relèvent de l'inspection." },
      { t: "Pôle ressource de la circonscription : il peut être sollicité pour évaluer la situation et aider l'élève, l'enseignant et les parents (règlement départemental 44)." },
      { t: "Équipe éducative (article D321-16) : à réunir si le comportement perturbe gravement et durablement la classe malgré le dialogue avec les parents. Le psychologue scolaire et le médecin de l'Éducation nationale y sont associés.", pro: "ee" },
      { t: "Comportement intentionnel et répété qui fait peser un risque caractérisé sur la sécurité ou la santé d'un autre élève (R411-11-1) : le directeur réunit l'équipe éducative, associe les parents et met en place des mesures éducatives. Il peut suspendre l'accès de l'élève à l'école à titre conservatoire, 5 jours au plus. Si le comportement persiste, il saisit le DASEN, qui peut demander au maire de radier l'élève et de l'inscrire dans une autre école ; la suspension de 5 jours au plus reste possible pendant cette procédure, et l'élève a un suivi renforcé dans sa nouvelle école. Informe ton IEN dès le début." }
    ] },
    { id: "c-niv-medsoc", titre: "4. Santé et médico-social", couleur: "#0E7490", picto: "sante", items: [
      { t: "Médecin de l'Éducation nationale.", pro: "medscol" },
      { t: "Centre médico-psychologique (CMP).", pro: "cmp" },
      { t: "Centre médico-psycho-pédagogique (CMPP).", pro: "cmpp" },
      { t: "Plateforme de coordination et d'orientation (PCO), pour un trouble du neuro-développement.", pro: "pco" },
      { t: "MDPH : aide humaine (AESH), orientation, PPS.", pro: "mdph" },
      { t: "PPS et équipe de suivi de la scolarisation (ESS), si l'élève est reconnu handicapé.", pro: "pps" },
      { t: "SESSAD, pour un accompagnement à l'école.", pro: "sessad" },
      { t: "IEN école inclusive (l'ex-IEN ASH) et conseiller pédagogique départemental ASH, s'il y en a un : conseil sur la situation de l'élève et les aides possibles (information à confirmer auprès de ton IEN)." },
      { t: "Équipe mobile d'appui à la scolarisation (EMAS) : équipe du médico-social qui conseille l'équipe enseignante, sans remplacer un AESH ni un SESSAD. Le directeur peut la solliciter, avec l'accord de la famille (information à confirmer : l'équipe d'Adapeila est installée à Blain, mais son secteur et le mode de saisine ne sont pas précisés). Pas de pôle d'appui à la scolarité (PAS) dans ton secteur pour l'instant." }
    ] }
  ],
  // Page « Je suis touché(e) »
  touche: [
    { pour: "ed", t: "Fais-toi soigner ou examiner. Danger ou blessure grave : 15." },
    { pour: "e", t: "Préviens le directeur le jour même." },
    { pour: "ed", t: "Fiche RSST en ligne (ARENA). Un fait par fiche, sans nom d'élève ni de collègue." },
    { pour: "ed", t: "Blessure ou malaise lié au travail : déclaration d'accident de service dans les 15 jours, avec un certificat médical. Un arrêt de travail est transmis sous 48 h." },
    { pour: "ed", t: "Menace, insulte, agression : demande par écrit la protection fonctionnelle au DASEN, par la voie hiérarchique. Une plainte reste possible." },
    { pour: "ed", t: "Le médecin de prévention peut être consulté : parles-en à ton IEN ou à la DSDEN." },
    { pour: "d", t: "Aide l'adulte touché : remplir ou valider la fiche RSST, transmettre la déclaration d'accident de service, appuyer la demande de protection fonctionnelle." },
    { pour: "d", t: "Informe l'IEN le jour même et déclare le fait dans Faits établissement." }
  ],
  autresEleves: [
    "Offre un temps de parole aux élèves victimes ou témoins, sans leur faire raconter en détail.",
    "Informe leurs familles des faits, sans nommer l'élève en crise.",
    "Si c'est du harcèlement, il relève du programme pHARe : voir la page Harcèlement (pHARe) de cet onglet (circonscription Blain-Nozay), sinon l'adresse harcèlement de la DSDEN."
  ],
  famille: [
    "Une famille menaçante ou agressive ne se gère pas seul : mets-toi en sécurité, préviens le directeur, puis l'IEN.",
    "Décret n° 2026-687 du 28 juillet 2026 (article R411-11-1-1, en vigueur depuis le 30 juillet 2026) : quand le comportement d'un membre de la famille fait peser un risque caractérisé sur la sécurité ou la santé d'un membre de la communauté éducative, ou compromet gravement le fonctionnement de l'école, le directeur saisit le DASEN. Après un dialogue avec les parents, le DASEN peut demander au maire de radier l'élève et de l'inscrire dans une autre école. Pendant la procédure, le directeur peut suspendre l'accès à l'école de l'élève ou du membre de la famille, 5 jours au plus. L'élève a un suivi renforcé dans sa nouvelle école.",
    "Le texte est récent et ses suites pratiques ne sont pas encore connues : préviens ton IEN avant d'agir."
  ],
  sources: [
    { t: "Règlement départemental des écoles de Loire-Atlantique (DSDEN 44)", u: "https://www.ac-nantes.fr/media/20122/download" },
    { t: "RSST dématérialisé de l'académie de Nantes (accès par ARENA)", u: "https://sconet.ac-nantes.fr/rsst44/webapp/" },
    { t: "Décret n° 2023-782 du 16 août 2023 (Journal officiel du 17 août 2023) : article R411-11-1 du code de l'éducation (élève dont le comportement met un autre élève en risque)", u: "https://www.info.gouv.fr/upload/media/content/0001/06/2a54b0da2473066cb4fc56747d12715f93861a84.pdf" },
    { t: "Décret n° 2026-687 du 28 juillet 2026 (Journal officiel du 29 juillet 2026) : article R411-11-1-1 (comportement d'un membre de la famille). Présentation : service-public.gouv.fr", u: "https://www.service-public.gouv.fr/particuliers/actualites/A19024" },
    { t: "Code de l'éducation, article D321-16 (équipe éducative) et article L911-4 (protection fonctionnelle)" },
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

function retourC(vers) {
  var nom = vers && vers !== "accueil" ? PAGES_C.find(function (x) { return x[0] === vers; })[1] : "Crise";
  return '<button class="btn petit" data-act="c-page" data-v="' + (vers || "accueil") + '">' + ic("retour") + nom + '</button>';
}

function choixRoleC() {
  var r = roleCrise();
  return '<div class="rangee" role="group" aria-label="Je suis">' + CRISE.roles.map(function (x) {
    return '<button class="btn' + (r === x[0] ? ' plein' : '') + '" data-act="c-role" data-v="' + x[0] + '" aria-pressed="' + (r === x[0]) + '">' + x[1] + '</button>';
  }).join("") + '</div>';
}

function vueCrise() {
  var pg = S.p.page, ids = pagesC().map(function (x) { return x[0]; });
  if (pg === "protocole") return retourC("accueil") + '<h2>Protocole de crise de l\'école</h2>' + vueProtocole();
  if (pg === "rapport") return retourC("apres") + '<h2>Rapport d\'incident</h2>' + vueRapport();
  if (ids.indexOf(pg) < 0) pg = "accueil";
  if (pg === "accueil") {
    var h = '<p class="muted">Un élève dont le comportement met en danger la classe ou lui-même. Choisis ce qui correspond à ta situation.</p>';
    h += '<div class="encadre" style="padding:12px"><b>Je suis</b> ' + choixRoleC() + '</div>';
    h += '<h2 class="grp-p">Ta situation</h2><div class="grille-tuiles">' + pagesC().map(function (x, i) {
      return '<button class="tuile-choix" style="--c:var(--outil-orienter)" data-act="c-page" data-v="' + x[0] + '"><span class="tuile" style="background:var(--outil-orienter)">' + ic(x[2]) + '</span><b>' + (i + 1) + '. ' + x[1] + '</b><span class="nb">' + x[3] + '</span></button>';
    }).join("") + '</div>';
    h += '<div class="rangee" style="margin-top:12px"><button class="btn" data-act="c-page" data-v="protocole">' + ic("ecole") + 'Protocole de l\'école</button><button class="btn" data-act="c-page" data-v="rapport">' + ic("crayon") + 'Rapport d\'incident</button></div>';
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
  h += carteEcoleC();
  return h + sourcesC();
};
CRISE.pages.apres = function () {
  var role = roleCrise(), g = lignesC(CRISE.apres, role);
  var h = '<div class="encadre" id="cc-liste"><h4>Ce que je fais <span class="badge info" id="cc-compte">' + g.mien.filter(function (x) { return COCHE_C[x.id]; }).length + ' / ' + g.mien.length + '</span></h4>' + listeCoche(g.mien) +
    '<div class="rangee" style="margin-top:8px"><button class="btn petit" data-act="c-effacer">' + ic("poubelle") + '<span>Tout décocher</span></button></div>' +
    '<p class="muted" style="margin-bottom:0">Les cases restent seulement en mémoire : rien n\'est enregistré, et elles se vident si tu fermes la page.</p></div>';
  if (g.autre.length) h += sec("c-autre-a", role === "directeur" ? "Ce que fait l'enseignant" : "Ce que fait le directeur", "#64748B", "groupe", listeCoche(g.autre), "");
  h += '<div class="rangee"><button class="btn plein" data-act="c-page" data-v="rapport">' + ic("crayon") + 'Rédiger le rapport d\'incident</button><button class="btn" data-act="p-page" data-v="accueil">' + ic("bouclier") + 'Enfant en danger : Protéger</button></div>';
  return h + sourcesC();
};

CRISE.pages.phare = function () {
  var h = '<div class="note">' + ic("info") + ' Programme pHARe, circonscription Pays de Blain-Nozay. <b>Rien n\'est saisi ni enregistré ici</b> : la fiche est confidentielle et contient des noms d\'élèves, elle se remplit à part (PDF) et s\'envoie par courriel professionnel.</div>';
  h += '<div class="encadre"><h4>La démarche</h4><ol class="etapes-c">' +
    '<li><b>Remplis la fiche « Alerte-suivi des faits »</b> : identification de la situation, faits qui ont alerté, signaux faibles repérés chez l\'élève cible. Reste factuel.</li>' +
    '<li><b>Transmets-la</b> à l\'équipe ressource pHARe par courriel : <a href="mailto:phare-blainnozay@ac-nantes.fr">phare-blainnozay@ac-nantes.fr</a>.</li>' +
    '<li><b>Mène les entretiens</b> en t\'appuyant sur la Méthode de la Préoccupation Partagée (mallette pHARe), puis note le suivi sur 15 jours (page 2 de la fiche).</li>' +
    '<li><b>Choisis le niveau d\'appui</b> : niveau 1 (transmission) ou niveau 2 (échange avec l\'équipe de circonscription).</li></ol></div>';
  h += '<div class="encadre"><h4>Le rôle de l\'équipe pHARe</h4><p style="margin:0">Croiser les regards et les expériences, et surtout t\'apporter son soutien. Deux niveaux :</p><ul>' +
    '<li><b>Niveau 1 : transmission.</b> Tu envoies la fiche. Si tu souhaites un échange, l\'équipe est à ton écoute.</li>' +
    '<li><b>Niveau 2 : échange avec l\'équipe de circonscription</b>, à partir d\'une date communiquée par la circonscription.</li></ul></div>';
  h += sec("c-phare-15j", "Le suivi sur 15 jours", "#0F8F6C", "fichier", '<ul>' +
    '<li><b>1ʳᵉ semaine</b> : 1ᵉʳ entretien avec l\'élève cible (et sa famille si nécessaire), entretien avec l\'intimidateur présumé, entretien avec un témoin. Pour chacun : a-t-il reconnu le mal-être de la cible ? A-t-il proposé une solution ?</li>' +
    '<li><b>2ᵉ semaine</b> : 2ᵉ entretien avec la cible (quelles évolutions ?), puis l\'intimidateur présumé et le témoin : ont-ils remarqué le mal-être, proposé une solution, <i>appliqué</i> leur proposition ?</li>' +
    '<li><b>À la fin des 15 jours</b> : 3ᵉ entretien avec la cible (et sa famille si nécessaire), puis bilan, points de vigilance et suites à donner.</li></ul>', "");
  h += sec("c-phare-signaux", "Signaux faibles de la fiche", "#B03A48", "alerte", '<p class="muted" style="margin-top:0">Cases à cocher sur la fiche, à repérer chez l\'élève cible :</p><ul><li>Isolement</li><li>Absentéisme, décrochage</li><li>Troubles de l\'anxiété, dépression</li><li>Comportements violents</li><li>Autre</li></ul>', "");
  h += '<div class="rangee" style="margin-top:12px"><a class="btn plein" href="fiches/fiche-alerte-phare-blain-nozay.pdf" target="_blank" rel="noopener">' + ic("fichier") + 'Fiche vierge (PDF)</a><a class="btn" href="mailto:phare-blainnozay@ac-nantes.fr">' + ic("tel") + 'Écrire à l\'équipe pHARe</a><button class="btn" data-act="c-contacts">' + ic("annuaire") + 'Contacts d\'appui</button></div>';
  h += '<p class="muted">Pour une situation grave (violence, danger, signalement), passe d\'abord par l\'onglet Protéger ou préviens l\'IEN le jour même.</p>';
  return h;
};

function ligneNiv(x) {
  return '<li>' + esc(x.t) + (x.pro ? ' <button class="btn petit doux" data-act="voir-pro" data-id="' + x.pro + '">' + ic("annuaire") + '<span>Fiche</span></button>' : '') + '</li>';
}
CRISE.pages.dure = function () {
  var h = '<div class="encadre" style="border-color:var(--bad-fg)"><h4 style="color:var(--bad-fg)">Les limites à ne pas dépasser</h4><ul>' +
    CRISE.limites.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div>';
  h += '<p class="muted">Du plus proche au plus spécialisé : commence par le niveau 1, monte quand ça ne suffit pas.</p>';
  CRISE.leviers.forEach(function (n) {
    h += sec(n.id, n.titre, n.couleur, n.picto, '<ul>' + n.items.map(ligneNiv).join("") + '</ul>', "");
  });
  h += '<div class="rangee" style="margin-top:12px"><button class="btn" data-act="c-contacts">' + ic("tel") + 'Contacts d\'appui (DSDEN 44)</button></div>';
  return h + sourcesC();
};
CRISE.pages.touche = function () {
  var role = roleCrise(), g = lignesC(CRISE.touche, role);
  var h = '<div class="encadre"><h4>Ce que je fais</h4>' + listeFaire(g.mien) + '</div>';
  if (g.autre.length) h += sec("c-autre-t", role === "directeur" ? "Ce que fait l'enseignant" : "Ce que fait le directeur", "#64748B", "groupe", listeFaire(g.autre), "");
  h += sec("c-eleves", "Les autres élèves", "#0F8F6C", "groupe", '<ul>' + CRISE.autresEleves.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>', "");
  h += sec("c-famille", "Famille menaçante ou agressive", "#B03A48", "alerte", '<ul>' + CRISE.famille.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>', "");
  h += '<div class="rangee" style="margin-top:12px"><button class="btn" data-act="c-contacts">' + ic("tel") + 'Contacts d\'appui (DSDEN 44)</button></div>';
  return h + sourcesC();
};

/* ---------- Rapport d'incident : en mémoire seulement ---------- */
var RAP_NATURES = ["Violence physique envers un adulte", "Violence physique envers un élève", "Menace ou insulte", "Mise en danger de l'élève lui-même", "Fugue", "Dégradation de matériel", "Autre"];
var RAP_PREVENUS = [["famille", "La famille"], ["directeur", "Le directeur"], ["ien", "L'IEN"], ["15", "Le 15 (secours médicaux)"], ["17", "Le 17 (police ou gendarmerie)"], ["autre", "Un autre service"]];
var RAP_TXT = [
  ["avant", "Avant les faits", "Ce qui s'est passé juste avant : activité, consigne, événement déclencheur éventuel.", 3],
  ["pendant", "Les faits observés", "Ce que tu as vu et entendu, dans l'ordre, sans interprétation. Pas « il a pété les plombs » mais ce qu'il a fait.", 5],
  ["paroles", "Paroles exactes", "Les mots prononcés, entre « guillemets ».", 3],
  ["apres", "Après les faits", "Comment la situation s'est terminée, retour au calme, durée.", 3],
  ["blessures", "Blessures ou dégâts", "Qui, où sur le corps, soins donnés. Matériel abîmé.", 2],
  ["mesures", "Mesures prises", "Ce que les adultes ont fait pendant et juste après.", 3],
  ["suite", "Suite envisagée", "Rencontre avec la famille, équipe éducative, demande d'aide…", 2]
];
function rapVide() { return { date: "", heure: "", lieu: "", nature: "", avant: "", pendant: "", paroles: "", apres: "", blessures: "", mesures: "", suite: "", adultes: "", eleves: "", prev: {}, prevPrec: "", sortie: "ien" }; }
var RAP = rapVide();
function rapRempli() { return ["date", "heure", "lieu", "nature", "avant", "pendant", "paroles", "apres", "blessures", "mesures", "suite", "adultes", "eleves", "prevPrec"].some(function (k) { return (RAP[k] || "").trim(); }) || Object.keys(RAP.prev).length > 0; }

function rapLigne(t, v) { return v && String(v).trim() ? t + " : " + String(v).trim() : ""; }
function rapPrevenus() {
  var l = RAP_PREVENUS.filter(function (x) { return RAP.prev[x[0]]; }).map(function (x) { return x[1]; });
  return l.length ? l.join(", ") + (RAP.prevPrec.trim() ? " (" + RAP.prevPrec.trim() + ")" : "") : RAP.prevPrec.trim();
}
function rapQuand() { return [RAP.date ? "le " + fmtDate(RAP.date) : "", RAP.heure ? "à " + RAP.heure.replace(":", "h") : "", RAP.lieu.trim() ? ", lieu : " + RAP.lieu.trim() : ""].join(" ").replace(" ,", ",").trim(); }
function rapTexte(sortie) {
  var e = R.ecole, t = [], quand = rapQuand();
  var bloc = function (titre, v) { if ((v || "").trim()) t.push(titre + "\n" + v.trim()); };
  if (sortie === "ien") {
    t.push("RAPPORT D'INCIDENT\n" + (e.nom || "École") + (e.ville ? ", " + e.ville : "") + (e.circo ? " (" + e.circo + ")" : ""));
    if (quand) t.push("Date et lieu : " + quand);
    if (RAP.nature) t.push("Nature : " + RAP.nature);
    bloc("AVANT LES FAITS", RAP.avant); bloc("FAITS OBSERVÉS", RAP.pendant); bloc("PAROLES EXACTES", RAP.paroles); bloc("APRÈS LES FAITS", RAP.apres);
    bloc("BLESSURES OU DÉGÂTS", RAP.blessures); bloc("ADULTES PRÉSENTS (fonctions)", RAP.adultes); bloc("ÉLÈVES TÉMOINS (initiales)", RAP.eleves);
    bloc("MESURES PRISES", RAP.mesures); bloc("PERSONNES PRÉVENUES", rapPrevenus()); bloc("SUITE ENVISAGÉE", RAP.suite);
    t.push("Fait à " + (e.ville || "…") + ", le …\nNom, fonction et signature : …");
  } else if (sortie === "faits") {
    t.push("FAITS ÉTABLISSEMENT (texte à recopier)");
    if (quand) t.push("Date et lieu : " + quand);
    if (RAP.nature) t.push("Nature des faits : " + RAP.nature);
    bloc("Description", RAP.pendant); bloc("Conséquences (blessures, dégâts)", RAP.blessures); bloc("Mesures prises", RAP.mesures); bloc("Personnes informées", rapPrevenus());
    t.push("Indique le niveau de gravité dans Faits établissement : les faits de gravité 2 et 3 sont à déclarer.");
  } else {
    t.push("FICHE RSST (texte à recopier, sans aucun nom)");
    if (quand) t.push("Date et lieu : " + quand);
    if (RAP.nature) t.push("Nature : " + RAP.nature);
    bloc("Description des faits", RAP.pendant); bloc("Conséquences", RAP.blessures); bloc("Mesures prises", RAP.mesures);
    t.push("Relis : ni nom d'élève, ni nom de collègue, ni paroles de l'élève.");
  }
  return rapRempli() ? t.join("\n\n") : "";
}
function rapControle() {
  var av = [];
  if (!rapRempli()) return "";
  var tout = horsGuillemets([RAP.avant, RAP.pendant, RAP.apres, RAP.mesures, RAP.suite].join("\n")).toLowerCase();
  PROTEGER.mots.forEach(function (m) { var f = tout.match(new RegExp("(" + m.re + ")[a-zàâçéèêëîïôûùüÿœ]*", "i")); if (f) av.push("« " + f[0] + " » : " + m.conseil); });
  if (RAP.paroles.trim() && !/[«"“]/.test(RAP.paroles)) av.push("Paroles exactes : mets les mots entre guillemets.");
  if (!RAP.date) av.push("Ajoute la date des faits.");
  if (RAP.eleves.trim() && /[a-zéèêëàâîïôûùç]{4,}/.test(RAP.eleves)) av.push("Élèves témoins : écris seulement les initiales, pas les prénoms.");
  if (!av.length) return '<div class="ok-msg">' + ic("ok") + ' Aucun mot de jugement repéré. Relis quand même : des faits, datés, sans interprétation.</div>';
  return av.map(function (a) { return '<div class="mot-repere">' + ic("alerte") + ' ' + esc(a) + '</div>'; }).join("");
}
function majRap() {
  var s = document.getElementById("rap-sortie"), c = document.getElementById("rap-controle");
  if (s) s.textContent = rapTexte(RAP.sortie) || "Le texte apparaît ici au fur et à mesure.";
  if (c) c.innerHTML = rapControle();
}
function champRap(k, titre, aide, rows) {
  return '<div class="champ"><label for="rap-' + k + '">' + titre + '</label><p class="muted" style="margin:0 0 6px;font-size:14px">' + aide + '</p><textarea id="rap-' + k + '" data-rap="' + k + '" rows="' + (rows || 3) + '">' + esc(RAP[k]) + '</textarea></div>';
}
function vueRapport() {
  var h = '<div class="bandeau-brouillon">' + ic("info") + '<div style="flex:1"><b>Rien n\'est enregistré</b>, ni sur l\'appareil ni sur internet. Si tu recharges ou fermes la page, le texte est perdu : copie-le ou imprime-le. Pour les élèves, écris seulement les initiales.</div><button class="btn petit danger" data-act="c-rap-effacer">' + ic("poubelle") + 'Effacer</button></div>';
  h += '<div class="rangee voir-texte" style="margin-bottom:10px"><button class="btn petit doux" data-act="c-rap-aller">' + ic("bas") + '<span>Aller au texte</span></button></div>';
  h += '<div class="deux"><div>';
  h += sec("rap-quand", "Quand et où", "#2453C7", "horloge",
    '<div class="grille2"><div class="champ"><label for="rap-date">Date</label><input id="rap-date" type="date" data-rap="date" value="' + esc(RAP.date) + '"></div><div class="champ"><label for="rap-heure">Heure</label><input id="rap-heure" type="time" data-rap="heure" value="' + esc(RAP.heure) + '"></div></div>' +
    '<div class="champ"><label for="rap-lieu">Lieu</label><input id="rap-lieu" data-rap="lieu" value="' + esc(RAP.lieu) + '" placeholder="classe, cour, couloir…"></div>' +
    '<div class="champ"><label for="rap-nature">Nature des faits</label><select id="rap-nature" data-rap="nature"><option value="">Choisir…</option>' + RAP_NATURES.map(function (n) { return '<option' + (RAP.nature === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join("") + '</select></div>', "");
  h += sec("rap-faits", "Ce qui s'est passé", "#D97706", "crayon", RAP_TXT.slice(0, 4).map(function (x) { return champRap(x[0], x[1], x[2], x[3]); }).join(""), "");
  h += sec("rap-qui", "Qui était là", "#7C3AED", "groupe",
    '<div class="champ"><label for="rap-adultes">Adultes présents (fonctions)</label><input id="rap-adultes" data-rap="adultes" value="' + esc(RAP.adultes) + '" placeholder="enseignante, AESH, directeur…"></div>' +
    '<div class="champ"><label for="rap-eleves">Élèves témoins (initiales)</label><input id="rap-eleves" data-rap="eleves" value="' + esc(RAP.eleves) + '" placeholder="A.B., C.D."></div>', "");
  h += sec("rap-suite", "Conséquences et suites", "#B03A48", "bouclier", RAP_TXT.slice(4).map(function (x) { return champRap(x[0], x[1], x[2], x[3]); }).join("") +
    '<div class="champ"><label>Personnes prévenues</label>' + RAP_PREVENUS.map(function (x) { return '<label class="coche"><input type="checkbox" data-rapprev="' + x[0] + '" ' + (RAP.prev[x[0]] ? "checked" : "") + '><span>' + x[1] + '</span></label>'; }).join("") +
    '<input data-rap="prevPrec" value="' + esc(RAP.prevPrec) + '" placeholder="heure, par qui, ce qui a été dit" aria-label="Précisions"></div>', "");
  h += '</div><div class="apercu-col" id="rap-apercu"><div class="rangee" style="margin-bottom:10px" role="group" aria-label="Texte à produire">' +
    [["ien", "Rapport à l'IEN"], ["faits", "Faits établissement"], ["rsst", "Fiche RSST"]].map(function (x) { return '<button class="btn petit' + (RAP.sortie === x[0] ? ' plein' : '') + '" data-act="c-rap-sortie" data-v="' + x[0] + '" aria-pressed="' + (RAP.sortie === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
    '<div class="rangee" style="margin-bottom:10px"><button class="btn plein" data-act="c-rap-copier">' + ic("copier") + 'Copier le texte</button><button class="btn" data-act="c-rap-imprimer">' + ic("fichier") + 'Imprimer</button></div>' +
    '<div id="rap-controle">' + rapControle() + '</div><div class="ip-sortie" id="rap-sortie">' + esc(rapTexte(RAP.sortie) || "Le texte apparaît ici au fur et à mesure.") + '</div></div></div>';
  return h;
}
function copierRap() {
  var t = rapTexte(RAP.sortie); if (!t) { toast("Le texte est vide"); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast("Texte copié"); }, function () { repli(t); }); else repli(t);
}
function imprimerRap() {
  var t = rapTexte(RAP.sortie); if (!t) { toast("Le texte est vide"); return; }
  imprimer('<div class="fiche"><div style="white-space:pre-wrap">' + esc(t) + '</div></div>');
}
function effacerRap() {
  if (!rapRempli()) { toast("Le rapport est déjà vide"); return; }
  if (confirm("Effacer tout le rapport ? Il n'est enregistré nulle part : il sera perdu.")) { RAP = rapVide(); rendre(); toast("Rapport effacé"); }
}

/* ---------- Protocole de l'école : propositions modifiables, enregistrées sur l'appareil (R.protocole) ---------- */
CRISE.protoGroupes = [["alerter", "Alerter", "#B03A48", "alerte"], ["abri", "Mettre à l'abri", "#0F8F6C", "ecole"], ["appeler", "Appeler et écrire", "#2453C7", "tel"], ["nums", "Numéros", "#475166", "fichier"]];
CRISE.protocole = [
  { g: "alerter", id: "signal", titre: "Signal pour appeler de l'aide", def: "Un adulte appelle à voix haute « j'ai besoin d'aide » dans le couloir, ou prévient le directeur par téléphone ou par message. Tous les adultes de l'école, remplaçants compris, connaissent ce signal." },
  { g: "alerter", id: "vient", titre: "Qui vient", def: "Le directeur ou, à défaut, l'adulte le plus proche et disponible vient aussitôt. Un second adulte reste disponible pour la classe." },
  { g: "abri", id: "accueil", titre: "Classe d'accueil", def: "La classe rejoint la classe voisine, accompagnée par un adulte, pendant que l'enseignant reste avec l'élève." },
  { g: "abri", id: "refuge", titre: "Lieu calme et surveillé", def: "Un lieu calme de l'école (par exemple le bureau du directeur ou une salle libre). L'élève n'y est jamais laissé seul." },
  { g: "abri", id: "fugue", titre: "Si l'élève s'enfuit", def: "Un adulte reste avec la classe, un autre cherche l'élève, le directeur appelle le 17 puis la famille." },
  { g: "appeler", id: "famille", titre: "Qui prévient la famille", def: "Le directeur, le jour même, de vive voix puis par écrit." },
  { g: "appeler", id: "secours", titre: "Qui appelle le 15 ou le 17", def: "L'adulte présent, sans attendre : le 15 pour une blessure ou un malaise, le 17 pour un danger grave, une intrusion ou un élève sorti de l'école." },
  { g: "appeler", id: "ecrit", titre: "Qui écrit", def: "L'adulte témoin rédige un rapport factuel le jour même. Le directeur le complète, informe l'IEN et déclare le fait si nécessaire." },
  { g: "nums", id: "numeros", titre: "Numéros utiles", def: "Secours médicaux : 15 · Police et gendarmerie : 17 · Pompiers : 18 · Enfance en danger : 119\nDirecteur : …\nIEN de la circonscription : …\nMairie : …" }
];
function valProto(c) { var v = R.protocole && R.protocole[c.id]; return typeof v === "string" ? v : c.def; }
function carteEcoleC() {
  var ids = ["signal", "vient", "accueil", "refuge"], L = CRISE.protocole.filter(function (c) { return ids.indexOf(c.id) >= 0; });
  return sec("c-ecole", "Dans notre école", "#B03A48", "ecole", '<dl class="gloss">' + L.map(function (c) { return '<dt>' + esc(c.titre) + '</dt><dd>' + esc(valProto(c)) + '</dd>'; }).join("") + '</dl>' +
    '<button class="btn petit" data-act="c-page" data-v="protocole">' + ic("crayon") + '<span>Modifier le protocole</span></button>', "");
}
function vueProtocole() {
  var h = '<div class="bandeau-brouillon">' + ic("info") + '<div style="flex:1">Ce sont des <b>propositions générales</b> : modifie-les pour ton école. Elles sont enregistrées sur cet appareil, jamais envoyées, et sans nom d\'élève.</div></div>';
  h += '<div class="rangee" style="margin-bottom:12px"><button class="btn plein" data-act="c-proto-imprimer">' + ic("fichier") + 'Imprimer (A4)</button><button class="btn petit danger" data-act="c-proto-reinit">' + ic("annuler") + '<span>Remettre les propositions</span></button></div>';
  CRISE.protoGroupes.forEach(function (g) {
    h += sec("c-pr-" + g[0], g[1], g[2], g[3], CRISE.protocole.filter(function (c) { return c.g === g[0]; }).map(function (c) {
      return '<div class="champ"><label for="pr-' + c.id + '">' + esc(c.titre) + '</label><textarea id="pr-' + c.id + '" data-proto="' + c.id + '" rows="' + (c.id === "numeros" ? 5 : 3) + '">' + esc(valProto(c)) + '</textarea></div>';
    }).join(""), "");
  });
  return h;
}
function majProto(id, v) {
  var c = CRISE.protocole.find(function (x) { return x.id === id; }); if (!c) return;
  if (!R.protocole || typeof R.protocole !== "object") R.protocole = {};
  if (v === c.def) delete R.protocole[id]; else R.protocole[id] = v;
  R.protocole._maj = new Date().toISOString().slice(0, 10);
  sauverR();
}
function reinitProto() {
  if (confirm("Remettre toutes les propositions d'origine ? Tes modifications du protocole seront perdues.")) { R.protocole = {}; sauverR(); rendre(); toast("Propositions remises"); }
}
function imprimerProto() {
  var e = R.ecole, maj = R.protocole && R.protocole._maj ? fmtDate(R.protocole._maj) : fmtDate(new Date().toISOString().slice(0, 10));
  var h = '<div class="fiche"><div class="ent">' + esc((e.nom || "École") + (e.ville ? ", " + e.ville : "")) + (e.circo ? " · " + esc(e.circo) : "") + '</div><h1>Protocole de crise</h1><div class="ent">Un élève dont le comportement met en danger la classe ou lui-même. Mis à jour le ' + esc(maj) + '.</div>';
  CRISE.protoGroupes.forEach(function (g) {
    h += '<h2>' + esc(g[1]) + '</h2>';
    CRISE.protocole.filter(function (c) { return c.g === g[0]; }).forEach(function (c) { h += '<p style="margin:6px 0"><b>' + esc(c.titre) + '</b><br><span style="white-space:pre-wrap">' + esc(valProto(c)) + '</span></p>'; });
  });
  h += '<div class="cadre"><b>Toujours</b> : l\'élève n\'est jamais laissé seul sans surveillance ; l\'intervention physique n\'est possible qu\'en cas de danger grave et immédiat pour l\'élève ou pour autrui ; on écrit les faits le jour même.</div></div>';
  imprimer(h);
}
