/* Orienter un élève : données (contenu du répertoire, constats, aides, formation).
   Modifier ici le contenu, sans toucher au code de index.html.
   Dernière vérification des prises en charge : novembre 2026 ; orientations MDPH : 6 décembre 2026. */

// Catégories du répertoire
const CATEGORIES = [
  { id: "ecole", nom: "À l'école", couleur: "#2453C7", picto: "ecole" },
  { id: "sante", nom: "Santé", couleur: "#0F8F6C", picto: "sante" },
  { id: "structure", nom: "Structures", couleur: "#7C3AED", picto: "structure" },
  { id: "dispositif", nom: "Dispositifs", couleur: "#D97706", picto: "fichier" },
  { id: "scolaire", nom: "Orientations scolaires", couleur: "#BE185D", picto: "ecole" },
  { id: "medicosocial", nom: "Établissements et services", couleur: "#4D7C0F", picto: "structure" },
  { id: "parents", nom: "Soutien aux parents (avec leur accord)", couleur: "#0E7490", picto: "coeur" },
  { id: "justice", nom: "Mesures du juge des enfants", couleur: "#B42318", picto: "alerte" }
];

// Niveaux de coût : texte court affiché en pastille
const COUTS = {
  gratuit: { txt: "Gratuit", cls: "ok" },
  rembourse: { txt: "Remboursé", cls: "info" },
  partiel: { txt: "Remboursé en partie", cls: "warn" },
  payant: { txt: "Non remboursé hors dispositif", cls: "bad" },
  revenus: { txt: "Participation selon les revenus", cls: "warn" }
};

// Répertoire : professionnels, structures, dispositifs
// ordo : ce qu'il faut pour y aller ; cout : clé de COUTS + précision
const PROS = [
  // ---------- À l'école ----------
  { id: "psyen", cat: "ecole", nom: "Psychologue de l'Éducation nationale", court: "La psychologue scolaire",
    sert: "Observe l'élève en classe, fait des bilans psychologiques, reçoit l'enfant et sa famille, conseille l'équipe. Elle aide à comprendre ce qui bloque et prépare, si besoin, une orientation ou un dossier MDPH.",
    quand: ["Difficultés qui durent malgré les aides de la classe", "Comportement ou émotions qui inquiètent", "Avant une équipe éducative ou une demande MDPH", "Doute sur ce qui relève de l'école ou du soin"],
    acces: ["L'enseignant remplit la demande d'aide au RASED", "La psychologue rencontre l'enseignant puis la famille", "Un bilan ne se fait qu'avec l'accord écrit des parents"],
    ordo: "Via l'école, accord des parents", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Variable selon le secteur",
    famille: "La psychologue de l'école peut rencontrer votre enfant et vous-même pour mieux comprendre ses difficultés. C'est gratuit et confidentiel.",
    parler: "Présenter la psychologue comme une personne de l'école qui aide à comprendre, pas comme un « psy » qui soigne." },
  { id: "rasede", cat: "ecole", nom: "Enseignant spécialisé (aide pédagogique)", court: "RASED, maître E",
    sert: "Aide en petit groupe les élèves qui ont des difficultés d'apprentissage persistantes (lecture, écriture, numération), en lien avec l'enseignant.",
    quand: ["Écart qui se creuse en lecture ou en mathématiques", "Les aides en classe et les APC ne suffisent pas"],
    acces: ["Demande d'aide au RASED par l'enseignant", "Les parents sont informés"],
    ordo: "Via l'école", cout: "gratuit", coutTxt: "Gratuit.", delai: "Selon les priorités du RASED",
    famille: "Un enseignant spécialisé peut prendre votre enfant en petit groupe pour l'aider dans ses apprentissages.",
    parler: "C'est une aide de l'école, en plus de la classe." },
  { id: "rasedg", cat: "ecole", nom: "Enseignant spécialisé (aide relationnelle)", court: "RASED, maître G",
    sert: "Aide l'élève qui a du mal à trouver sa place d'élève : entrer dans les apprentissages, respecter le cadre, gérer ses émotions face au travail. Ce poste n'existe pas dans tous les secteurs.",
    quand: ["Difficulté à se mettre au travail ou à accepter le cadre", "Manque de confiance, peur de l'erreur"],
    acces: ["Demande d'aide au RASED par l'enseignant", "Les parents sont informés"],
    ordo: "Via l'école", cout: "gratuit", coutTxt: "Gratuit.", delai: "Selon les priorités du RASED",
    famille: "Un enseignant spécialisé peut aider votre enfant à se sentir mieux à l'école et à entrer dans le travail.",
    parler: "Insister sur la confiance et le plaisir d'apprendre." },
  { id: "medscol", cat: "ecole", nom: "Médecin de l'Éducation nationale", court: "Le médecin scolaire",
    sert: "Fait la visite médicale de la 6e année, donne son avis pour un PAP ou un PAI, fait le lien avec les médecins de la famille et peut orienter vers un bilan ou vers la PCO.",
    quand: ["Suspicion de trouble des apprentissages (avant un PAP)", "Problème de santé qui gêne la scolarité", "Famille sans médecin traitant"],
    acces: ["Demande par la direction de l'école", "La famille est informée et peut être reçue"],
    ordo: "Via la direction", cout: "gratuit", coutTxt: "Gratuit.", delai: "Souvent long : peu de médecins scolaires",
    famille: "Le médecin de l'Éducation nationale peut recevoir votre enfant à l'école. C'est gratuit.",
    parler: "Utile quand la famille n'a pas de médecin traitant." },
  { id: "infscol", cat: "ecole", nom: "Infirmier ou infirmière scolaire", court: "Infirmerie scolaire",
    sert: "Écoute, fait des dépistages (vue, audition), conseille les familles. En primaire, il ou elle est souvent rattaché(e) au collège du secteur.",
    quand: ["Dépistage de la vue ou de l'audition", "Questions de santé, d'hygiène, de sommeil"],
    acces: ["Demande par la direction de l'école"],
    ordo: "Via la direction", cout: "gratuit", coutTxt: "Gratuit.", delai: "Variable",
    famille: "L'infirmier ou l'infirmière scolaire peut faire un dépistage et vous conseiller. C'est gratuit.",
    parler: "" },

  // ---------- Santé ----------
  { id: "medecin", cat: "sante", nom: "Médecin traitant ou pédiatre", court: "La porte d'entrée",
    sert: "Examine l'enfant, cherche une cause médicale, prescrit les bilans (orthophonie, orthoptie, examens des yeux et des oreilles) et oriente vers les spécialistes ou la PCO. C'est presque toujours la première étape.",
    quand: ["Toute inquiétude sur le développement", "Avant tout bilan qui demande une ordonnance"],
    acces: ["La famille prend rendez-vous", "Elle apporte le courrier de l'école"],
    ordo: "Accès direct", cout: "rembourse", coutTxt: "Remboursé par l'Assurance maladie et la mutuelle.", delai: "Quelques jours à quelques semaines",
    famille: "Le médecin de votre enfant est la première personne à voir. Apportez-lui le courrier de l'école : il pourra prescrire les bilans utiles.",
    parler: "Toujours passer par le médecin : c'est lui qui oriente, pas l'école." },
  { id: "pmi", cat: "ecole", nom: "PMI (protection maternelle et infantile)", court: "Enfants de 0 à 6 ans",
    sert: "Service du Département pour les enfants de moins de 6 ans : bilan de santé en maternelle (vers 3-4 ans) à l'école, consultations gratuites, dépistages, orientation.",
    quand: ["Inquiétude en maternelle", "Famille sans médecin traitant", "Bilan de santé de moyenne section"],
    acces: ["La famille appelle l'espace départemental des solidarités (EDS) de son secteur", "Ou l'école en parle au médecin de PMI lors du bilan en maternelle"],
    ordo: "Accès direct", cout: "gratuit", coutTxt: "Gratuit.", delai: "Variable",
    famille: "La PMI accueille gratuitement les enfants de moins de 6 ans pour des consultations et des bilans.",
    parler: "" },
  { id: "ortho", cat: "sante", nom: "Orthophoniste", court: "Langage oral et écrit",
    sert: "Évalue et rééduque la compréhension, la parole, le langage oral, puis la lecture, l'orthographe et le raisonnement mathématique (dyscalculie).",
    quand: ["Langage difficile à comprendre ou très pauvre pour l'âge", "Lecture qui ne se met pas en place", "Orthographe très éloignée du niveau de la classe", "Grandes difficultés avec les nombres"],
    acces: ["Le médecin prescrit un bilan orthophonique", "La famille inscrit l'enfant sur Allo-Ortho et appelle plusieurs cabinets", "Elle rappelle chaque mois pour rester sur les listes"],
    ordo: "Ordonnance du médecin", cout: "rembourse", coutTxt: "Remboursé à 60 % par l'Assurance maladie, le reste par la mutuelle.", delai: "Souvent plusieurs mois, parfois plus d'un an",
    famille: "L'orthophoniste aide l'enfant à mieux comprendre, parler et prononcer, puis à lire et à écrire. Il faut une ordonnance du médecin. Les séances sont remboursées.",
    parler: "Conseiller d'agir vite à cause des délais, et de faire les démarches en parallèle.",
    lien: { url: "https://app.allo-ortho.com/", txt: "Allo-Ortho : liste d'attente commune" } },
  { id: "orthoptiste", cat: "sante", nom: "Orthoptiste", court: "Utilisation des yeux",
    sert: "Évalue et rééduque la façon dont les yeux travaillent ensemble : suivre une ligne, passer du tableau au cahier, garder la vision nette sans fatigue. Ne remplace pas l'ophtalmologiste pour les lunettes.",
    quand: ["Saute des lignes, se perd dans le texte", "Copie difficile", "Fatigue ou maux de tête à la lecture"],
    acces: ["Le médecin ou l'ophtalmologiste prescrit un bilan orthoptique"],
    ordo: "Ordonnance du médecin", cout: "rembourse", coutTxt: "Remboursé à 60 % par l'Assurance maladie, le reste par la mutuelle.", delai: "Quelques semaines",
    famille: "L'orthoptiste vérifie comment les yeux de votre enfant travaillent ensemble pour lire et copier. Il faut une ordonnance. C'est remboursé.",
    parler: "" },
  { id: "ophtalmo", cat: "sante", nom: "Ophtalmologiste", court: "La vue",
    sert: "Médecin des yeux : mesure la vue, prescrit des lunettes, soigne un strabisme ou une maladie de l'œil.",
    quand: ["Se rapproche de la feuille, plisse les yeux", "Œil qui dévie", "Lunettes jamais contrôlées"],
    acces: ["La famille prend rendez-vous directement, sans passer par le médecin traitant", "Délais souvent longs : le demander tôt"],
    ordo: "Accès direct", cout: "rembourse", coutTxt: "Remboursé (dépassements d'honoraires possibles selon le médecin).", delai: "Souvent plusieurs mois",
    famille: "L'ophtalmologiste contrôle la vue de votre enfant. Vous pouvez prendre rendez-vous directement. C'est remboursé.",
    parler: "" },
  { id: "orl", cat: "sante", nom: "ORL et bilan d'audition", court: "Les oreilles",
    sert: "Médecin des oreilles, du nez et de la gorge : vérifie l'audition, soigne les otites à répétition, pose si besoin des aérateurs (yoyos).",
    quand: ["Fait répéter, ne réagit pas quand on l'appelle de dos", "Otites fréquentes", "Retard de langage : toujours vérifier l'audition"],
    acces: ["Passer d'abord par le médecin, qui regarde les oreilles et adresse à l'ORL"],
    ordo: "Sur conseil du médecin", cout: "rembourse", coutTxt: "Remboursé (dépassements possibles).", delai: "Quelques semaines à quelques mois",
    famille: "L'ORL vérifie que votre enfant entend bien. Parlez-en d'abord à son médecin. C'est remboursé.",
    parler: "Avant tout bilan de langage, vérifier l'audition." },
  { id: "psychomot", cat: "sante", nom: "Psychomotricien", court: "Le corps et les gestes",
    sert: "Travaille la coordination, l'équilibre, le schéma corporel, le tonus, le graphisme, les repères dans l'espace et le temps, et la gestion de l'agitation et des émotions par le corps.",
    quand: ["Maladresse, gestes raides ou mal coordonnés", "Graphisme très difficile", "Agitation, difficulté à se poser", "Repères dans l'espace ou le temps fragiles"],
    acces: ["Le médecin rédige une ordonnance", "Pris en charge si l'enfant passe par la PCO, le CMP, le CAMSP ou le CMPP", "En libéral, la famille paie les séances"],
    ordo: "Ordonnance du médecin", cout: "payant", coutTxt: "Non remboursé en libéral (environ 40 à 60 € la séance). Gratuit via la PCO, le CMP, le CAMSP ou le CMPP. Certaines mutuelles et l'AEEH (MDPH) peuvent aider.", delai: "Variable",
    famille: "Le psychomotricien aide l'enfant à mieux maîtriser son corps et ses gestes. En cabinet, ce n'est pas remboursé. C'est gratuit en passant par la PCO ou le CMP.",
    parler: "Expliquer tout de suite les voies gratuites, sinon la famille renonce." },
  { id: "ergo", cat: "sante", nom: "Ergothérapeute", court: "Autonomie et écriture",
    sert: "Aide l'enfant à être plus autonome dans les gestes du quotidien et de l'école : tenir un crayon, écrire, découper, s'habiller, s'organiser. Propose des outils (ordinateur, matériel adapté) et des aménagements.",
    quand: ["Écriture lente, illisible ou douloureuse", "Difficulté avec ciseaux, règle, compas", "Habillage, repas difficiles pour l'âge", "Besoin d'un outil de compensation (ordinateur)"],
    acces: ["Le médecin rédige une ordonnance", "Pris en charge via la PCO, certains CMP, CAMSP ou SESSAD", "En libéral, la famille paie les séances"],
    ordo: "Ordonnance du médecin", cout: "payant", coutTxt: "Non remboursé en libéral (bilan souvent 150 à 250 €). Gratuit via la PCO. Certaines mutuelles et l'AEEH (MDPH) peuvent aider.", delai: "Variable",
    famille: "L'ergothérapeute aide l'enfant dans les gestes du quotidien et de l'école, comme écrire ou s'habiller. En cabinet, ce n'est pas remboursé. C'est gratuit en passant par la PCO.",
    parler: "" },
  { id: "psychologue", cat: "sante", nom: "Psychologue en cabinet", court: "Émotions et comportement",
    sert: "Écoute l'enfant et sa famille, aide à exprimer et gérer les émotions (peurs, colères, tristesse), accompagne après un événement difficile.",
    quand: ["Anxiété, peurs, pleurs fréquents", "Colères, opposition", "Événement familial difficile"],
    acces: ["Accès direct, sans ordonnance, chez un psychologue du dispositif Mon soutien psy", "Annuaire sur ameli.fr"],
    ordo: "Sans ordonnance", cout: "rembourse", coutTxt: "Mon soutien psy, dès 3 ans : 12 séances par an, 60 % payés directement par l'Assurance maladie, le reste par la mutuelle.", delai: "Quelques semaines",
    famille: "Un psychologue peut aider votre enfant à mieux vivre ses émotions. Avec le dispositif Mon soutien psy, 12 séances par an sont remboursées, sans ordonnance.",
    parler: "Ne pas confondre avec la psychologue de l'Éducation nationale, gratuite.",
    lien: { url: "https://monsoutienpsy.ameli.fr/", txt: "Mon soutien psy (ameli.fr)" } },
  { id: "neuropsy", cat: "sante", nom: "Neuropsychologue", court: "Attention, mémoire, raisonnement",
    sert: "Fait un bilan détaillé du fonctionnement de la pensée : attention, mémoire, organisation, raisonnement. Utile quand on soupçonne un trouble de l'attention, un trouble dys ou un haut potentiel.",
    quand: ["Attention très fragile", "Grand écart entre l'oral et l'écrit", "Profil qui interroge, sur avis du médecin"],
    acces: ["Sur conseil du médecin ou de la PCO"],
    ordo: "Sur conseil du médecin", cout: "payant", coutTxt: "Non remboursé (bilan souvent 300 à 500 €). Pris en charge via la PCO.", delai: "Variable",
    famille: "Le neuropsychologue fait un bilan de l'attention, de la mémoire et du raisonnement. Ce n'est pas remboursé en cabinet, mais c'est gratuit via la PCO.",
    parler: "" },
  { id: "pedopsy", cat: "sante", nom: "Pédopsychiatre", court: "Médecin du psychisme de l'enfant",
    sert: "Médecin spécialiste : évalue les troubles du comportement, de l'attention (TDAH), de l'humeur ou de la relation (TSA), pose un diagnostic et peut prescrire un traitement.",
    quand: ["Comportement très difficile ou souffrance importante", "Suspicion de TDAH ou de trouble du spectre autistique, sur avis du médecin"],
    acces: ["Le plus souvent par le CMP", "En cabinet, sur orientation du médecin"],
    ordo: "Sur conseil du médecin", cout: "rembourse", coutTxt: "Remboursé (gratuit au CMP).", delai: "Souvent long",
    famille: "Le pédopsychiatre est un médecin qui aide les enfants dont le comportement ou les émotions posent problème. Au CMP, c'est gratuit.",
    parler: "Mot qui peut faire peur : parler plutôt du CMP et de son équipe." },
  { id: "crtla", cat: "sante", nom: "Centre référent des troubles du langage et des apprentissages", court: "Cas complexes (CHU)",
    sert: "Équipe hospitalière qui fait des bilans complets quand les troubles sont sévères, multiples ou que le diagnostic reste incertain.",
    quand: ["Troubles sévères ou associés", "Bilans de ville contradictoires"],
    acces: ["Uniquement sur demande d'un médecin"],
    ordo: "Sur demande du médecin", cout: "rembourse", coutTxt: "Pris en charge par l'Assurance maladie.", delai: "Long",
    famille: "", parler: "" },

  // ---------- Structures ----------
  { id: "pco", cat: "structure", nom: "PCO (plateforme de coordination et d'orientation)", court: "Troubles du développement, 0 à 12 ans",
    sert: "Organise et finance pendant un an des bilans et des séances (psychomotricien, ergothérapeute, psychologue, neuropsychologue) quand le développement inquiète, sans attendre un diagnostic. Coordonne les professionnels.",
    quand: ["Plusieurs domaines touchés (langage, motricité, attention, relations)", "Suspicion de trouble du neurodéveloppement (TSA, TDAH, troubles dys, retard global)"],
    acces: ["Le médecin (traitant, pédiatre, PMI, scolaire) remplit le formulaire d'adressage", "L'enseignant peut remplir le questionnaire de l'école, joint au dossier", "La PCO contacte la famille"],
    ordo: "Sur demande écrite du médecin", cout: "gratuit", coutTxt: "Gratuit : aucune avance de frais. Les professionnels sont payés directement par l'Assurance maladie.", delai: "Quelques semaines à quelques mois",
    famille: "La PCO aide les enfants dont le développement inquiète, sans attendre un diagnostic. Elle organise des bilans et des séances, gratuitement. C'est le médecin qui fait la demande.",
    parler: "Présenter la PCO comme une aide pour avancer vite, pas comme un diagnostic." },
  { id: "cmp", cat: "structure", nom: "CMP (centre médico-psychologique)", court: "Soins publics, enfants et adolescents",
    sert: "Lieu de consultation public : une équipe (médecin, psychologue, psychomotricien, orthophoniste, ergothérapeute…) reçoit l'enfant et ses parents pour des difficultés de développement, de langage, de motricité, de comportement ou d'adaptation à l'école, puis propose un suivi.",
    quand: ["Comportement ou émotions qui inquiètent", "Besoin de psychomotricité sans moyen de payer", "Difficultés qui touchent plusieurs domaines"],
    acces: ["La famille appelle elle-même le secrétariat", "Elle peut dire que la démarche fait suite à une demande de l'équipe éducative", "Un courrier du médecin appuie la demande, sans être obligatoire"],
    ordo: "Sans ordonnance", cout: "gratuit", coutTxt: "Gratuit : pris en charge à 100 %, sans avance de frais.", delai: "Souvent plusieurs mois : appeler tôt",
    famille: "Le CMP accueille gratuitement les enfants qui ont des difficultés de développement, de comportement ou à l'école. Une équipe rencontre votre enfant et vous propose un suivi. Vous appelez vous-même, sans ordonnance.",
    parler: "Rassurer : ce n'est pas un hôpital, c'est un lieu de consultation." },
  { id: "cmpp", cat: "structure", nom: "CMPP (centre médico-psycho-pédagogique)", court: "Difficultés d'apprentissage et de comportement",
    sert: "Équipe (médecin, psychologue, orthophoniste, psychomotricien, éducateur) qui reçoit les enfants en difficulté d'apprentissage, de comportement ou d'adaptation scolaire. Proche du CMP, mais géré par une association.",
    quand: ["Difficultés d'apprentissage associées à des difficultés de comportement", "Besoin de plusieurs rééducations"],
    acces: ["La famille appelle directement", "Premier rendez-vous avec un médecin ou un psychologue"],
    ordo: "Sans ordonnance", cout: "gratuit", coutTxt: "Gratuit : pris en charge à 100 % par l'Assurance maladie.", delai: "Souvent plusieurs mois",
    famille: "Le CMPP accueille gratuitement les enfants qui ont des difficultés à l'école. Vous appelez vous-même, sans ordonnance.",
    parler: "" },
  { id: "camsp", cat: "structure", nom: "CAMSP (centre d'action médico-sociale précoce)", court: "Enfants de 0 à 6 ans",
    sert: "Dépiste et accompagne les tout-petits qui ont un retard ou un trouble du développement : bilans et rééducations (psychomotricité, orthophonie, kinésithérapie…).",
    quand: ["Inquiétude en maternelle sur plusieurs domaines", "Retard global de développement"],
    acces: ["La famille appelle directement, ou sur conseil du médecin ou de la PMI"],
    ordo: "Sans ordonnance", cout: "gratuit", coutTxt: "Gratuit : pris en charge à 100 % par l'Assurance maladie.", delai: "Souvent plusieurs mois",
    famille: "Le CAMSP accompagne gratuitement les enfants de moins de 6 ans dont le développement inquiète.",
    parler: "" },
  { id: "mdph", cat: "structure", nom: "MDPH (maison départementale des personnes handicapées)", court: "AESH, matériel, aides financières",
    sert: "Examine les demandes liées à un handicap : AESH, matériel pédagogique adapté (ordinateur), orientation (ULIS, SESSAD), AEEH (aide financière qui peut payer des séances non remboursées). Met en place le PPS.",
    quand: ["Difficultés durables et importantes malgré les aides", "Besoin d'une aide humaine ou d'un ordinateur", "Besoin de rééducations coûteuses"],
    acces: ["La famille remplit le dossier", "Le médecin remplit le certificat médical", "L'école remplit le GEVA-Sco, souvent lors d'une équipe éducative"],
    ordo: "Certificat médical obligatoire", cout: "gratuit", coutTxt: "Gratuit.", delai: "Plusieurs mois de traitement",
    famille: "La MDPH peut accorder des aides pour la scolarité (accompagnant, matériel) et une aide financière. C'est la famille qui fait la demande.",
    parler: "Le mot « handicap » fait peur : expliquer que c'est l'accès à des aides." },

  // ---------- Dispositifs ----------
  { id: "ppre",
    cat: "dispositif",
    nom: "PPRE (programme personnalisé de réussite éducative)",
    court: "Aide pédagogique de l'école, sur une période courte",
    sert: "Programme écrit pour un élève qui risque de ne pas maîtriser certaines connaissances et compétences attendues en fin de cycle : quelques objectifs précis, les actions prévues, une période courte et renouvelable, une évaluation des progrès. Sans démarche médicale.",
    quand: ["Difficultés d'apprentissage repérées en classe", "Risque de ne pas atteindre les attendus de fin de cycle"],
    accesTitre: "Les étapes",
    acces: ["Repérer les besoins : évaluer les difficultés et s'appuyer sur ce que l'élève sait déjà.", "Rédiger : l'enseignant de la classe et le directeur (et, si besoin, d'autres enseignants). Le PPRE précise les compétences travaillées, les objectifs, les personnes impliquées, la période, les intervenants extérieurs (orthophoniste, psychologue) et les partenaires (soutien scolaire de la mairie, associations, réussite éducative).", "Associer la famille : le directeur lui explique l'organisation et lui permet de s'impliquer, y compris en dehors de l'école.", "Mettre en œuvre : en classe, et en complément avec le RASED ou les APC.", "Évaluer au regard des compétences travaillées, puis arrêter ou poursuivre, en révisant les objectifs si besoin."],
    ordo: "Via l'école",
    cout: "gratuit",
    coutTxt: "Gratuit.",
    delai: "Période courte, renouvelable",
    savoir: ["Si la difficulté dure et vient d'un trouble des apprentissages, un PAP remplace le PPRE.", "Le PPRE peut être rédigé dans le LPI (voir sa fiche)."],
    docs: [],
    sources: [{"t": "Académie de Nantes : le PPRE", "u": "https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles/le-programme-personnalise-de-reussite-educative-ppre", "aca": true}, {"t": "Éduscol : les programmes personnalisés de réussite éducative", "u": "https://eduscol.education.fr/858/les-programmes-personnalises-de-reussite-educative", "aca": false}, {"t": "Décret n° 2014-1377 (articles D311-11 et D311-12 du code de l'éducation)", "u": "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000029779752", "aca": false}],
    famille: "",
    parler: "",
    verifie: "2026-12-15" },
  { id: "pap",
    cat: "dispositif",
    nom: "PAP (plan d'accompagnement personnalisé)",
    court: "Troubles des apprentissages, sans MDPH",
    sert: "Document au modèle national qui liste les aménagements et adaptations pédagogiques pour un élève qui a des difficultés scolaires durables dues à un trouble des apprentissages (dys, TDAH…). Il suit l'élève d'une année à l'autre, en 4 fiches : maternelle, élémentaire, collège, lycée. Il ne passe pas par la MDPH.",
    quand: ["Difficultés scolaires durables liées à un trouble des apprentissages, quand ni le PPRE ni le PAI ne suffisent", "Il peut exister en même temps qu'un PAI (allergie, protocole d'urgence…)"],
    accesTitre: "Les étapes",
    acces: ["Demande : par la famille, ou proposée par le conseil des maîtres avec l'accord de la famille.", "Dossier (Loire-Atlantique) : la famille remplit et signe la demande (3 pages, dont le parcours de soins), et joint les 2 derniers bulletins ou le livret, une production écrite, un texte recopié, un exercice de tracé géométrique, et ses bilans sous enveloppe cachetée. Le directeur lui remet la grille remplie par l'enseignant (adaptations déjà proposées et résultats), le compte rendu de la dernière équipe éducative s'il y en a eu une, et l'avis du psychologue scolaire s'il a été sollicité. Le dossier complet part au centre médico-scolaire (CMS) de rattachement de l'école.", "Avis médical : le médecin de l'Éducation nationale fait le constat des troubles et donne son avis sur le PAP.", "Rédaction : le directeur élabore le PAP avec l'équipe éducative et le soumet à la famille.", "Mise en œuvre par les enseignants, en classe : consignes reformulées, écrits réduits, outils compensatoires, temps supplémentaire, ordinateur, évaluations adaptées.", "Suivi : le PAP est réactualisé chaque année."],
    ordo: "Avis du médecin scolaire",
    cout: "gratuit",
    coutTxt: "Gratuit.",
    delai: "",
    savoir: ["Le PAP ne donne ni AESH, ni matériel pédagogique adapté, ni ULIS : ces aides relèvent de la CDAPH (MDPH). Le PAP n'est pas un préalable à une demande à la MDPH.", "Il ne permet pas de déroger au droit commun : pas de dispense d'enseignement.", "Avec un PPS, pas de PAP. L'enseignant référent n'en assure pas le suivi.", "Un dossier incomplet n'est pas étudié : la demande doit être datée et signée, avec le tableau de la page 2 rempli. Le formulaire demande aussi la fiche « Dossier médical numérique Esculape » : une note du ministère qui explique aux familles le dossier médical numérique tenu par les médecins de l'Éducation nationale, à signer et joindre. Demande la version à jour au CMS."],
    docs: [{"t": "Loire-Atlantique : demande de PAP, à remplir par la famille (PDF modifiable, DSDEN 44)", "u": "fiches/pap-44-demande-famille.pdf", "aca": false}, {"t": "Loire-Atlantique : grille à remplir par l'enseignant (PDF modifiable, DSDEN 44)", "u": "fiches/pap-44-grille-enseignant.pdf", "aca": false}, {"t": "Modèle national de PAP (BO, annexe de la circulaire 2015-016)", "u": "https://cache.media.education.gouv.fr/file/5/50/4/ensel1296_annexe_plan_daccompagnement_personnalise_386504.pdf", "aca": false}, {"t": "Fiche synthèse PAP de l'académie (PDF)", "u": "https://pedagogie.ac-nantes.fr/medias/fichier/affiche-pap-academie-nantes-maj1026_1791296800197?INLINE=FALSE", "aca": true}],
    sources: [{"t": "Académie de Nantes : le PAP", "u": "https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles/le-plan-daccompagnement-personnalise-pap", "aca": true}, {"t": "BO : circulaire n° 2015-016 du 22 janvier 2015", "u": "http://www.education.gouv.fr/pid25535/bulletin_officiel.html?cid_bo=85550", "aca": false}],
    famille: "",
    parler: "",
    verifie: "2026-12-15" },
  { id: "pps",
    cat: "dispositif",
    nom: "PPS (projet personnalisé de scolarisation)",
    court: "Handicap reconnu : décision de la MDPH",
    sert: "Feuille de route de la scolarité d'un élève reconnu en situation de handicap par la MDPH : modalités de scolarisation, aménagements, matériel pédagogique adapté, AESH, soins (SESSAD), orientation (ULIS, DAR, établissement médico-social). Il couvre tout le parcours, est suivi chaque année en ESS et révisable à chaque changement de cycle ou quand la situation change.",
    quand: ["Les aménagements de la classe, le PPRE ou le PAP ne suffisent pas", "Besoin d'une aide que seule la MDPH peut décider (AESH, matériel, ULIS, SESSAD…)"],
    accesTitre: "Les étapes",
    acces: ["Saisine : l'équipe éducative relève les obstacles et les besoins, et remplit le GEVA-Sco « première demande ».", "La famille remplit le formulaire de demande MDPH (Cerfa n° 15692*01) et l'envoie avec le GEVA-Sco.", "Évaluation : l'équipe pluridisciplinaire de la MDPH évalue les besoins et élabore le PPS (inclus dans le plan personnalisé de compensation).", "Décision : la CDAPH arrête le PPS ; la famille reçoit la notification.", "Mise en œuvre : le directeur et les enseignants rédigent le document de mise en œuvre du PPS (MOPPS) ; l'enseignant spécialisé élabore si besoin une PAOA.", "Suivi : l'enseignant référent réunit l'ESS au moins une fois par an. Elle remplit le GEVA-Sco « réexamen », transmis à la MDPH si une réévaluation est nécessaire."],
    ordo: "Décision MDPH",
    cout: "gratuit",
    coutTxt: "Gratuit.",
    delai: "Plusieurs mois",
    savoir: ["L'affectation en ULIS ou en DAR relève toujours du DASEN, même après la notification.", "Avec un PPS, pas de PAP."],
    docs: [{"t": "GEVA-Sco « première demande » (CNSA)", "u": "https://www.cnsa.fr/sites/default/files/2024-04/OUTIL_formulaire_1redemande_interactif.pdf", "aca": false}, {"t": "Formulaire de demande MDPH, Cerfa n° 15692*01 (Service-public)", "u": "https://www.service-public.gouv.fr/particuliers/vosdroits/R19993", "aca": false}, {"t": "Modèle national du PPS (BO)", "u": "https://cache.media.education.gouv.fr/file/8/99/5/ensel2766_annexe1_projet-personnalise-scolarisation_391995.pdf", "aca": false}, {"t": "Mise en œuvre du PPS : maternelle", "u": "https://cache.media.education.gouv.fr/file/30/14/1/ensel034_annexe1_616141.pdf", "aca": false}, {"t": "Mise en œuvre du PPS : élémentaire", "u": "https://cache.media.education.gouv.fr/file/30/14/3/ensel034_annexe2_616143.pdf", "aca": false}, {"t": "GEVA-Sco « réexamen » (CNSA)", "u": "https://www.cnsa.fr/sites/default/files/2024-04/OUTIL_formulaire_reexamen_interactif.pdf", "aca": false}, {"t": "Schéma des étapes de scolarisation (académie, PDF)", "u": "https://pedagogie.ac-nantes.fr/medias/fichier/etapes-scolarisation-esh_1772015637408?ID_FICHE=85085&INLINE=FALSE", "aca": true}, {"t": "Fiche synthèse PPS de l'académie (PDF)", "u": "https://pedagogie.ac-nantes.fr/medias/fichier/affiche-pps-academie-nantes-2_1782815404680?INLINE=FALSE", "aca": true}],
    sources: [{"t": "Académie de Nantes : le PPS", "u": "https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles/le-projet-personnalise-de-scolarisation-pps", "aca": true}, {"t": "Décret n° 2005-1752 du 30 décembre 2005", "u": "https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000456016", "aca": false}, {"t": "BO : arrêté du 6 février 2015 (modèle du PPS)", "u": "https://www.education.gouv.fr/bo/15/Hebdo8/MENE1502766A.htm", "aca": false}, {"t": "BO : circulaire n° 2016-117 du 8 août 2016", "u": "https://www.education.gouv.fr/bo/16/Hebdo30/MENE%201612034C.htm", "aca": false}],
    famille: "",
    parler: "",
    verifie: "2026-12-15" },
  { id: "paoa", cat: "dispositif", nom: "PAOA (programmation adaptée des objectifs d'apprentissage)", court: "Objectifs adaptés, dans le cadre du PPS",
    sert: "Programmation écrite d'objectifs d'apprentissage adaptés, pour un élève en situation de handicap quand les objectifs visés sont très éloignés du programme suivi par les élèves de son âge. Elle se rattache au PPS et s'appuie sur les programmes et le socle commun.",
    quand: ["Élève qui a un PPS, et le PPS mentionne le besoin d'une PAOA"],
    decide: "L'équipe pluridisciplinaire de la MDPH peut inscrire le besoin d'une PAOA dans le PPS.",
    acces: ["Les enseignants qui ont l'élève en charge l'élaborent, en conseil de cycle (conseil de classe au collège), pour au moins une année scolaire", "L'équipe de suivi de la scolarisation (ESS) en prend connaissance et vérifie qu'elle est conforme au PPS"],
    ordo: "Inscrite au PPS", cout: "gratuit", coutTxt: "Gratuit.", delai: "",
    savoir: "Sans PPS, pas de PAOA : voir le PPRE ou le PAP.",
    famille: "", parler: "",
    accesTitre: "Les étapes",
    sources: [{"t": "Académie de Nantes : le PPS (la PAOA dans la mise en œuvre)", "u": "https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles/le-projet-personnalise-de-scolarisation-pps", "aca": true}, {"t": "BO : circulaire n° 2016-117 du 8 août 2016, point 4.3", "u": "https://www.education.gouv.fr/bo/16/Hebdo30/MENE%201612034C.htm", "aca": false}],
    verifie: "2026-12-15" },
  { id: "pai",
    cat: "dispositif",
    nom: "PAI (projet d'accueil individualisé)",
    court: "Maladie, allergie, traitement",
    sert: "Organise l'accueil d'un élève qui a un trouble de santé de longue durée (allergie, intolérance alimentaire, maladie chronique) : régime alimentaire, horaires, activités interdites, aménagements, repas, traitement et conduite à tenir en cas d'urgence.",
    quand: ["Maladie chronique, allergie ou intolérance alimentaire", "Traitement à prendre ou urgence possible à l'école, à la cantine ou au périscolaire"],
    accesTitre: "Les étapes",
    acces: ["La famille contacte le centre médico-scolaire (CMS) du secteur, de préférence par courriel.", "Elle transmet la partie administrative du PAI, une ordonnance de moins de 3 mois et la fiche de conduite à tenir en cas d'urgence, remplie par le médecin qui suit l'enfant.", "Le médecin de l'Éducation nationale rédige et valide le PAI, avec l'école, la restauration scolaire et le périscolaire.", "Signatures : les parents, le directeur, l'enseignant, et la restauration ou le périscolaire si besoin.", "Renouvellement : sans changement, le PAI est reconduit sur simple nouvelle ordonnance de moins de 3 mois."],
    ordo: "Avis médical",
    cout: "gratuit",
    coutTxt: "Gratuit.",
    delai: "",
    savoir: ["Trois parties : renseignements administratifs (famille), aménagements et adaptations, fiche de conduite à tenir en cas d'urgence (sans révéler le diagnostic).", "Pas de PAI pour un traitement ponctuel ni pour un voyage scolaire : l'ordonnance et l'accord des parents suffisent.", "Quand le PAI s'arrête, le CMS délivre une attestation de fin de PAI."],
    docs: [{"t": "Formulaires nationaux du PAI (Éduscol)", "u": "https://eduscol.education.gouv.fr/5427/poursuite-de-la-scolarite-avec-des-traitements-medicaux-particuliers", "aca": false}, {"t": "Fiche synthèse PAI de l'académie (PDF)", "u": "https://pedagogie.ac-nantes.fr/medias/fichier/affiche-pai-academie-nantes-1_1791553237768?INLINE=FALSE", "aca": true}],
    sources: [{"t": "Académie de Nantes : le PAI", "u": "https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles/le-projet-daccueil-individualise-pai", "aca": true}, {"t": "BO : circulaire n° 2003-135 du 8 septembre 2003", "u": "http://www.education.gouv.fr/bo/2003/34/MENE0300417C.htm", "aca": false}],
    famille: "",
    parler: "",
    verifie: "2026-12-15" },
  { id: "lpi", cat: "dispositif", nom: "LPI (livret de parcours inclusif)", court: "L'application qui garde la trace des aménagements",
    sert: "Application numérique de l'Éducation nationale. Elle propose des aménagements et des adaptations, avant un PPRE, un PAP, un PAI ou un PPS comme dans leur cadre, et garde la trace de ce qui est mis en place. Le GEVA-Sco « première demande » peut s'y faire.",
    quand: ["Un élève a besoin d'aménagements, même sans plan", "Pour rédiger un PPRE ou un PAP", "Un élève arrive d'une autre école : chercher s'il a déjà un livret"],
    acces: ["Se connecter par Arena ; à la première connexion, créer le mot de passe propre au LPI", "Le directeur ou l'enseignant crée le livret ; le directeur désigne l'enseignant responsable et l'équipe", "La famille le consulte sur Scolarité services, une fois un aménagement ou un plan saisi", "Changement d'école : la nouvelle école recherche le livret et le récupère"],
    ordo: "Via Arena", cout: "gratuit", coutTxt: "Gratuit.", delai: "",
    savoir: "La MDPH peut voir ce que l'école et la famille y ont saisi : écrire des faits, avec des mots que la famille peut lire.",
    famille: "", parler: "",
    sources: [{"t": "Éduscol : le livret de parcours inclusif", "u": "https://eduscol.education.gouv.fr/5436/le-livret-de-parcours-inclusif-lpi", "aca": false}],
    verifie: "2026-12-12" },
  { id: "ee", cat: "dispositif", nom: "Équipe éducative", court: "Réunion école, famille, professionnels",
    sert: "Réunion organisée par le directeur avec la famille, les enseignants, la psychologue scolaire, le médecin scolaire et les professionnels qui suivent l'enfant, pour faire le point et décider des suites.",
    quand: ["Difficultés qui durent", "Avant une demande MDPH (GEVA-Sco)", "Besoin de coordonner école, famille et soins"],
    acces: ["Le directeur invite par écrit", "Un compte rendu est rédigé", "Pour une première demande à la MDPH, elle remplit le GEVA-Sco « première demande », que la famille joint à son dossier"],
    ordo: "Via la direction", cout: "gratuit", coutTxt: "Gratuit.", delai: "Quelques semaines",
    famille: "", parler: "",
    verifie: "2026-11-22" },
  { id: "ess", cat: "dispositif", nom: "Équipe de suivi de la scolarisation (ESS)", court: "Suivi du PPS, au moins une fois par an",
    sert: "Réunion pour un élève qui a un PPS décidé par la MDPH. Elle facilite la mise en œuvre du PPS, en assure le suivi et l'évalue au moins une fois par an. Elle peut proposer des aménagements ou une révision du projet (art. D351-10 du code de l'éducation). L'enseignant référent y remplit le GEVA-Sco « réexamen » et l'envoie à la MDPH. Équipe éducative ou ESS ? Sans décision de la MDPH, c'est l'équipe éducative, réunie par le directeur ; avec un PPS, c'est l'ESS, réunie par l'enseignant référent.",
    quand: ["Chaque année pour un élève qui a un PPS", "Quand le PPS ne répond plus aux besoins (AESH, matériel, aménagements, orientation)", "Avant la fin d'une notification de la MDPH, pour préparer son renouvellement"],
    acces: ["L'enseignant référent de la circonscription la réunit et l'anime", "Participants : la famille (qui peut se faire accompagner par la personne de son choix), l'enseignant référent, les enseignants de l'élève, l'AESH, les professionnels de santé et des services sociaux qui le suivent, le directeur", "Elle se réunit aussi en cas de besoin : le directeur ou l'enseignant la demande à l'enseignant référent"],
    ordo: "Via l'enseignant référent", cout: "gratuit", coutTxt: "Gratuit.", delai: "Au moins une fois par an",
    famille: "", parler: "",
    sources: [{"t": "Académie de Nantes : le PPS (suivi en ESS)", "u": "https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles/le-projet-personnalise-de-scolarisation-pps", "aca": true}, {"t": "BO : circulaire n° 2016-117 du 8 août 2016", "u": "https://www.education.gouv.fr/bo/16/Hebdo30/MENE%201612034C.htm", "aca": false}, {"t": "Onisep : l'équipe de suivi de la scolarisation", "u": "https://www.onisep.fr/inclusion-et-handicap/qui-peut-vous-aider/l-equipe-de-suivi-de-la-scolarisation-des-eleves-en-situation-de-handicap", "aca": false}],
    verifie: "2026-12-15" },
  { id: "gevasco",
    cat: "dispositif",
    nom: "GEVA-Sco (guide d'évaluation des besoins en matière de scolarisation)",
    court: "Ce que l'école écrit pour la MDPH",
    sert: "Document qui décrit la scolarité de l'élève pour la MDPH. Deux versions : « première demande », remplie par l'équipe éducative, et « réexamen », remplie en équipe de suivi de la scolarisation (ESS).",
    quand: ["Première demande à la MDPH (PPS, AESH, matériel, ULIS…)", "Chaque ESS, pour un élève qui a déjà un PPS"],
    accesTitre: "Les étapes",
    acces: ["Première demande : l'équipe éducative, réunie par le directeur avec la famille, remplit le GEVA-Sco « première demande ». Il peut aussi être fait dans le LPI.", "La famille le joint à son dossier MDPH (Cerfa n° 15692*01).", "Réexamen : l'ESS, réunie par l'enseignant référent, remplit le GEVA-Sco « réexamen » ; l'enseignant référent le transmet à la MDPH."],
    ordo: "Via l'école",
    cout: "gratuit",
    coutTxt: "Gratuit.",
    delai: "",
    savoir: "Décrire des faits observés en classe, avec des mots que la famille peut lire : l'école ne choisit ni l'aide ni l'orientation, la MDPH décide.",
    docs: [{"t": "GEVA-Sco « première demande » (CNSA)", "u": "https://www.cnsa.fr/sites/default/files/2024-04/OUTIL_formulaire_1redemande_interactif.pdf", "aca": false}, {"t": "GEVA-Sco « réexamen » (CNSA)", "u": "https://www.cnsa.fr/sites/default/files/2024-04/OUTIL_formulaire_reexamen_interactif.pdf", "aca": false}],
    sources: [{"t": "Académie de Nantes : le PPS (étapes et GEVA-Sco)", "u": "https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles/le-projet-personnalise-de-scolarisation-pps", "aca": true}, {"t": "BO : circulaire n° 2016-117 du 8 août 2016", "u": "https://www.education.gouv.fr/bo/16/Hebdo30/MENE%201612034C.htm", "aca": false}],
    famille: "",
    parler: "",
    verifie: "2026-12-15" },

  // ---------- Aides notifiées par la MDPH (AESH, matériel) ----------
  { id: "aesh", cat: "dispositif", nom: "AESH (accompagnant d'élève en situation de handicap)", court: "Aide humaine notifiée par la MDPH",
    sert: "Aide humaine qui favorise l'autonomie de l'élève dans les apprentissages et la vie scolaire (gestes du quotidien, accès aux apprentissages, vie sociale). L'AESH travaille sous la responsabilité pédagogique de l'enseignant. La MDPH ne l'accorde que si les moyens de droit commun (aménagements de la classe, aides de l'école) ne suffisent pas.",
    quandTitre: "Les trois formes d'aide",
    quand: ["Mutualisée : un AESH accompagne plusieurs élèves, en même temps ou à tour de rôle, qui n'ont pas besoin d'une attention soutenue et continue. C'est la forme la plus fréquente (63 % des notifications d'aide humaine en 2024-2025).", "Individuelle : pour un élève qui a besoin d'une attention soutenue et continue. L'AESH reste à proximité immédiate et ne s'occupe d'aucun autre élève pendant ce temps.", "Collective, en ULIS : un AESH est affecté au dispositif. Il ne remplace pas une aide individuelle ou mutualisée quand elle est notifiée.", "Un même élève ne reçoit pas à la fois une aide mutualisée et une aide individuelle."],
    decide: "La CDAPH (MDPH) notifie le type d'aide. L'Éducation nationale la met ensuite en œuvre : l'IEN organise la répartition des AESH, et le coordonnateur du pôle (PIAL) fait l'emploi du temps selon les besoins des élèves notifiés.",
    acces: ["L'équipe pédagogique conclut qu'une aide humaine est nécessaire (souvent lors d'une équipe éducative)", "La famille dépose le dossier à la MDPH de son lieu de résidence ; l'école décrit les besoins dans le GEVA-Sco (première demande)", "La CDAPH notifie l'aide dans le PPS", "L'AESH est invitée aux équipes de suivi de la scolarisation (ESS) : elle participe au suivi du PPS"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Instruction de la MDPH : 4 mois prévus par la réglementation, puis mise en place par l'Éducation nationale",
    savoir: "Pour l'aide mutualisée, la notification ne précise pas toujours le nombre d'heures : c'est l'équipe qui décide quand l'aide est la plus utile. Les pôles inclusifs (PIAL) sont remplacés progressivement par des pôles d'appui à la scolarité (PAS) depuis 2024 (circulaire du 1er septembre 2025) : demander à l'IEN ce qui existe dans la circonscription.",
    famille: "Un accompagnant (AESH) peut aider votre enfant en classe, seul auprès de lui ou avec d'autres élèves selon ses besoins. C'est la MDPH qui décide de cette aide, à partir du dossier que vous déposez avec l'école.",
    parler: "Présenter l'AESH comme une aide pour devenir plus autonome, pas comme quelqu'un qui fait à la place de l'enfant.",
    lien: { txt: "Mon parcours handicap : accompagnements notifiés par la MDPH", url: "https://www.monparcourshandicap.gouv.fr/scolarite/quels-sont-les-accompagnements-notifies-par-la-mdph-dans-le-pps" },
    verifie: "2026-12-06" },
  { id: "mpa", cat: "dispositif", nom: "Matériel pédagogique adapté (MPA)", court: "Ordinateur, mobilier, matériel spécifique",
    sert: "Matériel qui compense le handicap en classe : matériel informatique, mobilier adapté, matériel de basse vision, émetteur pour une déficience auditive. Il est décidé par la CDAPH après l'avis technique d'un professionnel (ergothérapeute, orthophoniste, médecin de SESSAD…).",
    quand: ["Écriture lente, illisible ou douloureuse malgré les aménagements : ordinateur nécessaire", "Handicap visuel ou auditif qui demande un matériel particulier", "Besoin d'un mobilier adapté"],
    acces: ["Un professionnel (ergothérapeute, orthophoniste, médecin de SESSAD…) donne un avis technique sur le matériel", "La famille dépose le dossier à la MDPH ; l'école remplit le GEVA-Sco", "La CDAPH notifie le matériel dans le PPS"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Instruction de la MDPH : 4 mois prévus par la réglementation",
    savoir: "L'avis technique d'un professionnel accélère et sécurise la demande : le demander dès le début, en même temps que le certificat médical.",
    famille: "La MDPH peut décider qu'un matériel adapté (par exemple un ordinateur) soit mis à disposition de votre enfant à l'école. La demande s'appuie sur l'avis d'un professionnel qui le suit.",
    parler: "",
    lien: { txt: "Eduscol : accompagnement des élèves en situation de handicap (fiches)", url: "https://eduscol.education.gouv.fr/sites/default/files/document/fiches-de-apprentissage-parcours-eleves-enseignement-accompagnement-eleves-situation-handicap-131043.pdf" },
    verifie: "2026-12-06" },

  // ---------- Orientations scolaires ----------
  { id: "ulis", cat: "scolaire", nom: "ULIS (unité localisée pour l'inclusion scolaire)", court: "Rester dans sa classe, avec des temps adaptés en petit groupe",
    sert: "Dispositif d'appui, à l'école, au collège et au lycée, pour des élèves en situation de handicap qui ont besoin d'un enseignement adapté en plus des aménagements de la classe. L'élève reste inscrit dans sa classe de référence, proche de sa classe d'âge, et rejoint le groupe de l'ULIS pour des temps de regroupement avec un enseignant spécialisé (le coordonnateur). Ce n'est ni une classe séparée, ni un niveau.",
    quandTitre: "Pour quels élèves",
    quand: ["Difficultés importantes et durables malgré les aménagements, l'aide du RASED et parfois une AESH", "Élève qui peut tirer parti de la classe ordinaire, mais qui a besoin de temps d'enseignement adapté et de petits groupes", "Tous types de handicap : l'ULIS n'est plus liée à un handicap précis, et elle n'est pas réservée aux troubles dys. Selon les départements, son nom peut garder un profil (par exemple « troubles des fonctions cognitives »).", "Un diagnostic ne suffit pas à lui seul : c'est la situation scolaire de l'élève qui compte"],
    age: "De l'école au lycée. À l'école élémentaire, la classe de référence est celle de l'âge de l'élève, à peu près. Une ULIS école compte au plus 12 élèves ; au collège et au lycée, 10 (l'IA-DASEN peut ajuster).",
    decide: "La famille dépose le dossier à la MDPH et l'école remplit le GEVA-Sco. La CDAPH décide l'orientation dans le PPS, avec l'accord des parents. L'affectation dans une école revient ensuite au directeur académique (DASEN), selon les besoins, le secteur et les places.",
    acces: ["Équipe éducative : constater que les aides de la classe ne suffisent plus", "La famille dépose le dossier MDPH, avec le certificat médical ; l'école remplit le GEVA-Sco (première demande)", "La CDAPH notifie l'orientation en ULIS", "Le DASEN prononce l'affectation dans une école ou un établissement", "Avant la rentrée : rencontre avec la direction, le coordonnateur et l'enseignant de la classe de référence"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Instruction de la MDPH : 4 mois prévus par la réglementation. Puis affectation selon les places.",
    savoir: "Près de chez nous : une ULIS école classique à l'école Anatole France, à Blain. La notification est valable sur tout le territoire, mais elle ne garantit pas une place tout de suite dans une école précise. Un AESH est déjà rattaché à chaque ULIS : une AESH individuelle n'est en général pas nécessaire, sauf besoin particulier. Chaque élève a un emploi du temps individuel : les textes ne fixent pas un nombre d'heures de regroupement.",
    famille: "Une ULIS permet à votre enfant de rester élève de sa classe tout en suivant, avec un enseignant spécialisé, des temps de travail adaptés en petit groupe. L'orientation est décidée par la MDPH avec votre accord.",
    parler: "Insister sur la « classe de référence » : l'enfant reste dans sa classe, avec ses camarades. L'ULIS est un appui, pas une classe à part.",
    lien: { txt: "Circulaire ULIS (BO du 27 août 2015)", url: "https://www.education.gouv.fr/bo/15/Hebdo31/MENE1504950C.htm" },
    verifie: "2026-12-06" },
  { id: "uema", cat: "scolaire", nom: "Unités d'enseignement autisme (UEMA, UEEA)", court: "Classe spécialisée dans une école ordinaire, pour le TSA",
    sert: "Unités d'enseignement installées dans une école ordinaire et rattachées à un établissement médico-social, pour des enfants avec un trouble du spectre de l'autisme (TSA). Une équipe (enseignant spécialisé, éducateurs, professionnels de santé) intervient dans la classe. L'UEMA, en maternelle, vise à outiller l'enfant pour qu'il rejoigne ensuite une classe ordinaire dès le CP.",
    quandTitre: "Pour quels élèves",
    quand: ["Enfant avec un TSA dont les besoins (communication, autonomie, comportement) dépassent ce que peut apporter une classe ordinaire avec une ULIS ou une aide humaine", "Seulement quand la MDPH a notifié ce besoin"],
    age: "UEMA (maternelle) : 7 enfants de 3 à 6 ans. UEEA (élémentaire) : 10 élèves de 6 à 11 ans.",
    decide: "La MDPH notifie l'orientation. L'admission se fait ensuite auprès de l'établissement ou du service médico-social qui gère l'unité.",
    acces: ["Diagnostic de TSA posé (la PCO peut aider à l'obtenir)", "La famille dépose le dossier MDPH ; l'école remplit le GEVA-Sco", "La CDAPH notifie l'orientation", "La famille contacte l'établissement gestionnaire de l'unité pour l'admission"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Gratuit pour la famille (soins financés par l'Assurance maladie).", delai: "Instruction de la MDPH : 4 mois prévus. Puis admission selon les places de l'unité.",
    savoir: "Peu d'unités. UEMA les plus proches (Adapeila) : Châteaubriant (école maternelle René Guy Cadou, secteur Nord-Loire, joignable via le SESSAD Nord), Saint-Herblain (école Stéphane Hessel) et Basse-Goulaine (école La Champagnère). Pas d'UEEA repérée au secteur : à confirmer avec l'enseignant référent.",
    famille: "Certaines écoles accueillent une classe spécialisée pour les enfants avec un trouble du spectre de l'autisme, avec des éducateurs et des soignants. L'entrée se décide avec la MDPH.",
    parler: "",
    lien: { txt: "Eduscol : UEEA, UEMA, dispositifs intégrés", url: "https://eduscol.education.gouv.fr/5406/ueea-uema-dispositifs-integres" },
    verifie: "2026-12-06" },
  { id: "dar", cat: "scolaire", nom: "Dispositif d'autorégulation (DAR)", court: "Temps plein en classe ordinaire, avec une équipe d'appui",
    sert: "Dispositif pour des élèves avec un trouble du neurodéveloppement (TSA, troubles dys, TDAH, trouble du développement intellectuel). Ils sont scolarisés à temps plein dans leur classe habituelle. Une équipe pluridisciplinaire (enseignant, professionnels médico-sociaux), coordonnée avec un établissement ou service médico-social, les aide à développer leurs compétences d'autorégulation. Il se déroule en classe, sur le temps périscolaire et dans une salle dédiée.",
    quandTitre: "Pour quels élèves",
    quand: ["Élève avec un trouble du neurodéveloppement qui peut suivre la classe ordinaire à temps plein, mais pour qui s'autoréguler (émotions, attention, comportement) est le point difficile"],
    age: "Un effectif de référence de 10 élèves par école.",
    decide: "Eduscol ne précise pas la procédure d'entrée. Elle dépend du département : demander à l'enseignant référent ou à l'IEN chargé de l'école inclusive.",
    acces: ["En parler à l'enseignant référent", "Vérifier s'il existe un DAR dans le secteur et comment s'y inscrire"],
    ordo: "Via l'enseignant référent", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Variable selon le département",
    savoir: "Dispositif récent, présent dans certains départements seulement : à vérifier avant d'en parler à une famille.",
    famille: "", parler: "",
    lien: { txt: "Eduscol : accompagnement des élèves en situation de handicap (fiches)", url: "https://eduscol.education.gouv.fr/sites/default/files/document/fiches-de-apprentissage-parcours-eleves-enseignement-accompagnement-eleves-situation-handicap-131043.pdf" },
    verifie: "2026-12-06" },
  { id: "segpa", cat: "scolaire", nom: "SEGPA (section d'enseignement général et professionnel adapté)", court: "Au collège, pour de grandes difficultés scolaires durables",
    sert: "Section du collège qui accueille des élèves en grande difficulté scolaire durable, avec un enseignement général et professionnel adapté. L'objectif est de mener au minimum à un CAP. Elle relève de l'Éducation nationale : la MDPH n'intervient pas, sauf pour un élève qui a déjà un PPS.",
    quandTitre: "Pour quels élèves",
    quand: ["Difficultés scolaires graves et persistantes en fin de CM2, malgré les aides de l'école (PPRE, RASED, APC…)", "Pas pour un trouble du comportement seul, ni pour des difficultés liées à la langue française (élève allophone)", "Le redoublement n'est pas une condition à l'orientation"],
    age: "Pré-orientation à la fin du CM2 pour une 6e SEGPA, ou orientation à la fin de la 6e pour une 5e. Une entrée à partir de la 4e doit rester exceptionnelle, et aucune demande n'est étudiée pour la 3e.",
    decide: "Une commission départementale d'orientation (CDOEASD) étudie le dossier. Le directeur académique (IA-DASEN) décide l'affectation. L'accord de la famille est nécessaire. Un élève qui a un PPS (décision de la CDAPH) peut aussi être scolarisé en SEGPA : son dossier n'est alors pas instruit par cette commission.",
    acces: ["Le directeur monte le dossier avec la famille : saisine, bilan pédagogique, évaluation sociale", "L'IEN de circonscription donne un avis circonstancié", "Le dossier part par voie numérique à la coordination de la commission (date limite fixée chaque année par la circulaire départementale : 30 janvier en 2026, à vérifier pour 2027)", "La commission donne son avis ; la famille donne son accord ; l'IA-DASEN affecte dans un collège qui a une SEGPA, selon les places", "Si la famille est informée d'un refus par courrier, elle a 15 jours pour faire un recours"],
    ordo: "Via la direction et l'IEN", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Dossier à envoyer fin janvier pour la rentrée suivante (30 janvier en 2026 ; date 2027 à vérifier dans la circulaire départementale)",
    savoir: "Un avis favorable ne vaut pas affectation : une liste d'attente est possible, et des élèves peuvent être affectés en cours d'année quand une place se libère. Les dates changent chaque année : lire la circulaire départementale, publiée à l'automne.",
    famille: "La SEGPA est une section du collège pour des élèves qui ont de grandes difficultés scolaires durables. Elle propose un enseignement général et professionnel adapté, qui mène au moins jusqu'au CAP. L'orientation demande votre accord.",
    parler: "Parler d'un parcours adapté qui mène à un diplôme (CAP au minimum), jamais d'une classe « pour ceux qui n'y arrivent pas ».",
    lien: { txt: "Circulaire départementale SEGPA (Loire-Atlantique, rentrée 2026)", url: "https://textes-officiels-academiques.ac-nantes.fr/medias/fichier/cdoeasd-circulaire-departementale-rentree-2026_1763636915214" },
    verifie: "2026-12-06" },

  // ---------- Établissements et services médico-sociaux ----------
  { id: "sessad", cat: "medicosocial", nom: "SESSAD (service d'éducation spéciale et de soins à domicile)", court: "Une équipe qui vient à l'enfant, à l'école ou à la maison",
    sert: "Équipe pluridisciplinaire (éducateurs, enseignants, médecins, rééducateurs) qui intervient là où vit et étudie l'enfant : à la maison, à l'école, en classe, en ULIS, individuellement ou en petit groupe. Elle soutient les apprentissages et l'inclusion, assure des soins et des rééducations, conseille les parents et accompagne les transitions. Le SESSAD ne dépend pas de l'école, même s'il travaille avec elle.",
    quandTitre: "Pour quels élèves",
    quand: ["Élève en situation de handicap scolarisé en milieu ordinaire, qui a besoin d'une équipe de rééducation et de soutien éducatif régulière", "Besoin de rééducations coûteuses ou difficiles à obtenir en libéral", "Peut s'ajouter à une AESH : l'élève peut avoir les deux", "Variantes spécialisées : SSAD (enfants polyhandicapés), Ssefis (déficience auditive, de 3 à 20 ans), SAAAIS (déficience visuelle, à partir de 3 ans), SESSAD pro (insertion professionnelle)"],
    age: "Jusqu'à 20 ans.",
    decide: "La CDAPH décide l'orientation dans le PPS. Le service organise ensuite ses interventions selon les préconisations du PPS, après l'admission.",
    acces: ["Équipe éducative (ou ESS) : les besoins de rééducation et de soutien dépassent les aides de l'école", "La famille dépose le dossier MDPH, avec le certificat médical ; l'école remplit le GEVA-Sco", "La CDAPH notifie l'orientation vers un SESSAD", "La famille s'inscrit sur la liste d'attente des services du secteur et rencontre les directeurs"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Les rééducations sont prises en charge par la Sécurité sociale.", delai: "Instruction de la MDPH : 4 mois prévus. Puis liste d'attente du service : les délais peuvent être longs.",
    savoir: "Pour le secteur : SESSAD Nord (Adapeila, ex-ADAPEI 44), à Blain, de 0 à 20 ans, déficience intellectuelle ou troubles du spectre de l'autisme (coordonnées dans l'onglet Contacts). S'inscrire sur plusieurs listes d'attente quand c'est possible.",
    famille: "Un SESSAD est une équipe de professionnels qui accompagne votre enfant à l'école, à la maison ou dans ses lieux de vie. Il est pris en charge par la Sécurité sociale. L'orientation est décidée par la MDPH.",
    parler: "",
    lien: { txt: "Mon parcours handicap : accompagnements notifiés (SESSAD)", url: "https://www.monparcourshandicap.gouv.fr/scolarite/quels-sont-les-accompagnements-notifies-par-la-mdph-dans-le-pps" },
    verifie: "2026-12-06" },
  { id: "ime", cat: "medicosocial", nom: "IME (institut médico-éducatif)", court: "Établissement spécialisé : déficience intellectuelle, de 3 à 20 ans",
    sert: "Établissement médico-social qui dispense des soins, une éducation adaptée et une scolarité à des enfants et adolescents en situation de handicap. La scolarité se fait dans une unité d'enseignement, interne à l'IME ou externalisée dans une école voisine. L'accueil se fait de jour ou avec hébergement.",
    quandTitre: "Pour quels élèves",
    quand: ["Déficience intellectuelle, quel que soit le degré, avec ou sans troubles associés", "Retard scolaire durable et massif dans toutes les matières, avec une grande difficulté à accéder à l'abstrait et au symbolique", "Une difficulté scolaire, un retard de langage ou une dyslexie ne suffisent pas à eux seuls", "Quand l'ULIS, l'AESH et le SESSAD ne suffisent plus pour que l'élève progresse"],
    age: "De 3 à 20 ans. Les sections portent encore les anciens noms : IMP (jeunes enfants, jusqu'à 14 ans environ) et IMPro (14 à 20 ans, préparation à l'insertion professionnelle).",
    decide: "La CDAPH décide l'orientation. L'établissement prononce ensuite l'admission, selon ses places. La notification ne réserve aucune place.",
    acces: ["Équipe éducative ou ESS : constater que les aides en milieu ordinaire ne suffisent plus", "Dossier MDPH : formulaire, certificat médical de moins d'un an, GEVA-Sco rempli par l'école", "La CDAPH notifie l'orientation en établissement médico-social", "La famille contacte elle-même plusieurs établissements et s'inscrit sur les listes d'attente (ViaTrajectoire peut aider à les trouver)", "En attendant la place, l'élève reste scolarisé à l'école avec les aides de son PPS"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Financé par l'Assurance maladie. Le transport est organisé selon l'établissement.", delai: "Instruction de la MDPH : 4 mois prévus. Admission selon les places : l'attente peut être longue.",
    savoir: "Les places manquent : le ministère de l'Éducation nationale estimait à plus de 11 000 le nombre d'enfants en attente d'une place en IME (question écrite n° 7584, Assemblée nationale). À Blain : IME Frida Kahlo (Adapeila), de 6 à 20 ans, en semi-internat, pour des troubles du neurodéveloppement (voir l'onglet Contacts).",
    famille: "Un IME est un établissement qui accueille des enfants et des jeunes en situation de handicap pour des soins, une éducation adaptée et une scolarité. L'entrée se décide avec la MDPH, sur votre demande.",
    parler: "Écouter d'abord les inquiétudes de la famille. Parler de ce que l'enfant gagnerait (rythme, adaptations, soins), sans comparer aux autres élèves.",
    lien: { txt: "Mon parcours handicap : scolarisation en établissement médico-social", url: "https://www.monparcourshandicap.gouv.fr/scolarite/comment-seffectue-la-scolarisation-en-etablissement-medico-social-ems" },
    verifie: "2026-12-06" },
  { id: "itep", cat: "medicosocial", nom: "ITEP (institut thérapeutique, éducatif et pédagogique)", court: "Troubles du comportement qui empêchent d'apprendre et de vivre en groupe",
    sert: "Établissement médico-social qui associe soins, éducation et pédagogie (équipe interdisciplinaire) pour des enfants dont les difficultés psychologiques, notamment l'intensité des troubles du comportement, perturbent gravement la socialisation et l'accès aux apprentissages. Leurs capacités intellectuelles sont préservées. Il fonctionne souvent en « dispositif ITEP » (DITEP) : un seul dispositif, avec un accompagnement modulable (dans l'établissement, avec un SESSAD, en lien avec l'école) qui évolue avec l'enfant.",
    quandTitre: "Pour quels élèves",
    quand: ["Troubles du comportement importants et durables, avec des difficultés psychologiques, qui bloquent les apprentissages et la vie avec les autres", "Capacités intellectuelles préservées", "Pas pour une déficience intellectuelle ou un trouble du spectre de l'autisme comme difficulté principale", "Une période difficile, une crise ou un changement d'école ne suffisent pas"],
    age: "Enfants, adolescents et jeunes adultes. En pratique, de 6 ans environ jusqu'à 20 ans, selon les établissements.",
    decide: "La CDAPH décide l'orientation vers le dispositif ITEP. L'établissement admet ensuite, selon ses places. Les parents sont associés dès l'admission et tout au long de l'accompagnement, et l'enfant continue autant que possible de vivre dans sa famille.",
    acces: ["Équipe éducative ou ESS : les aides de l'école, les soins (CMP, CMPP) et les mesures de soutien n'ont pas suffi", "Dossier MDPH : formulaire, certificat médical, GEVA-Sco, avis pédopsychiatrique, bilan psychologique, bilan social", "La CDAPH notifie l'orientation en dispositif ITEP", "La famille prend contact avec le dispositif cité dans la notification, ou avec un autre, pour un rendez-vous d'admission"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Financé par l'Assurance maladie.", delai: "Instruction de la MDPH : 4 mois prévus. Admission selon les places du dispositif.",
    savoir: "Une notification n'est pas une place : l'admission n'est jamais automatique. Les plus proches : DITEP de Gesvres à Treillières (3 à 20 ans, avec une antenne vers Châteaubriant), ITEP Célestin Freinet à Ancenis-Saint-Géréon (6 à 20 ans), DITEP Lamoricière et DITEP Moissons Nouvelles à Nantes. Confirmer avec l'enseignant référent lequel accueille nos élèves.",
    famille: "Un ITEP aide les enfants dont le comportement et les émotions rendent difficiles les apprentissages et la vie avec les autres. Il associe des soins, une éducation et une scolarité. Vous êtes associés à chaque étape. L'orientation est décidée par la MDPH.",
    parler: "Parler de l'enfant et de ce qui le met en difficulté, pas de « mauvais comportement ». Dire que les parents sont associés et que l'enfant garde, autant que possible, sa vie de famille.",
    lien: { txt: "Mon parcours handicap : scolarisation en établissement médico-social", url: "https://www.monparcourshandicap.gouv.fr/scolarite/comment-seffectue-la-scolarisation-en-etablissement-medico-social-ems" },
    verifie: "2026-12-06" },
  { id: "emsautres", cat: "medicosocial", nom: "Autres établissements spécialisés (IEM, instituts pour déficients sensoriels, polyhandicap)", court: "Plus rares, pour un handicap précis",
    sert: "Établissements pour des besoins précis. Institut d'éducation motrice (IEM) : déficience motrice importante. Institut d'éducation sensorielle (IES) : déficience visuelle ou auditive. Services et établissements pour enfants polyhandicapés : déficience motrice associée à une déficience mentale sévère ou profonde.",
    quandTitre: "Pour quels élèves",
    quand: ["Handicap moteur, visuel, auditif ou polyhandicap, avec des besoins que l'école ordinaire et le SESSAD ne couvrent pas", "Souvent un parcours en SESSAD spécialisé (Ssefis, SAAAIS) avant ou à la place"],
    age: "IES : de 3 à 18 ans, 20 ans selon l'agrément.",
    decide: "La CDAPH décide l'orientation, puis l'établissement admet selon ses places.",
    acces: ["Dossier MDPH avec certificat médical et GEVA-Sco", "La CDAPH notifie l'orientation", "La famille contacte les établissements concernés (souvent hors du secteur proche)"],
    ordo: "Notification de la MDPH", cout: "gratuit", coutTxt: "Financé par l'Assurance maladie.", delai: "Instruction de la MDPH : 4 mois prévus. Admission selon les places.",
    savoir: "Situation rare à l'école de secteur : en parler à l'enseignant référent, qui connaît les structures du département.",
    famille: "", parler: "",
    lien: { txt: "Mon parcours handicap : scolarisation en établissement médico-social", url: "https://www.monparcourshandicap.gouv.fr/scolarite/comment-seffectue-la-scolarisation-en-etablissement-medico-social-ems" },
    verifie: "2026-12-06" },

  // ---------- Soutien aux parents : aides administratives, toujours avec l'accord des parents ----------
  { id: "laep", cat: "parents", nom: "Lieu d'accueil enfants-parents (LAEP)", court: "Jouer et échanger, enfants de 0 à 6 ans",
    sert: "Lieu de jeu et de parole où le parent vient avec son enfant de moins de 6 ans. Des accueillants formés sont présents. Les parents y rencontrent d'autres parents, posent leurs questions et soufflent un peu. Ce n'est ni un soin ni un contrôle.",
    quand: ["Parents qui se sentent seuls ou démunis avec un jeune enfant", "Enfant de maternelle qui a du mal avec les règles, la séparation, les autres", "Famille qui ne demande rien de plus formel"],
    acces: ["La famille y va quand elle veut, aux heures d'ouverture", "Sans inscription, sans rendez-vous, sans dossier"],
    ordo: "Accès direct", cout: "gratuit", coutTxt: "Gratuit et anonyme (parfois une petite participation symbolique).", delai: "Aucun",
    famille: "Un lieu d'accueil enfants-parents vous accueille avec votre enfant pour jouer et parler avec d'autres parents et des professionnels. C'est gratuit, sans inscription.",
    parler: "Le présenter comme un lieu pour souffler et échanger entre parents, pas comme une aide pour « mauvais parents »." },
  { id: "eds", cat: "parents", nom: "Espace départemental des solidarités (travailleur social)", court: "La porte d'entrée des aides aux familles",
    sert: "Service du Département près de chez la famille. Un ou une assistant(e) social(e) écoute les parents, les conseille et les oriente : difficultés éducatives, fatigue, séparation, logement, argent. C'est lui ou elle qui peut proposer une TISF ou une aide éducative à domicile.",
    quand: ["Parents en difficulté dans l'éducation de leur enfant, qui se sentent démunis", "Famille épuisée ou isolée", "Difficultés matérielles qui pèsent sur l'enfant"],
    acces: ["La famille appelle elle-même pour un rendez-vous", "Elle peut dire que l'école lui a conseillé cette démarche"],
    ordo: "Accès direct", cout: "gratuit", coutTxt: "Gratuit.", delai: "Quelques jours à quelques semaines",
    famille: "Une assistante sociale du Département peut vous écouter et vous conseiller, par exemple quand l'éducation de votre enfant devient difficile ou fatigante. C'est gratuit. Vous prenez rendez-vous vous-même.",
    parler: "Insister : c'est un service pour toutes les familles, et c'est la famille qui décide de ce qu'elle accepte." },
  { id: "ccas", cat: "parents", nom: "CCAS (centre communal d'action sociale)", court: "Le service social de la mairie",
    sert: "Service public de proximité de la commune : il soutient les familles en difficulté ou en précarité, accompagne les demandes d'aides sociales et peut accorder des aides de la commune. Obligatoire dans les communes de plus de 1 500 habitants ; certaines intercommunalités ont un CIAS.",
    quand: ["Difficultés matérielles qui pèsent sur l'enfant (cantine, fournitures, sorties)", "Famille perdue dans ses démarches d'aides", "Situation qui vient de changer (perte d'emploi, séparation, déménagement)"],
    acces: ["La famille s'adresse à l'accueil de la mairie ou au CCAS", "Elle peut dire que l'école lui a conseillé cette démarche"],
    ordo: "Accès direct", cout: "gratuit", coutTxt: "Gratuit.", delai: "Variable selon la commune",
    lien: { txt: "Service-public : les CCAS", url: "https://www.service-public.gouv.fr/particuliers/actualites/A18757" }, verifie: "2026-12-18",
    famille: "Le service social de votre mairie (CCAS) peut vous aider dans vos démarches et, parfois, pour des frais comme la cantine. C'est gratuit.",
    parler: "Présenter le CCAS comme un service de la mairie pour toutes les familles, sans insister sur le mot « aide »." },
  { id: "caf", cat: "parents", nom: "Caf (caisse d'allocations familiales)", court: "Prestations familiales, allocation de rentrée",
    sert: "Verse les prestations familiales. Pour l'école : l'allocation de rentrée scolaire (ARS), sous conditions de ressources, pour chaque enfant scolarisé de 6 à 18 ans ; son montant dépend de l'âge de l'enfant. La Caf accompagne aussi les familles (aide à domicile, accompagnement social).",
    quand: ["Rentrée difficile à financer", "Famille qui ne connaît pas ses droits", "Changement de situation (naissance, séparation, perte de revenus)"],
    acces: ["Compte en ligne sur caf.fr", "Point d'accueil de Blain : rue des Bataillons FFI ; sans rendez-vous le jeudi, sur rendez-vous le mardi après-midi", "Autre point d'accueil : Châteaubriant"],
    ordo: "Accès direct", cout: "gratuit", coutTxt: "Gratuit.", delai: "",
    lien: { txt: "Service-public : allocation de rentrée scolaire", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F1878" }, verifie: "2026-12-18",
    famille: "La Caf peut vous verser une allocation pour la rentrée scolaire, selon vos revenus. Un point d'accueil existe à Blain.",
    parler: "" },
  { id: "tisf", cat: "parents", nom: "TISF (technicien de l'intervention sociale et familiale)", court: "Un professionnel qui vient à la maison",
    sert: "Vient au domicile quelques heures par semaine pour aider les parents dans le quotidien et l'éducation : rythmes, repas, coucher, devoirs, sorties. Il ou elle fait avec les parents, pas à leur place.",
    quand: ["Quotidien très difficile à tenir (fatigue, naissance, maladie, séparation)", "Besoin de repères sur les rythmes de l'enfant (sommeil, écrans, repas)"],
    acces: ["La famille s'adresse directement à un service d'aide à domicile pour les familles ; en Loire-Atlantique, la Caf cite ADT 44 (agence à Blain), ADMR 44 et Anadom (Nantes Métropole). Un professionnel du service vient d'abord évaluer les besoins à la maison.", "Condition posée par la Caf 44 : être parent en Loire-Atlantique et attendre un enfant ou avoir un enfant de moins de 18 ans à charge", "Ou proposée par le travailleur social de l'espace départemental des solidarités (aide du Département)", "Toujours avec l'accord des parents"],
    ordo: "Accord des parents", cout: "revenus", coutTxt: "Participation de la famille selon son quotient familial : de 0,13 à 11,88 € de l'heure selon la Caf de Loire-Atlantique. Gratuit quand c'est le Département qui le propose.", delai: "Quelques semaines",
    lien: { txt: "Caf de Loire-Atlantique : aide à domicile", url: "https://caf.fr/allocataires/caf-de-loire-atlantique/offre-de-service/vie-personnelle/aide-domicile" }, verifie: "2026-12-06",
    famille: "Un ou une professionnel(le) peut venir chez vous quelques heures par semaine pour vous aider dans le quotidien avec vos enfants.",
    parler: "" },
  { id: "aed", cat: "parents", nom: "AED (aide éducative à domicile)", court: "Mesure administrative, avec l'accord écrit des parents",
    sert: "Un éducateur ou une éducatrice de l'aide sociale à l'enfance accompagne les parents et l'enfant, à la maison et à l'extérieur, quand l'éducation devient difficile. Les parents gardent l'autorité parentale. Les objectifs sont fixés avec eux, pour une durée limitée (souvent 6 mois à 1 an, renouvelable).",
    quand: ["Parents démunis face au comportement de l'enfant, qui veulent de l'aide", "Difficultés éducatives qui durent, sans danger grave pour l'enfant"],
    acces: ["La famille en fait la demande à l'espace départemental des solidarités, ou le travailleur social la lui propose", "Le Département évalue la situation", "Les parents signent leur accord : ils peuvent refuser ou arrêter"],
    ordo: "Accord écrit des parents", cout: "gratuit", coutTxt: "Gratuit.", delai: "Quelques semaines à quelques mois",
    famille: "Un éducateur peut vous accompagner pendant quelques mois pour vous aider dans l'éducation de votre enfant. C'est vous qui le demandez et qui donnez votre accord. C'est gratuit.",
    parler: "Ne pas la confondre avec l'AEMO : l'AED est une aide demandée et acceptée par les parents, sans juge." },

  // ---------- Mesures du juge des enfants : judiciaires, sans l'accord des parents ----------
  { id: "aemo", cat: "justice", nom: "AEMO (assistance éducative en milieu ouvert)", court: "Décidée par le juge des enfants",
    sert: "Le juge des enfants confie à un service éducatif le suivi de l'enfant, qui reste chez lui. Un éducateur rencontre régulièrement l'enfant et sa famille et rend compte au juge. Les parents gardent l'autorité parentale, mais la mesure s'impose à eux.",
    quand: ["L'enfant est en danger ou risque de l'être", "Les aides avec l'accord des parents (AED) ont échoué ou sont refusées"],
    acces: ["Ce n'est pas l'école qui oriente : elle transmet une information préoccupante (CRIP) ou un signalement", "Le juge des enfants entend la famille puis décide"],
    ordo: "Décision du juge des enfants", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Selon la décision du juge",
    famille: "",
    parler: "L'école ne propose pas une AEMO à une famille. Si un enfant est peut-être en danger, voir « Si l'enfant est peut-être en danger » dans Se former." },
  { id: "mjie", cat: "justice", nom: "MJIE (mesure judiciaire d'investigation éducative)", court: "Évaluation demandée par le juge",
    sert: "Le juge des enfants demande à une équipe (éducateur, psychologue, assistant social) d'évaluer la situation de l'enfant et de sa famille pendant quelques mois, avant de décider s'il faut une mesure.",
    quand: ["Après une information préoccupante ou un signalement, quand le juge a besoin d'en savoir plus"],
    acces: ["Décidée par le juge des enfants", "L'équipe peut contacter l'école pour avoir son avis"],
    ordo: "Décision du juge des enfants", cout: "gratuit", coutTxt: "Gratuit pour la famille.", delai: "Selon la décision du juge",
    famille: "",
    parler: "Si l'équipe de la MJIE contacte l'école : répondre avec des faits observés en classe, datés." }
];

// Domaines et constats. q : question posée dans « Questions » ; c : phrase du courrier ;
// sp : professionnels ou structures liés ; niv : "mat" (maternelle), "elem" (élémentaire) ou les deux ;
// alerte : constat qui demande une action rapide (texte affiché)
const DOMAINES = [
  { id: "lang", nom: "Langage oral", picto: "bulle", couleur: "#C2417A", items: [
    { id: "lang-comp", q: "A-t-il du mal à comprendre les consignes orales simples ?", c: "Comprend difficilement les consignes orales, même simples.", sp: ["medecin", "orl", "ortho"] },
    { id: "lang-pron", q: "Est-il difficile à comprendre quand il parle (sons déformés ou absents) ?", c: "Est souvent difficile à comprendre : certains sons sont déformés ou absents.", sp: ["medecin", "ortho"] },
    { id: "lang-phr", q: "Fait-il des phrases très courtes ou mal construites pour son âge ?", c: "S'exprime avec des phrases courtes ou mal construites pour son âge.", sp: ["medecin", "ortho"] },
    { id: "lang-voc", q: "Manque-t-il de mots, cherche-t-il souvent ses mots ?", c: "Dispose d'un vocabulaire réduit et cherche souvent ses mots.", sp: ["ortho"] },
    { id: "lang-beg", q: "Bégaie-t-il ?", c: "Bégaie régulièrement.", sp: ["medecin", "ortho"] },
    { id: "lang-regr", q: "A-t-il perdu des mots ou des capacités qu'il avait ?", c: "Semble avoir perdu des mots ou des capacités qu'il avait acquis.", sp: ["medecin"], alerte: "Une perte d'acquis est un signe d'alerte : la famille doit voir le médecin sans attendre." }
  ]},
  { id: "aud", nom: "Audition", picto: "oreille", couleur: "#0E7490", items: [
    { id: "aud-rep", q: "Fait-il souvent répéter, ou ne réagit-il pas quand on l'appelle de dos ?", c: "Fait souvent répéter et ne réagit pas toujours quand on l'appelle de dos.", sp: ["medecin", "orl"] },
    { id: "aud-otit", q: "La famille parle-t-elle d'otites à répétition ?", c: "La famille signale des otites à répétition.", sp: ["medecin", "orl"] },
    { id: "aud-fort", q: "Parle-t-il très fort, ou se rapproche-t-il pour entendre ?", c: "Parle très fort ou se rapproche pour entendre.", sp: ["medecin", "orl"] }
  ]},
  { id: "vis", nom: "Vision", picto: "oeil", couleur: "#2F6FD6", items: [
    { id: "vis-pres", q: "Se rapproche-t-il beaucoup de la feuille ou plisse-t-il les yeux ?", c: "Se rapproche beaucoup de la feuille ou plisse les yeux.", sp: ["ophtalmo"] },
    { id: "vis-tab", q: "A-t-il du mal à lire ou copier au tableau ?", c: "A du mal à lire ou à copier au tableau.", sp: ["ophtalmo", "orthoptiste"] },
    { id: "vis-lign", q: "Saute-t-il des lignes ou se perd-il dans un texte ?", c: "Saute des lignes ou se perd dans un texte.", sp: ["orthoptiste", "ophtalmo"], niv: "elem" },
    { id: "vis-fat", q: "Se frotte-t-il les yeux ou a-t-il mal à la tête après la lecture ?", c: "Se frotte les yeux ou se plaint de maux de tête après un travail de lecture.", sp: ["ophtalmo", "orthoptiste"] },
    { id: "vis-dev", q: "Un œil semble-t-il dévier ?", c: "Un œil semble parfois dévier.", sp: ["ophtalmo"] }
  ]},
  { id: "lect", nom: "Lecture et écrit", picto: "livre", couleur: "#9A4FC9", items: [
    { id: "lect-phon", q: "A-t-il du mal à repérer les syllabes ou les sons dans les mots ?", c: "A du mal à repérer les syllabes et les sons dans les mots.", sp: ["ortho", "rasede"] },
    { id: "lect-dech", q: "Le déchiffrage reste-t-il très lent ou laborieux malgré l'entraînement ?", c: "Déchiffre encore très lentement, malgré un entraînement régulier.", sp: ["ortho", "rasede"], niv: "elem" },
    { id: "lect-conf", q: "Confond-il des sons proches (f/v, p/b, ch/j) ou des lettres (b/d) ?", c: "Confond des sons proches ou des lettres qui se ressemblent.", sp: ["ortho"], niv: "elem" },
    { id: "lect-comp", q: "Comprend-il mal ce qu'il lit, alors qu'il comprend bien à l'oral ?", c: "Comprend mal ce qu'il lit, alors qu'il comprend bien à l'oral.", sp: ["ortho"], niv: "elem" },
    { id: "lect-orth", q: "Son orthographe est-elle très éloignée de celle de la classe (mots difficiles à reconnaître) ?", c: "A une orthographe très éloignée de celle de la classe, avec des mots parfois difficiles à reconnaître.", sp: ["ortho"], niv: "elem" },
    { id: "lect-copie", q: "La copie est-elle très lente ou pleine d'erreurs ?", c: "Copie très lentement et avec beaucoup d'erreurs.", sp: ["ergo", "orthoptiste", "ortho"], niv: "elem" }
  ]},
  { id: "math", nom: "Nombres et calcul", picto: "calcul", couleur: "#23914A", items: [
    { id: "math-qte", q: "A-t-il du mal à comparer des quantités ou à dénombrer ?", c: "A du mal à comparer des quantités et à dénombrer.", sp: ["ortho", "rasede"] },
    { id: "math-calc", q: "Le calcul reste-t-il très difficile malgré les aides (compte toujours sur ses doigts) ?", c: "Reste en grande difficulté en calcul malgré les aides proposées.", sp: ["ortho", "rasede", "psyen"], niv: "elem" },
    { id: "math-prob", q: "Comprend-il mal les problèmes, même lus à voix haute ?", c: "Comprend difficilement les problèmes, même lus à voix haute.", sp: ["ortho", "psyen"], niv: "elem" }
  ]},
  { id: "motf", nom: "Motricité fine et graphisme", picto: "crayon", couleur: "#E05A2B", items: [
    { id: "motf-cray", q: "Tient-il son crayon de façon très inhabituelle ou crispée ?", c: "Tient son crayon de façon inhabituelle ou crispée.", sp: ["ergo", "psychomot"] },
    { id: "motf-ecr", q: "Écrire ou dessiner lui demande-t-il beaucoup d'effort (lent, peu lisible, douleur) ?", c: "Écrit ou dessine avec beaucoup d'effort : tracé lent, peu lisible ou douloureux.", sp: ["ergo", "psychomot"] },
    { id: "motf-out", q: "A-t-il du mal avec les ciseaux, la colle, la règle ou le compas ?", c: "A du mal à utiliser les ciseaux, la colle, la règle ou le compas.", sp: ["ergo", "psychomot"] },
    { id: "motf-aut", q: "A-t-il du mal à s'habiller, se chausser ou utiliser ses couverts ?", c: "A du mal à s'habiller, à se chausser ou à utiliser ses couverts.", sp: ["ergo", "psychomot"] }
  ]},
  { id: "motg", nom: "Corps, espace et temps", picto: "corps", couleur: "#7C8A12", items: [
    { id: "motg-mal", q: "Est-il maladroit, tombe-t-il ou se cogne-t-il souvent ?", c: "Est souvent maladroit, tombe ou se cogne.", sp: ["psychomot", "medecin"] },
    { id: "motg-coord", q: "A-t-il du mal à courir, sauter, attraper un ballon ?", c: "A du mal à courir, sauter ou attraper un ballon.", sp: ["psychomot"] },
    { id: "motg-esp", q: "A-t-il du mal à se repérer dans l'espace ou sur la feuille ?", c: "A du mal à se repérer dans l'espace et sur la feuille.", sp: ["psychomot", "ergo", "orthoptiste"] },
    { id: "motg-tps", q: "A-t-il du mal à se repérer dans le temps (moments de la journée, jours) ?", c: "A du mal à se repérer dans le temps.", sp: ["psychomot"] }
  ]},
  { id: "att", nom: "Attention et organisation", picto: "eclair", couleur: "#D97706", items: [
    { id: "att-conc", q: "Décroche-t-il très vite, même pendant une activité courte ?", c: "Décroche très vite, même lors d'une activité courte.", sp: ["medecin", "psyen", "neuropsy"] },
    { id: "att-bouge", q: "Bouge-t-il sans arrêt, a-t-il du mal à rester assis ?", c: "Bouge beaucoup et a du mal à rester assis.", sp: ["medecin", "psychomot", "pedopsy"] },
    { id: "att-imp", q: "Agit-il ou répond-il avant la fin des consignes, coupe-t-il souvent la parole ?", c: "Agit ou répond souvent avant la fin des consignes et coupe la parole.", sp: ["medecin", "pedopsy"] },
    { id: "att-orga", q: "Perd-il souvent ses affaires, a-t-il du mal à s'organiser ?", c: "Perd souvent ses affaires et a du mal à s'organiser.", sp: ["ergo", "neuropsy"], niv: "elem" },
    { id: "att-fat", q: "Est-il très fatigable, s'endort-il en classe ?", c: "Est très fatigable et s'endort parfois en classe.", sp: ["medecin"] }
  ]},
  { id: "emo", nom: "Émotions et comportement", picto: "coeur", couleur: "#B4418E", items: [
    { id: "emo-col", q: "A-t-il des colères fréquentes ou très fortes, difficiles à apaiser ?", c: "A des colères fréquentes ou très fortes, difficiles à apaiser.", sp: ["psyen", "cmp", "psychologue"] },
    { id: "emo-opp", q: "S'oppose-t-il souvent aux adultes ou aux règles ?", c: "S'oppose souvent aux adultes et aux règles.", sp: ["psyen", "cmp", "psychologue"] },
    { id: "emo-anx", q: "Paraît-il très anxieux (peur de l'erreur, maux de ventre, pleurs) ?", c: "Paraît très anxieux : peur de l'erreur, maux de ventre, pleurs.", sp: ["psychologue", "psyen", "cmp"] },
    { id: "emo-rep", q: "Est-il souvent isolé, triste ou en retrait ?", c: "Est souvent isolé, triste ou en retrait.", sp: ["psyen", "psychologue", "cmp"] },
    { id: "emo-agr", q: "Est-il agressif envers les autres (coups, morsures) ?", c: "Se montre parfois agressif envers les autres.", sp: ["psyen", "cmp", "pedopsy"] },
    { id: "emo-ref", q: "Refuse-t-il de venir à l'école ou pleure-t-il beaucoup en arrivant ?", c: "Refuse parfois de venir à l'école ou pleure beaucoup en arrivant.", sp: ["medecin", "psychologue", "cmp"] }
  ]},
  { id: "soc", nom: "Relations et communication", picto: "groupe", couleur: "#4F5BD5", items: [
    { id: "soc-reg", q: "Regarde-t-il peu les autres, réagit-il peu à son prénom ?", c: "Regarde peu les autres et réagit peu à son prénom.", sp: ["medecin", "pco", "camsp"] },
    { id: "soc-jeu", q: "A-t-il du mal à jouer avec les autres ou à partager un jeu ?", c: "A du mal à jouer avec les autres et à partager un jeu.", sp: ["psyen", "pco"] },
    { id: "soc-rig", q: "Supporte-t-il très mal les changements, ou a-t-il des intérêts très restreints ?", c: "Supporte très mal les changements ou a des centres d'intérêt très restreints.", sp: ["medecin", "pco"] },
    { id: "soc-sens", q: "Réagit-il très fortement aux bruits, aux textures ou au toucher ?", c: "Réagit très fortement aux bruits, aux textures ou au toucher.", sp: ["medecin", "psychomot", "ergo", "pco"] }
  ]},
  { id: "sante", nom: "Santé et vie quotidienne", picto: "lune", couleur: "#64748B", items: [
    { id: "sante-fam", q: "La famille dit-elle se sentir démunie ou épuisée face à son comportement à la maison ?", c: null, sp: ["eds", "laep", "pmi"] },
    { id: "sante-som", q: "Semble-t-il manquer de sommeil ?", c: "Semble souvent fatigué, comme s'il manquait de sommeil.", sp: ["medecin"] },
    { id: "sante-prop", q: "A-t-il encore des accidents de propreté pour son âge ?", c: "A encore des accidents de propreté pour son âge.", sp: ["medecin"] },
    { id: "sante-mal", q: "Se plaint-il souvent d'avoir mal (tête, ventre) ?", c: "Se plaint souvent d'avoir mal à la tête ou au ventre.", sp: ["medecin"] },
    { id: "sante-dang", q: "Avez-vous des inquiétudes pour sa sécurité ou son bien-être à la maison ?", c: null, sp: [], alerte: "Ce n'est pas un courrier au médecin qu'il faut : parles-en tout de suite au directeur. Si l'enfant est en danger ou risque de l'être, l'école transmet une information préoccupante à la cellule départementale (CRIP). En cas de danger immédiat : 17 ou 119." }
  ]}
];

// Ce que l'école a déjà mis en place (courrier)
const AIDES = [
  "Différenciation en classe (consignes reformulées, supports adaptés)",
  "Place adaptée dans la classe",
  "Outils d'aide (guide-lecture, minuteur, objet à manipuler…)",
  "Temps supplémentaire ou travail allégé",
  "Activités pédagogiques complémentaires (APC)",
  "Tutorat par un camarade",
  "PPRE (programme personnalisé de réussite éducative)",
  "Aide de l'enseignant spécialisé du RASED",
  "Observation ou bilan par la psychologue de l'Éducation nationale",
  "Rencontre avec la famille",
  "Équipe éducative",
  "Équipe de suivi de la scolarisation (ESS)",
  "PAP (plan d'accompagnement personnalisé)",
  "Bilan de santé de la PMI ou visite du médecin scolaire",
  "PAOA (programmation adaptée des objectifs d'apprentissage)"
];

// Rubriques de l'onglet Contacts (modifiables dans Réglages). imp : dans l'annuaire imprimé.
const GROUPES_DEFAUT = [
  { id: "ecole", nom: "École et circonscription", couleur: "#2453C7", picto: "ecole", imp: true },
  { id: "rased", nom: "RASED : aides spécialisées", couleur: "#7C3AED", picto: "groupe", imp: true },
  { id: "sante", nom: "Santé scolaire et PMI", couleur: "#0F8F6C", picto: "sante", imp: true },
  { id: "social", nom: "Aide aux familles", couleur: "#0E7490", picto: "coeur", imp: true },
  { id: "protection", nom: "Protection de l'enfance et DSDEN", couleur: "#B42318", picto: "bouclier", imp: true },
  { id: "soins", nom: "Soins et structures du secteur", couleur: "#D97706", picto: "structure", imp: true },
  { id: "commune", nom: "Mairie et sécurité", couleur: "#475569", picto: "ecole", imp: true },
  { id: "ccpb", nom: "Pays de Blain Communauté : transports, piscine", couleur: "#4D7C0F", picto: "structure", imp: true, depuis: 5 },
  { id: "crise", nom: "Appui en cas de crise (DSDEN 44)", couleur: "#B03A48", picto: "alerte", imp: true, depuis: 10 },
  { id: "vif", nom: "Violences conjugales", couleur: "#9D174D", picto: "bouclier", imp: true, depuis: 13 },
  { id: "ortho", nom: "Orthophonistes et neuropsychologues", couleur: "#A21CAF", picto: "bulle", imp: false }
];
// Rubrique d'une coordonnée qui n'en a pas encore (appareils installés avant la version 1.4)
const GRP_DE_PRO = { cmp: "soins", pco: "soins", camsp: "soins", cmpp: "soins", eds: "social", laep: "social", ortho: "ortho", neuropsy: "ortho" };
// Communes de la circonscription (filtre « Ma commune » de l'onglet Contacts)
const COMMUNES = ["Abbaretz", "Blain", "Bouvron", "Fay-de-Bretagne", "Héric", "La Chevallerais", "La Grigonnais", "Le Gavre", "Notre-Dame-des-Landes", "Nozay", "Saffré", "Treffieux", "Vay", "Vigneux-de-Bretagne"];

// Coordonnées locales par défaut (modifiables dans Réglages)
// verifie : date de vérification (AAAA-MM-JJ ou AAAA-MM). depuis : version des réglages où la fiche a été ajoutée
// (la migration ajoute aux appareils déjà installés les fiches plus récentes que leurs réglages, sans rien effacer).
// Personnes nommées de la circonscription Blain-Nozay : fonctions et courriels professionnels seulement (décision de Xavier, décembre 2026) ;
// jamais de numéro de portable. L'annuaire complet reste dans le portail de l'école (privé).
const CONTACTS_DEFAUT = [
  // Appui en cas de crise : adresses fonctionnelles de la DSDEN 44 (organigramme 2026-2027), jamais de nom de personne
  { grp: "crise", nom: "IEN de la circonscription de Blain-Nozay (secrétariat)", role: "Premier appel pour une situation grave : l'IEN est informé le jour même", tel: "02 51 81 68 44", mail: "ce.0440129b@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "DSDEN 44 : santé mentale", role: "Adresse fonctionnelle santé mentale de la direction des services départementaux", tel: "", mail: "ctd44santementale@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "DSDEN 44 : service social des élèves", role: "Assistants de service social des élèves : famille en difficulté, élève en souffrance", tel: "02 40 81 69 25", mail: "actionsociale-eleves-44@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "Équipe pHARe de la circonscription de Blain-Nozay", role: "Harcèlement entre élèves : transmettre la fiche alerte-suivi, demander un échange ou un appui (niveau 1 ou 2)", tel: "", mail: "phare-blainnozay@ac-nantes.fr", liens: [{ t: "Fiche alerte-suivi pHARe (PDF vierge)", u: "fiches/fiche-alerte-phare-blain-nozay.pdf" }], verifie: "2026-12-15", depuis: 12, zone: "bn" },
  { grp: "crise", nom: "DSDEN 44 : lutte contre le harcèlement", role: "Adresse fonctionnelle harcèlement (programme pHARe)", tel: "", mail: "stopharcelement44@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "DSDEN 44 : santé et sécurité au travail", role: "Un adulte agressé ou menacé : conseils, fiche RSST, accident de service", tel: "02 51 81 69 80", mail: "sst44@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "DSDEN 44 : service médical de l'Éducation nationale", role: "Médecins de l'Éducation nationale du département", tel: "02 40 37 32 53", mail: "medecintd44@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "DSDEN 44 : secrétariat infirmier", role: "Infirmières de l'Éducation nationale du département", tel: "02 40 37 32 50", mail: "secretariatinfirmier44@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "DSDEN 44 : IEN école inclusive", role: "Scolarisation des élèves en situation de handicap : PPS, AESH, dispositifs", tel: "02 51 81 69 43", mail: "ce.044027a@ac-nantes.fr", liens: [{ t: "Organigramme de la DSDEN 44, année 2026-2027", u: "https://www.ac-nantes.fr/media/23660/download" }], verifie: "2026-12-12", depuis: 10 },
  { grp: "crise", nom: "EMAS Adapeila (équipe mobile d'appui à la scolarisation)", role: "Appui du médico-social à l'équipe enseignante. Secteur de Blain-Nozay et mode de saisine à confirmer auprès de l'IEN", adresse: "12 rue de la Frelaudais, 44130 Blain", tel: "02 28 05 00 25", mail: "", liens: [{ t: "Adapeila : équipe mobile d'appui à la scolarité (Châteaubriant-Derval, Ancenis)", u: "https://adapeila.fr/nos-offres-et-services/equipe-mobile-dappui-a-la-scolarite-circonscriptions-chateaubriant-derval-ancenis/" }], verifie: "2026-12-12", depuis: 10 },
  { pro: "cmp", grp: "soins", nom: "CMPEA Blain (EPSYLAN)", role: "Centre médico-psychologique enfants et adolescents : souffrance, comportement, émotions", adresse: "15, rue Pierre Morin, 44130 Blain", tel: "02 40 79 86 80", mail: "", horaires: "Lun., mar., jeu., ven. 8h30-12h45 et 13h30-17h ; mer. 8h30-12h45 et 13h30-16h30", verifie: "2026-12-03" },
  { pro: "eds", grp: "social", nom: "Espace départemental des solidarités Blain-Nozay", role: "Travailleur social : écoute, aides aux familles, porte d'entrée vers les autres services", adresse: "3 bis, rue Charles de Gaulle, 44130 Blain", tel: "02 40 79 11 01", mail: "", horaires: "Lun., mer., jeu., ven. 9h-12h15 et 14h-17h15 ; mar. 14h-17h15", verifie: "2026-12-03", depuis: 2 },
  { pro: "laep", grp: "social", role: "Lieu d'accueil enfants-parents", nom: "LAEP Les P'tites Graines", adresse: "6, rue du Moulin, 44130 Blain", tel: "", mail: "laep.lesptitesgraines@gmail.com", verifie: "2026-11", depuis: 2 },
  { pro: "laep", grp: "social", role: "Lieu d'accueil enfants-parents (0 à 4 ans)", nom: "LAEP Le Sablier (Département, enfants de 0 à 4 ans)", adresse: "16, rue Charles Perron, 44100 Nantes (Dervallières). Mardi et jeudi 15h-18h, mercredi 9h30-12h et 15h-18h", tel: "02 40 43 82 66", mail: "", verifie: "2026-11", depuis: 2 },
  { pro: "pco", grp: "soins", role: "Plateforme de coordination et d'orientation (troubles du neurodéveloppement)", nom: "PCO TND 44 Ouest (APAJH 44)", adresse: "51, rue François-René de Chateaubriand, 44600 Saint-Nazaire", tel: "02 40 70 98 08", mail: "pcotndouest@apajh44.org", verifie: "2026-11" },
  { pro: "camsp", grp: "soins", role: "Centre d'action médico-sociale précoce (0 à 6 ans)", nom: "CAMSP Kerbrun (APAJH 44)", adresse: "51, rue François-René de Chateaubriand, 44600 Saint-Nazaire", tel: "", mail: "contact-kerbrun@apajh44.org", verifie: "2026-11" },
  { pro: "cmpp", grp: "soins", role: "Centre médico-psycho-pédagogique (difficultés scolaires et psychologiques)", nom: "CMPP Kerbrun (APAJH 44)", adresse: "51, rue François-René de Chateaubriand, 44600 Saint-Nazaire", tel: "", mail: "contact-kerbrun@apajh44.org", verifie: "2026-11" },
  { pro: "ortho", nom: "Cabinet d'orthophonistes de Nozay", adresse: "2 C, rue du 11 Novembre, 44170 Nozay", tel: "02 40 79 34 51", mail: "nozay.orthophonie@gmail.com", verifie: "2026-11-18", depuis: 3 },
  { pro: "pmi", grp: "sante", nom: "PMI de Blain (espace départemental des solidarités)", role: "Enfants de 0 à 6 ans : bilan de santé en maternelle, consultations gratuites", adresse: "3 bis, rue Charles de Gaulle, 44130 Blain", tel: "02 40 79 11 01", mail: "", horaires: "Lun., mer., jeu., ven. 9h-12h15 et 14h-17h15 ; mar. 14h-17h15", note: "Même numéro que l'espace départemental des solidarités. Ce numéro va changer : à revérifier.", verifie: "2026-12-03", depuis: 4 },
  { grp: "protection", nom: "Standard de la DSDEN de Loire-Atlantique", role: "Standard de la direction des services départementaux de l'Éducation nationale", adresse: "8, rue du Général Margueritte, BP 72616, 44326 Nantes cedex 3", tel: "02 40 37 37 37", mail: "", verifie: "2026-12-03", depuis: 4 },
  { pro: "ime", grp: "soins", nom: "IME de Blain", role: "IME Frida Kahlo (Adapeila) : 6 à 20 ans, semi-internat, troubles du neurodéveloppement (orientation par la MDPH)", adresse: "30, rue de la Goupillais, 44130 Blain", tel: "02 40 79 02 65", mail: "", horaires: "Lun., mar., jeu., ven. 8h30-12h15 et 13h15-16h30 ; mer. 8h30-12h30", verifie: "2026-12-03", depuis: 4 },
  { grp: "commune", nom: "Mairie de Blain", role: "Accueil de la mairie (service scolaire, périscolaire)", adresse: "2, rue Charles de Gaulle, CS 90001, 44130 Blain", tel: "02 40 79 00 08", mail: "", horaires: "Lun. au mer. 8h30-12h15 et 13h30-17h30 ; jeu. 8h30-12h15 ; ven. 8h30-12h15 et 13h30-17h ; sam. 9h-12h (état civil seulement). Varie en juillet et août.", communes: ["Blain"], verifie: "2026-12-03", depuis: 4 },
  { grp: "commune", nom: "Communauté de brigades de Blain (gendarmerie)", role: "Gendarmerie de Blain", adresse: "", tel: "02 40 79 00 17", mail: "cob.blain@gendarmerie.interieur.gouv.fr", communes: ["Blain"], verifie: "2026-12-03", depuis: 4 },
  { pro: "sessad", grp: "soins", nom: "SESSAD Nord (ADAPEI 44), secrétariat", role: "Service d'éducation spéciale et de soins à domicile (12, rue de la Frelaudais, Blain). Joint aussi pour l'UEMA de Châteaubriant", adresse: "", tel: "02 28 05 00 25", mail: "sessadnord@adapei44.asso.fr", horaires: "Lun., mar., jeu. 8h30-12h30 et 13h30-17h30 ; mer., ven. 8h30-12h30 et 13h30-16h30", verifie: "2026-12-04", depuis: 5 },
  { pro: "uema", grp: "soins", nom: "UEMA de Châteaubriant (Adapeila)", role: "Unité d'enseignement maternelle autisme, école maternelle René Guy Cadou à Châteaubriant (secteur Nord-Loire)", adresse: "École maternelle René Guy Cadou, Châteaubriant", tel: "02 28 05 00 25", mail: "", note: "Joignable par le secrétariat du SESSAD Nord.", verifie: "2026-12-06", depuis: 7 },
  { pro: "uema", grp: "soins", nom: "UEMA Stéphane Hessel, Saint-Herblain (Adapeila)", role: "Unité d'enseignement maternelle autisme, école maternelle Stéphane Hessel", adresse: "2, rue du Docteur Alfred Corlay, Saint-Herblain", tel: "", mobile: "06 65 83 17 60", mail: "", verifie: "2026-12-06", depuis: 7 },
  { pro: "itep", grp: "soins", nom: "ITEP Célestin Freinet (PEP Pays de la Loire)", role: "ITEP, 6 à 20 ans, à Ancenis-Saint-Géréon", adresse: "Ancenis-Saint-Géréon", tel: "", mail: "", verifie: "2026-12-06", depuis: 7 },
  { pro: "itep", grp: "soins", nom: "DITEP de Gesvres (Moissons Nouvelles)", role: "Dispositif ITEP, 3 à 20 ans : accueil de jour, hébergement de semaine ou suivi ambulatoire (SESSAD)", adresse: "4, rue des Coteaux, 44119 Treillières", tel: "", mail: "", verifie: "2026-12-06", depuis: 7 },
  { pro: "itep", grp: "soins", nom: "DITEP Lamoricière (Fondation OVE)", role: "Dispositif ITEP à Nantes", adresse: "13-1, rue Arsène Leloup, 44100 Nantes", tel: "", mail: "", verifie: "2026-12-06", depuis: 7 },
  { grp: "ccpb", nom: "Centre aquatique Canal Forêt", role: "Pôle équipements sportifs, centre aquatique (équipe d'accueil)", adresse: "10, boulevard de Bretagne, 44130 Blain", tel: "02 28 05 39 01", mail: "mns@paysdeblain.fr", verifie: "2026-12-04", depuis: 5 },
  { pro: "tisf", grp: "social", nom: "ADT 44 (Aide à domicile pour tous), agence de Blain", role: "Association d'aide à domicile : intervient aussi auprès des familles (TISF, assistants de vie), à demander directement par la famille", adresse: "7, rue Saint-Laurent, 44130 Blain", tel: "", mail: "", note: "Téléphone non retrouvé : à compléter. Site : aideadomicilepourtous.org. Pour les familles, la Caf cite aussi ADMR 44 (admr44.org) et Anadom (anadom.fr, Nantes Métropole).", verifie: "2026-12-06", depuis: 8 },
  { grp: "ecole", nom: "Appoline Vilain, IEN de la circonscription", role: "Inspectrice de l'Éducation nationale : situation grave, avis, signalement", verifie: "2026-12-03", depuis: 11 },
  { grp: "ecole", nom: "Tiphaine Le Thuaut, conseillère pédagogique (CPC)", role: "Conseil pédagogique, accompagnement des équipes", mail: "tiphaine.le-thuaut@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "ecole", nom: "Sophie Guirriec, conseillère pédagogique (CPC)", role: "Conseil pédagogique, accompagnement des équipes", mail: "sophie.guirriec@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "ecole", nom: "M. Durand, enseignant référent", role: "Enseignant référent (MDPH) : PPS, GEVA-Sco, équipe de suivi de la scolarisation (ESS)", mail: "erpu-sect15@ac-nantes.fr", note: "Boîte du secteur 15.", verifie: "2026-12-03", depuis: 11 },
  { grp: "ecole", nom: "PIAL (pôle inclusif d'accompagnement localisé)", role: "Demandes et suivi des AESH", mail: "pial.0440308w@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "rased", nom: "RASED de Nozay-Blain (boîte commune)", role: "Demande d'aide au RASED, rendez-vous avec la psychologue", mail: "rased.nozay@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "rased", nom: "Estelle Lucas", role: "Enseignante spécialisée, aide à dominante pédagogique (maître E)", communes: ["Abbaretz","Héric","La Grigonnais","Notre-Dame-des-Landes","Nozay","Saffré","Treffieux","Vay"], verifie: "2026-12-03", depuis: 11 },
  { grp: "rased", nom: "Florence Beulé", role: "Enseignante spécialisée, aide à dominante pédagogique (maître E)", mail: "florence.beule1@ac-nantes.fr", communes: ["Blain","Bouvron","Fay-de-Bretagne","La Chevallerais","Le Gavre","Vigneux-de-Bretagne"], verifie: "2026-12-03", depuis: 11 },
  { grp: "rased", nom: "Mélanie Ropert", role: "Enseignante spécialisée, aide à dominante relationnelle (maître G)", note: "Intervient dans toutes les communes.", verifie: "2026-12-03", depuis: 11 },
  { grp: "rased", nom: "Jéhanne Monfort", role: "Psychologue de l'Éducation nationale", mail: "jehanne.monfort@ac-nantes.fr", communes: ["Abbaretz","Blain","Bouvron","Fay-de-Bretagne","La Chevallerais","La Grigonnais","Le Gavre","Nozay","Saffré","Treffieux","Vay"], note: "Boîte du RASED : rased.nozay@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "rased", nom: "Solène Lucchi", role: "Psychologue de l'Éducation nationale", mail: "solene.lucchi@ac-nantes.fr", communes: ["Héric","Notre-Dame-des-Landes"], note: "Boîte du RASED : 44rased.orvault@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "rased", nom: "Pascale Menou", role: "Psychologue de l'Éducation nationale", mail: "irased-coueron@ac-nantes.fr", communes: ["Vigneux-de-Bretagne"], verifie: "2026-12-03", depuis: 11 },
  { grp: "sante", nom: "Centre médico-scolaire de Blain", role: "Médecin et infirmière de l'Éducation nationale : PAI, PAP, visites, avis médical", adresse: "17, route Waldeck Rousseau, 44130 Blain", tel: "06 27 94 40 20", mail: "cms.blain@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "sante", nom: "Dr Marie Guiselin, médecin de l'Éducation nationale", role: "Avis médical, PAI, PAP, lien avec les médecins de la famille", mail: "Marie.Guiselin@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "sante", nom: "Alexandra Couëdel, infirmière scolaire", role: "Infirmière puéricultrice de l'Éducation nationale : dépistages, conseils de santé. Intervient aussi dans les écoles du secteur", adresse: "Collège Alice Milliat, Blain", tel: "02 40 79 01 33", mail: "infirmerie.alicemilliat@ac-nantes.fr", verifie: "2026-12-03", depuis: 11 },
  { grp: "protection", nom: "Valérie Gusse, conseillère technique de service social (DSDEN 44)", role: "Service social en faveur des élèves : situation d'un élève, d'une famille, d'un adulte en difficulté", adresse: "DSDEN de Loire-Atlantique, 8, rue du Général Margueritte, BP 72616, 44326 Nantes cedex 3", tel: "02 51 81 69 25", note: "Secrétariat : Alexa Chaigneau.", verifie: "2026-12-03", depuis: 11 },
  { grp: "commune", nom: "Lieutenant Ogereau, gendarmerie", role: "Gendarmerie : contact de proximité, sécurité autour de l'école", mail: "mickael.ogerau@gendarmerie.interieur.gouv.fr", communes: ["Blain"], verifie: "2026-12-03", depuis: 11 },
  { grp: "commune", nom: "Police municipale de Blain", role: "Sécurité autour de l'école, circulation", mail: "policemunicipale@ville-blain.fr", communes: ["Blain"], note: "Agents : Nathalie Chapeau, Emmanuel Pedrono, Nathalie Cojo.", verifie: "2026-12-03", depuis: 11 },
  { grp: "ecole", nom: "Audrey Ragot, enseignante référente aux usages du numérique (ERUN)", role: "Usages du numérique, pour les circonscriptions de Blain-Nozay et de Châteaubriant-Derval", mail: "audrey-bea.ragot@ac-nantes.fr", verifie: "2026-12-04", depuis: 11 },
  { grp: "ecole", nom: "Benjamin Boureau, professeur relais enfants du voyage (PREV)", role: "Scolarisation des enfants du voyage (équipe départementale 44), pour les circonscriptions de Pontchâteau, Blain-Nozay, Donges-Savenay et Couëron", mail: "benjamin.boureau@ac-nantes.fr", verifie: "2026-12-04", depuis: 11 },
  { grp: "ecole", nom: "Pauline Papin, animatrice pédagogique départementale (OCCE 44)", role: "Animation pédagogique départementale", adresse: "21, rue Émile Péhant, 44000 Nantes", tel: "02 40 46 93 93", liens: [{t: "Site", u: "https://ad44.occe.coop/"}], verifie: "2026-12-04", depuis: 11 },
  { grp: "ccpb", nom: "Karen Olivero, service transports (Pays de Blain Communauté)", role: "Service transports", adresse: "29, route du Château d'eau, 44130 Blain", tel: "02 40 79 16 51", mail: "karen.olivero@paysdeblain.fr", note: "Boîte du service : transports@paysdeblain.fr", verifie: "2026-12-04", depuis: 11 },
  // Héric, Nozay : repères trouvés en décembre 2026 (sources publiques). Compléter ou corriger dans Réglages › Contacts.
  { grp: "commune", nom: "Mairie de Héric", role: "Accueil de la mairie (service scolaire, périscolaire)", adresse: "2, rue Saint-Jean, 44810 Héric", tel: "02 40 57 96 10", mail: "contact.mairie@heric.fr", communes: ["Héric"], liens: [{ t: "Annuaire Service-public : mairie de Héric", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/cfb848b0-8d31-4898-a5ff-94a798fdd38d" }], verifie: "2026-12-18", depuis: 11 },
  { grp: "ecole", nom: "Collège Marcelle Baron (Héric)", role: "Collège public du secteur d'Héric : liaison CM2-6e, affectation, SEGPA et ULIS à demander à la direction", adresse: "3, rue Anne de Bretagne, 44810 Héric", tel: "", mail: "", communes: ["Héric"], note: "Téléphone à compléter.", verifie: "2026-12-12", depuis: 11 },
  { grp: "ecole", nom: "Collège Jean Mermoz (Nozay)", role: "Collège public du secteur de Nozay, avec ULIS : liaison CM2-6e", adresse: "19, route d'Abbaretz, 44170 Nozay", tel: "", mail: "", communes: ["Nozay"], note: "Téléphone à compléter.", verifie: "2026-12-12", depuis: 11 },
  { grp: "ecole", nom: "Collège Alice Milliat (Blain)", role: "Collège public du secteur de Blain : liaison CM2-6e", adresse: "", tel: "", mail: "", communes: ["Blain"], note: "À compléter.", verifie: "2026-12-12", depuis: 11 },
  { grp: "commune", nom: "Communauté de communes de Nozay", role: "Intercommunalité : Abbaretz, La Grigonnais, Nozay, Puceul, Saffré, Treffieux, Vay", adresse: "9, rue de l'Église, 44170 Nozay", tel: "02 40 79 51 51", mail: "", communes: ["Abbaretz", "La Grigonnais", "Nozay", "Saffré", "Treffieux", "Vay"], note: "À vérifier.", verifie: "2026-12-12", depuis: 11 },
  { pro: "caf", grp: "social", nom: "Caf de Loire-Atlantique, point d'accueil de Blain", role: "Prestations familiales, allocation de rentrée scolaire, accompagnement des familles", adresse: "Rue des Bataillons FFI, 44130 Blain", tel: "", mail: "", horaires: "Sans rendez-vous : jeudi 9h-12h30 et 14h-16h. Sur rendez-vous : mardi 14h-16h (à prendre sur caf.fr). Horaires variables pendant les vacances", liens: [{ t: "Caf : point d'accueil de Blain", u: "https://www.caf.fr/allocataires/caf-de-loire-atlantique/nous-contacter/points-d-accueil-de-votre-caf/blain" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { grp: "social", nom: "115, Samu social (hébergement d'urgence)", role: "Orientation vers un hébergement d'urgence. Gratuit, jour et nuit", tel: "115", mail: "", liens: [{ t: "Service-public : hébergement des personnes en précarité", u: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2003" }], verifie: "2026-12-18", depuis: 14 },
  // CCAS des communes de la circonscription (annuaire Service-public, données du 15 septembre 2025 ; Bouvron : 9 décembre 2025). Fay-de-Bretagne, Le Gavre, Notre-Dame-des-Landes : pas de CCAS à l'annuaire, voir la mairie.
  { pro: "ccas", grp: "social", nom: "CCAS de Blain", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 79 00 08", mail: "ccas@ville-blain.fr", communes: ["Blain"], liens: [{ t: "Annuaire Service-public : CCAS de Blain", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/0281bf6a-093e-4c8c-b03e-9c005bf40a98" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Bouvron", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 56 32 18", mail: "", communes: ["Bouvron"], liens: [{ t: "Annuaire Service-public : CCAS de Bouvron", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/655566d6-e61a-4377-ac56-fc5a3f5b9043" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Héric", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 57 96 10", mail: "ccas@heric.fr", communes: ["Héric"], liens: [{ t: "Annuaire Service-public : CCAS de Héric", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/73324914-cfed-4568-ae4b-dd068debf783" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Nozay", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 79 79 79", mail: "ccas@nozay44.fr", communes: ["Nozay"], liens: [{ t: "Annuaire Service-public : CCAS de Nozay", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/9633cf52-59dd-4136-b974-65936c94e0f0" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Abbaretz", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 87 00 13", mail: "mairie@abbaretz.fr", communes: ["Abbaretz"], liens: [{ t: "Annuaire Service-public : CCAS de Abbaretz", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/8d31cc3d-83cd-46e2-9c68-75a4dc166038" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de La Chevallerais", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 79 10 12", mail: "mairie@lachevallerais.fr", communes: ["La Chevallerais"], liens: [{ t: "Annuaire Service-public : CCAS de La Chevallerais", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/adfb1451-99c0-4953-99ce-959e66192d11" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de La Grigonnais", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 51 36 61", mail: "ccas@lagrigonnais.fr", communes: ["La Grigonnais"], liens: [{ t: "Annuaire Service-public : CCAS de La Grigonnais", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/9c776e88-6c9a-4708-bd05-d666100ac7ad" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Saffré", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 77 23 18", mail: "mairie@saffre.fr", communes: ["Saffré"], liens: [{ t: "Annuaire Service-public : CCAS de Saffré", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/e64489cf-b863-4379-bc4f-1ae12426f3ec" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Treffieux", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 51 48 19", mail: "mairie@treffieux.fr", communes: ["Treffieux"], liens: [{ t: "Annuaire Service-public : CCAS de Treffieux", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/33e1af57-8b10-4b0c-b3c0-ed53f190d43a" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Vay", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 79 47 18", mail: "ccas@vay.fr", communes: ["Vay"], liens: [{ t: "Annuaire Service-public : CCAS de Vay", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/04bf7887-a177-4d7a-a5c1-022e05cad486" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  { pro: "ccas", grp: "social", nom: "CCAS de Vigneux-de-Bretagne", role: "Centre communal d'action sociale : aides et accompagnement des familles en difficulté", tel: "02 40 57 39 56", mail: "contact@vigneuxdebretagne.fr", communes: ["Vigneux-de-Bretagne"], liens: [{ t: "Annuaire Service-public : CCAS de Vigneux-de-Bretagne", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/58d30b01-29d7-45dd-a0eb-c39a14c8e572" }], zone: "bn", verifie: "2026-12-18", depuis: 14 },
  // Violences conjugales (vérifié le 16 décembre 2026). cle : repère de la carte « Numéros utiles » (CARTE_VIF)
  { grp: "vif", cle: "3919", nom: "3919, Violences Femmes Info", role: "Écoute, information et orientation des femmes victimes de violences, de leur entourage et des professionnels. Gratuit, anonyme, jour et nuit, n'apparaît pas sur les factures. Ce n'est pas un numéro d'urgence : en danger, le 17", tel: "3919", mail: "", liens: [{ t: "Service-public : violences conjugales", u: "https://www.service-public.gouv.fr/particuliers/vosdroits/F12544" }], verifie: "2026-12-16", depuis: 13 },
  { grp: "vif", cle: "116006", nom: "116 006, aide aux victimes (France Victimes)", role: "Écoute et orientation des victimes vers une association d'aide aux victimes. Gratuit, tous les jours de 9h à 20h", tel: "116 006", mail: "victimes@116006.fr", liens: [{ t: "Service-public : violences conjugales", u: "https://www.service-public.gouv.fr/particuliers/vosdroits/F12544" }], verifie: "2026-12-16", depuis: 13 },
  { grp: "vif", cle: "tchat", nom: "Signalement en ligne (tchat avec la police ou la gendarmerie)", role: "Échanger par écrit avec des policiers ou gendarmes formés, qui peuvent déclencher une intervention. Jour et nuit ; la conversation peut être quittée vite et effacée", tel: "", mail: "", note: "En cas de danger : 17, ou SMS au 114 si parler est difficile.", liens: [{ t: "Arrêtons les violences : violences au sein du couple", u: "https://arretonslesviolences.gouv.fr/besoin-d-aide/violences-au-sein-du-couple" }], verifie: "2026-12-16", depuis: 13 },
  { grp: "vif", cle: "citadelles", nom: "Citad'elles (Ville de Nantes)", role: "Accueil gratuit des femmes victimes de violences et de leurs enfants : écoute, mise à l'abri en urgence, accompagnement", adresse: "8, boulevard Vincent-Gâche, 44200 Nantes", tel: "02 40 41 51 51", mail: "contact@nantescitadelles.fr", horaires: "Tous les jours, 9h-22h (horaires temporaires ; d'ordinaire 24h/24)", note: "En cas d'urgence vitale : 15 ou 17.", liens: [{ t: "Nantes Métropole : lutter contre les violences faites aux femmes", u: "https://metropole.nantes.fr/violences-femmes" }], verifie: "2026-12-16", depuis: 13 },
  { grp: "vif", cle: "sfla", nom: "Solidarité Femmes Loire-Atlantique", role: "Association : accompagnement des femmes victimes de violences conjugales et familiales et de leurs enfants", adresse: "23, rue Jeanne-d'Arc (2e étage), 44000 Nantes", tel: "02 40 12 12 40", mail: "contact@solidaritefemmes-la.fr", liens: [{ t: "Nantes Métropole : lutter contre les violences faites aux femmes", u: "https://metropole.nantes.fr/violences-femmes" }], verifie: "2026-12-16", depuis: 13 },
  { grp: "vif", cle: "fv44", nom: "France Victimes 44 (Nantes)", role: "Association d'aide aux victimes : écoute, information sur les droits, accompagnement. Sur rendez-vous, aussi au lieu d'accès au droit de Châteaubriant et à Citad'elles", adresse: "Pôle associatif Désiré Colombe, 8, rue Arsène-Leloup, 44100 Nantes", tel: "02 40 89 47 07", mail: "contact@francevictimes44-nantes.fr", horaires: "Du lundi au vendredi, 9h-18h", liens: [{ t: "France Victimes : fiche de l'association (Loire-Atlantique)", u: "https://www.france-victimes.fr/index.php/component/association/?view=fiche&id=346" }], verifie: "2026-12-16", depuis: 13 },
  { grp: "vif", cle: "cidff", nom: "CIDFF de Loire-Atlantique (Nantes)", role: "Centre d'information sur les droits des femmes et des familles : information juridique, autonomie", adresse: "31, boulevard Émile-Gabory, 44200 Nantes", tel: "02 40 48 13 83", mail: "", liens: [{ t: "Nantes Métropole : lutter contre les violences faites aux femmes", u: "https://metropole.nantes.fr/violences-femmes" }], verifie: "2026-12-16", depuis: 13 },
  { grp: "vif", cle: "iscg", nom: "Intervenantes sociales en gendarmerie (Département)", role: "Accompagnement des femmes victimes avant, pendant et après les procédures judiciaires (ancien Pôle d'aide aux victimes)", adresse: "Caserne Lamoricière, 4, rue d'Allonville, 44000 Nantes", tel: "02 28 24 14 44", mobile: "06 31 64 58 17", mail: "", note: "Portable : intervenante du secteur de Blain, Nozay, Héric (carte des secteurs du Département, 2023 : à revérifier). Autre ligne fixe à Nantes : 02 28 24 14 43.", liens: [{ t: "Département : des professionnels à votre écoute", u: "https://www.loire-atlantique.fr/44/violences-faites-aux-femmes/des-professionnel-les-a-votre-ecoute/c_1277447" }, { t: "Carte des secteurs des intervenants sociaux (PDF, 2023)", u: "https://www.loire-atlantique.fr/upload/docs/application/pdf/2023-10/secteurs_intervention_iscg_janvier2023.pdf" }], verifie: "2026-12-16", depuis: 13 }
];

// Carte « Numéros utiles » à remettre à une mère (titre neutre, sans le mot « violences »).
// Les lignes « cle » reprennent le contact de l'onglet Contacts (modifiable dans Réglages) ; « pro » : la fiche liée (EDS) « nom » remplace le nom du contact sur la carte.
const CARTE_VIF = [
  { cle: "3919", nom: "Ligne d'écoute nationale", txt: "Écoute gratuite et anonyme, jour et nuit. N'apparaît pas sur la facture." },
  { num: "17", nom: "Police, gendarmerie", txt: "En cas de danger. SMS au 114 si parler est difficile." },
  { num: "119", nom: "Allô 119", txt: "Pour un enfant, jour et nuit, gratuit." },
  { cle: "citadelles", txt: "Accueil des femmes et de leurs enfants, à Nantes." },
  { cle: "sfla", txt: "Association, à Nantes." },
  { cle: "fv44", txt: "Aide et information sur les droits, sur rendez-vous." },
  { pro: "eds", txt: "Travailleur social, près de chez vous." }
];

CONTACTS_DEFAUT.forEach(function (c) { if (!c.grp) c.grp = GRP_DE_PRO[c.pro] || "ecole"; });

// Se former : sections (titre, couleur, contenu HTML simple)
const FORMATION = [
  { id: "parcours", titre: "Le parcours, étape par étape", couleur: "#2453C7", html: `
    <ol class="etapes">
      <li><b>Observer et noter.</b> Des faits datés, des exemples précis, des travaux. Comparer avec les autres élèves du même âge.</li>
      <li><b>En parler en équipe.</b> Conseil de cycle, collègue de l'an dernier, RASED et psychologue scolaire.</li>
      <li><b>Adapter en classe.</b> Différenciation, APC, PPRE, outils. Laisser du temps (quelques semaines) et noter ce qui change.</li>
      <li><b>Rencontrer la famille.</b> Écouter ce qu'elle observe à la maison. Décrire, sans diagnostiquer. Proposer de consulter le médecin et remettre le courrier de l'école.</li>
      <li><b>Réunir une équipe éducative</b> si les difficultés durent ou si plusieurs professionnels sont concernés.</li>
      <li><b>Suivre.</b> Noter les démarches de la famille, les bilans reçus, les aménagements décidés. Refaire le point régulièrement.</li>
    </ol>` },
  { id: "dire", titre: "Ce que l'on peut dire, ce que l'on évite", couleur: "#0F8F6C", html: `
    <div class="deuxcol">
      <div><h4>On peut</h4><ul>
        <li>Décrire ce que l'on voit en classe, avec des exemples.</li>
        <li>Dire ce qui va bien, avant ce qui inquiète.</li>
        <li>Conseiller de consulter le médecin, qui seul peut orienter.</li>
        <li>Expliquer à l'oral à quoi servent les professionnels et les structures.</li>
        <li>Donner les informations pratiques : gratuité, ordonnance, délais.</li>
      </ul></div>
      <div><h4>On évite</h4><ul>
        <li>Poser un diagnostic (« il est dyslexique », « hyperactif », « autiste »).</li>
        <li>Écrire le nom d'un spécialiste à consulter dans un document remis à la famille.</li>
        <li>Promettre un résultat ou un délai.</li>
        <li>Parler d'un élève devant d'autres familles.</li>
        <li>Garder des notes sur l'élève plus longtemps que nécessaire.</li>
      </ul></div>
    </div>` },
  { id: "famille", titre: "En parler avec la famille", couleur: "#C2417A", html: `
    <ul>
      <li><b>Préparer :</b> deux ou trois exemples concrets, un travail de l'élève, ce que l'école a déjà essayé.</li>
      <li><b>Commencer par l'enfant :</b> ses réussites, ce qu'il aime, ses efforts.</li>
      <li><b>Demander ce que voient les parents</b> à la maison, avant de conclure. Leurs observations rejoignent souvent les nôtres.</li>
      <li><b>Parler de besoins,</b> pas de défauts : « il a besoin de plus de temps pour… ».</li>
      <li><b>Rassurer sur le but :</b> comprendre pour mieux aider, le plus tôt possible.</li>
      <li><b>Laisser un écrit simple :</b> le courrier pour le médecin, les fiches pratiques des structures en accès direct.</li>
      <li><b>Fixer un prochain point</b> avant de se quitter.</li>
    </ul>` },
  { id: "separes", titre: "Parents séparés : l'autorité parentale à l'école", couleur: "#0E7490", html: `
    <p>Sauf décision du juge, les deux parents exercent ensemble l'autorité parentale, qu'ils vivent ensemble ou non, mariés ou pas. L'école garde avec chacun des relations de même nature. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=3" target="_blank" rel="noopener">Guide autorité parentale, p. 1</a> · <a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=5" target="_blank" rel="noopener">Guide autorité parentale, p. 3</a>)</span></p>
    <h4>Informer les deux parents</h4><ul>
      <li><b>Les mêmes documents pour chacun</b> : convocations, livret scolaire, réponses aux demandes d'information ou de rendez-vous. Quand l'école sait que les parents vivent séparément, elle envoie tout à chacun des deux. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=3" target="_blank" rel="noopener">Guide autorité parentale, p. 1</a> · <a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=6" target="_blank" rel="noopener">Guide autorité parentale, p. 4</a>)</span></li>
      <li><b>La fiche de renseignements</b> de début d'année doit permettre d'indiquer l'adresse de chacun des parents. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=13" target="_blank" rel="noopener">Guide autorité parentale, p. 11</a>)</span></li>
      <li><b>Un parent demande de ne pas informer l'autre</b> : les parents titulaires de l'autorité parentale ont le même droit à être informés. Seule une décision du juge aux affaires familiales peut faire obstacle à l'information d'un parent. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=13" target="_blank" rel="noopener">Guide autorité parentale, p. 11</a> · <a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=6" target="_blank" rel="noopener">Guide autorité parentale, p. 4</a>)</span></li>
      <li><b>Le parent qui n'exerce plus l'autorité parentale</b> (décision du juge) garde en principe un droit de surveillance : être informé (résultats, absences, décisions importantes), consulté, proposer ; jamais exiger ni interdire. L'autre parent est prévenu de cette communication. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=6" target="_blank" rel="noopener">Guide autorité parentale, p. 4 et 5</a>)</span></li>
    </ul>
    <h4>Qui signe, qui décide ?</h4><ul>
      <li><b>Actes usuels : un seul parent suffit</b>, l'accord de l'autre est présumé. Exemples : sortie scolaire en France, justification d'une absence brève (même à l'oral), inscription, réinscription ou radiation (en informant l'autre), demande de résultats ou de certificat de scolarité. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=11" target="_blank" rel="noopener">Guide autorité parentale, p. 9 et 10</a>)</span></li>
      <li><b>Si un parent a dit son désaccord à l'école</b>, la présomption tombe : pour cet acte, il faut l'accord des deux, sinon l'école commet une erreur de droit. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=11" target="_blank" rel="noopener">Guide autorité parentale, p. 9</a> · <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F3133" target="_blank" rel="noopener">Service-public</a>)</span></li>
      <li><b>Actes importants : l'accord des deux parents</b>. Exemples : décision d'orientation, redoublement ou saut de classe, inscription dans le privé. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=11" target="_blank" rel="noopener">Guide autorité parentale, p. 9 et 10</a>)</span></li>
      <li><b>Changement d'école</b> demandé par un parent qui déménage : il est recommandé de prévenir l'autre parent que l'enfant quitte l'école. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=11" target="_blank" rel="noopener">Guide autorité parentale, p. 9</a>)</span></li>
      <li><b>Autorité parentale confiée à un seul parent</b> par le juge : lui seul décide pour la scolarité (choix de l'école, signatures, autorisations d'absence). <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=6" target="_blank" rel="noopener">Guide autorité parentale, p. 4</a>)</span></li>
    </ul>
    <h4>Le jugement</h4><ul>
      <li><b>Demande la copie de la décision</b> qui touche à la scolarité : elle doit être transmise au directeur. Sans elle, l'école applique la règle commune (autorité parentale conjointe). <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=5" target="_blank" rel="noopener">Guide autorité parentale, p. 3</a> · <a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=6" target="_blank" rel="noopener">Guide autorité parentale, p. 4</a>)</span></li>
      <li><b>L'école ne tranche pas un désaccord entre parents</b> : c'est le juge aux affaires familiales, saisi en urgence (référé) si besoin, par exemple pour un changement d'école. <span class="src">(<a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F3133" target="_blank" rel="noopener">Service-public</a> · <a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=5" target="_blank" rel="noopener">Guide autorité parentale, p. 3</a>)</span></li>
    </ul>
    <h4>À la sortie</h4><ul>
      <li><b>En maternelle</b>, l'enfant est remis à la fin de chaque demi-journée aux personnes responsables, ou aux personnes qu'elles ont désignées par écrit au directeur. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/fiches-de-acteurs-strategie-fonctionnement-ecole-accueil-surveillance-eleves-131022.pdf" target="_blank" rel="noopener">Éduscol, accueil des élèves</a>)</span></li>
      <li><b>Un doute à la sortie</b> (un parent se présente, l'autre conteste) : préviens le directeur, qui s'appuie sur le jugement transmis. Sans jugement, chaque parent garde l'autorité parentale. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=5" target="_blank" rel="noopener">Guide autorité parentale, p. 3</a> · <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F3133" target="_blank" rel="noopener">Service-public</a>)</span></li>
    </ul>
    <h4>Élections, conflits</h4><ul>
      <li><b>Élections des représentants de parents</b> : chacun des deux parents est électeur et reçoit tout le matériel de vote, sauf retrait de l'autorité parentale. Une voix par électeur. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=9" target="_blank" rel="noopener">Guide autorité parentale, p. 7</a>)</span></li>
      <li><b>Le dialogue se rompt</b> : les représentants de parents peuvent jouer un rôle de médiation ; ensuite l'IEN de circonscription, puis le médiateur académique. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=14" target="_blank" rel="noopener">Guide autorité parentale, p. 12 et 13</a>)</span></li>
      <li><b>Médiation familiale</b> : le juge peut la proposer aux parents séparés. Elle est interdite quand des violences sont alléguées : voir <button class="sigle-btn" data-act="p-page" data-v="vif">Protéger › Violences conjugales</button>. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=15" target="_blank" rel="noopener">Guide autorité parentale, p. 13</a> · <a href="https://arretonslesviolences.gouv.fr/besoin-d-aide/violences-au-sein-du-couple" target="_blank" rel="noopener">Arrêtons les violences</a>)</span></li>
    </ul>` },
  { id: "ase", titre: "Enfant confié à l'aide sociale à l'enfance", couleur: "#B42318", html: `
    <p>Le juge des enfants peut confier un enfant au service de l'aide sociale à l'enfance (ASE) du Département : il vit alors en famille d'accueil ou en établissement. Il a droit, autant que possible, au même quotidien que les autres enfants. Ses parents restent titulaires de l'autorité parentale, mais ne l'exercent plus seuls. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2024/01/guide_acte_usuels.pdf#page=6" target="_blank" rel="noopener">Guide national des actes usuels, p. 5</a> · <a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2024/01/guide_acte_usuels.pdf#page=8" target="_blank" rel="noopener">Guide national des actes usuels, p. 7</a>)</span></p>
    <h4>Qui fait quoi ?</h4><ul>
      <li><b>Le lieu d'accueil</b> (assistant familial, maison d'enfants) devient l'interlocuteur principal de l'école au quotidien et accomplit les actes usuels. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=7" target="_blank" rel="noopener">Guide autorité parentale, p. 5</a>)</span></li>
      <li><b>Le référent ASE</b> (travailleur social du Département) fait partie de la communauté éducative de l'enfant, avec les parents et le lieu d'accueil : invite-le aux équipes éducatives et aux ESS. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=45" target="_blank" rel="noopener">Étude ONPE 2026, p. 43</a> · <a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=94" target="_blank" rel="noopener">Étude ONPE 2026, p. 92</a>)</span></li>
      <li><b>Les parents</b> restent responsables légalement : ils sont associés à toute décision importante pour la scolarité, peuvent demander à rencontrer les enseignants et reçoivent les résultats, directement ou par le lieu d'accueil. Sauf si le juge a décidé de garder le lieu d'accueil anonyme : ces droits ne peuvent alors pas s'exercer. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=7" target="_blank" rel="noopener">Guide autorité parentale, p. 5 et 6</a>)</span></li>
      <li><b>Demande à connaître le cadre</b> : ce que le juge a fixé et qui touche à la vie scolaire, et la liste des actes usuels annexée au projet pour l'enfant (PPE), celle que le lieu d'accueil ne peut pas faire sans en référer à l'ASE. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf#page=7" target="_blank" rel="noopener">Guide autorité parentale, p. 5</a> · <a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2024/01/guide_acte_usuels.pdf#page=6" target="_blank" rel="noopener">Guide national des actes usuels, p. 5</a>)</span></li>
    </ul>
    <h4>Qui signe quoi ? Les recommandations nationales</h4><ul>
      <li><b>L'ASE ou le lieu d'accueil décide seul, en informant les parents</b> : sorties scolaires à la journée, justification d'absences brèves, informations courantes du cahier de liaison, cantine, garderie, transports scolaires. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2024/01/guide_acte_usuels.pdf#page=24" target="_blank" rel="noopener">Guide national des actes usuels, p. 23</a>)</span></li>
      <li><b>Il faut l'autorisation des parents</b> : inscription dans une école, signature du règlement intérieur, droit à l'image et photo de classe, signature du carnet de notes, colonie de vacances, redoublement. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2024/01/guide_acte_usuels.pdf#page=24" target="_blank" rel="noopener">Guide national des actes usuels, p. 23</a> · <a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2024/01/guide_acte_usuels.pdf#page=26" target="_blank" rel="noopener">Guide national des actes usuels, p. 25</a>)</span></li>
      <li><b>Ce sont des recommandations</b> : la qualification d'un acte dépend de la situation de chaque enfant. C'est le PPE qui fait foi ; en cas de doute, demande au référent ASE. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=143" target="_blank" rel="noopener">Étude ONPE 2026, p. 141</a> · <a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2024/01/guide_acte_usuels.pdf#page=6" target="_blank" rel="noopener">Guide national des actes usuels, p. 5</a>)</span></li>
    </ul>
    <h4>Les parents à l'école</h4><ul>
      <li><b>Comme tous les parents</b>, ils ont droit aux rencontres et aux informations ; une réponse négative à une demande doit être motivée. Le placement demande une attention de plus à leur participation. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=141" target="_blank" rel="noopener">Étude ONPE 2026, p. 139</a>)</span></li>
      <li><b>Un parent se présente à une fête ou une activité</b> où l'enfant est présent : préviens le service de l'ASE. C'est lui qui organise les rencontres parent-enfant fixées par le juge. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=142" target="_blank" rel="noopener">Étude ONPE 2026, p. 140</a>)</span></li>
      <li><b>Pour une réunion ou une fête</b>, demande d'abord à l'éducateur ou au référent si la famille peut être sollicitée : ce n'est pas toujours opportun. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=148" target="_blank" rel="noopener">Étude ONPE 2026, p. 146</a>)</span></li>
      <li><b>À la sortie</b>, l'enfant de maternelle est remis aux personnes désignées par écrit au directeur : vérifie la liste avec le lieu d'accueil. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/fiches-de-acteurs-strategie-fonctionnement-ecole-accueil-surveillance-eleves-131022.pdf" target="_blank" rel="noopener">Éduscol, accueil des élèves</a>)</span></li>
    </ul>
    <h4>Le secret partagé</h4><ul>
      <li><b>Tu es tenu au secret professionnel</b>, comme tout agent public : santé, comportement, situation familiale de l'enfant et de sa famille. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=164" target="_blank" rel="noopener">Étude ONPE 2026, p. 162</a>)</span></li>
      <li><b>Avec les professionnels de la protection de l'enfance</b>, tu peux partager des informations, strictement limitées à ce qui est nécessaire pour protéger l'enfant. Hors de ce cercle (autres parents, élèves, collègues non concernés), c'est interdit. <span class="src">(<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf#page=164" target="_blank" rel="noopener">Étude ONPE 2026, p. 162 et 163</a>)</span></li>
    </ul>
    <p>Pour joindre le service : passe par le référent ASE de l'enfant (le lieu d'accueil te donne ses coordonnées) ou par l'espace départemental des solidarités. Les mesures du juge des enfants : fiches <button class="sigle-btn" data-act="voir-pro" data-id="aemo">AEMO</button> et <button class="sigle-btn" data-act="voir-pro" data-id="mjie">MJIE</button> du Répertoire. Pour aller plus loin : l'<a href="https://onpe.france-enfance-protegee.fr/wp-content/uploads/2026/06/etude-pour_la_reussite_scolaire_des_enfants_confies.pdf" target="_blank" rel="noopener">étude « Pour la réussite scolaire des enfants confiés »</a> (Observatoire national de la protection de l'enfance, juin 2026).</p>` },
  { id: "alerte", titre: "Signes d'alerte selon l'âge", couleur: "#D97706", html: `
    <p>Un signe isolé ne suffit pas. Ce qui alerte, c'est un écart <b>net</b> avec les enfants du même âge, qui <b>dure</b> malgré les aides, ou une <b>perte</b> de ce qui était acquis (toujours urgent).</p>
    <h4>Petite et moyenne section</h4><ul>
      <li>Parle très peu, ou n'est pas compris par les adultes de l'école.</li>
      <li>Ne réagit pas à son prénom, joue peu avec les autres, supporte mal les changements.</li>
      <li>Grande maladresse, tombe souvent, gestes très raides.</li>
      <li>Ne tient pas en place, même lors d'une activité qui lui plaît.</li></ul>
    <h4>Grande section</h4><ul>
      <li>Phrases encore très simples ou mal construites, sons déformés.</li>
      <li>N'arrive pas à repérer les syllabes ou les rimes.</li>
      <li>Ne peut pas écrire son prénom, tenue du crayon très inhabituelle.</li>
      <li>Ne dénombre pas une petite collection.</li></ul>
    <h4>CP et CE1</h4><ul>
      <li>Le déchiffrage ne se met pas en place après plusieurs mois de CP.</li>
      <li>Confusions de sons qui persistent, lecture très lente au CE1.</li>
      <li>Écriture très lente, illisible ou douloureuse.</li>
      <li>Les nombres et le calcul restent très difficiles malgré la manipulation.</li></ul>
    <h4>CE2 au CM2</h4><ul>
      <li>Lecture encore laborieuse, compréhension écrite très inférieure à l'oral.</li>
      <li>Orthographe très éloignée de la classe, copie très coûteuse.</li>
      <li>Oublis et désorganisation qui empêchent de travailler.</li>
      <li>Anxiété, repli ou colères qui augmentent.</li></ul>` },
  { id: "cout", titre: "Qui paie quoi ?", couleur: "#23914A", html: `
    <table class="tab"><thead><tr><th>Pour la famille</th><th>Exemples</th></tr></thead><tbody>
      <tr><td><span class="badge ok">Gratuit</span></td><td>Aides de l'école (RASED, psychologue scolaire, médecin scolaire), PMI, CMP, CMPP, CAMSP, PCO, MDPH. Soutien aux parents : LAEP, espace départemental des solidarités, AED.</td></tr>
      <tr><td><span class="badge info">Remboursé</span></td><td>Médecin, ophtalmologiste, ORL, pédopsychiatre. Orthophoniste et orthoptiste avec ordonnance (60 % + mutuelle). Psychologue avec Mon soutien psy (12 séances par an).</td></tr>
      <tr><td><span class="badge bad">Non remboursé hors dispositif</span></td><td>Psychomotricien, ergothérapeute, neuropsychologue en cabinet. Pris en charge via la PCO, le CMP, le CAMSP ou le CMPP, parfois par la mutuelle ou l'AEEH (MDPH).</td></tr>
    </tbody></table>
    <p>Quand une famille ne peut pas payer, orienter vers les <b>voies gratuites</b> plutôt que de renoncer au soin.</p>` },
  { id: "delais", titre: "Les délais : agir tôt et en parallèle", couleur: "#7C3AED", html: `
    <ul>
      <li>Les délais se comptent souvent en <b>mois</b> (orthophonie, CMP, ophtalmologie, MDPH).</li>
      <li>Conseiller de lancer <b>plusieurs démarches en même temps</b> : s'inscrire sur plusieurs listes ne fait rien perdre.</li>
      <li>Orthophonie : liste commune Allo-Ortho, et rappeler les cabinets chaque mois.</li>
      <li>Pendant l'attente, l'école continue d'adapter : les aides en classe n'attendent pas le bilan.</li>
    </ul>` },
  { id: "aides-educ", titre: "Aider les parents : avec leur accord ou par le juge", couleur: "#0E7490", html: `
    <p>Quand des parents se sentent démunis face au comportement de leur enfant, il existe des aides. Elles sont de deux sortes, à ne pas confondre.</p>
    <div class="deuxcol">
      <div><h4>Aides administratives : les parents décident</h4><ul>
        <li><b>Lieu d'accueil enfants-parents (LAEP)</b> : accès libre, gratuit, enfants de 0 à 6 ans.</li>
        <li><b>PMI</b> : médecin et puéricultrice conseillent sur le quotidien (sommeil, colères, limites), enfants de 0 à 6 ans.</li>
        <li><b>Espace départemental des solidarités</b> : un travailleur social écoute et oriente. C'est la porte d'entrée.</li>
        <li><b>TISF</b> : un professionnel vient à la maison aider dans le quotidien.</li>
        <li><b>AED (aide éducative à domicile)</b> : un éducateur de l'aide sociale à l'enfance, avec l'<b>accord écrit</b> des parents. Ils peuvent refuser ou arrêter.</li>
      </ul><p>L'école peut <b>les conseiller</b> à la famille, à l'oral ou dans un compte rendu (« s'ils le souhaitent »).</p></div>
      <div><h4>Mesures judiciaires : le juge décide</h4><ul>
        <li><b>MJIE</b> : le juge fait évaluer la situation de l'enfant et de sa famille.</li>
        <li><b>AEMO (assistance éducative en milieu ouvert)</b> : l'enfant reste chez lui, un éducateur suit la famille et rend compte au juge. La mesure s'impose aux parents.</li>
        <li>Elles concernent un enfant <b>en danger ou en risque de l'être</b>, quand l'aide acceptée ne suffit pas ou est refusée.</li>
      </ul><p>L'école ne les <b>propose jamais</b> à une famille : elle transmet une information préoccupante (voir la section suivante).</p></div>
    </div>
    <p>Une famille fatiguée ou démunie n'est pas une famille en danger. Commencer par les aides administratives, en les présentant comme des services pour toutes les familles.</p>
    <p>Une mère victime de violences dans le couple : voir la section suivante et <button class="sigle-btn" data-act="p-page" data-v="vif">Protéger › Violences conjugales</button>.</p>` },
  { id: "precarite", titre: "Une famille en difficulté matérielle", couleur: "#4D7C0F", html: `
    <p>La précarité, c'est l'absence d'une ou plusieurs des sécurités qui permettent aux familles d'assumer leurs responsabilités et de jouir de leurs droits ; quand elle dure et touche plusieurs domaines, elle mène à la grande pauvreté. <span class="src">(<a href="https://eduscol.education.fr/document/42286/download#page=2" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 2</a>)</span> En France, 1,2 million d'enfants et d'adolescents vivent dans une famille dont les revenus sont inférieurs à 500 € par mois. <span class="src">(<a href="https://eduscol.education.fr/document/42286/download#page=3" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 3</a>)</span></p>
    <h4>Repérer sans juger</h4><ul>
      <li><b>Ce qui peut se voir</b> : logement exigu ou insalubre, santé (lunettes ou soins dentaires qui manquent, fatigue), hygiène corporelle et vestimentaire, alimentation (repas manqués, pas de petit déjeuner). <span class="src">(<a href="https://eduscol.education.fr/document/42286/download#page=4" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 4</a>)</span></li>
      <li><b>Dépasser les idées reçues</b> : la pauvreté n'est pas un désintérêt pour la scolarité. Reconnaître les compétences éducatives des familles ; éviter la défiance comme la pitié. <span class="src">(<a href="https://eduscol.education.fr/document/42286/download#page=3" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 3</a> · <a href="https://eduscol.education.fr/document/42286/download#page=4" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 4</a>)</span></li>
    </ul>
    <h4>Ce que l'école peut faire</h4><ul>
      <li><b>Les sorties et le matériel</b> : veiller au coût des fournitures, et à ce qu'aucun élève ne soit exclu d'une sortie pour une raison financière. <span class="src">(<a href="https://eduscol.education.fr/document/42286/download#page=5" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 5</a>)</span></li>
      <li><b>Le travail à la maison</b> : s'assurer qu'il est réalisable par tous, lever les implicites, clarifier les attentes. <span class="src">(<a href="https://eduscol.education.fr/document/42286/download#page=6" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 6</a>)</span></li>
      <li><b>La communication</b> : aller vers tous les parents, soigner l'accueil, tenir compte de la langue et de l'accès au numérique, expliquer les documents remis, y compris l'évaluation. <span class="src">(<a href="https://eduscol.education.fr/document/42286/download#page=5" target="_blank" rel="noopener">Vade-mecum grande pauvreté, p. 5</a>)</span></li>
      <li><b>La cantine</b> : c'est un droit pour tous les enfants scolarisés, quand le service existe. La situation sociale ne doit pas faire obstacle à l'inscription. La commune fixe les tarifs, peut appliquer le quotient familial et proposer des aides : la famille se renseigne à la mairie. <span class="src">(<a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F24570" target="_blank" rel="noopener">Service-public, cantine</a>)</span></li>
      <li><b>Les petits déjeuners à l'école</b> : un dispositif de l'Éducation nationale pour les territoires les plus fragiles. Demande à l'IEN si l'école peut en bénéficier. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/guide-le-dispositif-des-petits-dejeuners-maternelle-et-elementaire-volet-1-73830.pdf#page=3" target="_blank" rel="noopener">Guide Éduscol petits déjeuners, p. 3</a>)</span></li>
    </ul>
    <h4>Orienter la famille, avec son accord</h4><ul>
      <li><b>L'espace départemental des solidarités</b> : un travailleur social écoute et oriente, c'est la porte d'entrée (fiche <button class="sigle-btn" data-act="voir-pro" data-id="eds">EDS</button>).</li>
      <li><b>Le CCAS de la commune</b> (centre communal d'action sociale) soutient les familles en précarité et accompagne les demandes d'aides (fiche <button class="sigle-btn" data-act="voir-pro" data-id="ccas">CCAS</button>). <span class="src">(<a href="https://www.service-public.gouv.fr/particuliers/actualites/A18757" target="_blank" rel="noopener">Service-public, CCAS</a>)</span></li>
      <li><b>La Caf</b> : l'allocation de rentrée scolaire, sous conditions de ressources, pour chaque enfant scolarisé de 6 à 18 ans ; un point d'accueil à Blain (fiche <button class="sigle-btn" data-act="voir-pro" data-id="caf">Caf</button>). <span class="src">(<a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F1878" target="_blank" rel="noopener">Service-public, allocation de rentrée</a> · <a href="https://www.caf.fr/allocataires/caf-de-loire-atlantique/nous-contacter/points-d-accueil-de-votre-caf/blain" target="_blank" rel="noopener">Caf, point d'accueil de Blain</a>)</span></li>
      <li><b>Sans logement</b> : le 115 oriente vers un hébergement d'urgence, gratuit, jour et nuit. <span class="src">(<a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F2003" target="_blank" rel="noopener">Service-public, hébergement</a>)</span></li>
      <li><b>Si l'enfant manque de façon répétée de soins, de repas, d'hygiène</b>, ce n'est plus seulement une question d'argent : voir <button class="sigle-btn" data-act="p-page" data-v="arbre">Protéger › Que faire ?</button>. Une famille démunie n'est pas une famille en danger : commence par les aides.</li>
    </ul>` },
  { id: "vif", titre: "Violences conjugales : comprendre", couleur: "#9D174D", html: `
    <p>Un enfant qui grandit au milieu des violences entre ses parents en est victime, même s'il n'est jamais frappé. Ce qui suit aide à comprendre et à repérer ; la conduite à tenir est dans Protéger.</p>
    <h4>L'enfant est co-victime</h4><ul>
      <li><b>Témoin direct ou indirect</b> des violences au sein du couple de ses parents, actuel ou séparé : il est co-victime. <span class="src">(<a href="https://eduscol.education.gouv.fr/sites/default/files/document/2021-11-25-livret-daccompagnement-accompagnement-prise-charge-situation-protection-enfancepdf-73728.pdf" target="_blank" rel="noopener">Livret national, p. 8</a>)</span></li>
      <li><b>C'est une maltraitance</b> : toute situation de violence au sein du couple en est une pour les enfants qui y sont exposés. <span class="src">(<a href="https://www.has-sante.fr/jcms/p_3104867/fr/reperage-des-femmes-victimes-de-violences-au-sein-du-couple" target="_blank" rel="noopener">HAS</a>)</span></li>
      <li><b>Ce n'est pas une dispute</b> : dans un conflit, deux points de vue s'opposent à égalité ; dans les violences, l'un domine et contrôle l'autre, et installe un climat de peur. <span class="src">(<a href="https://arretonslesviolences.gouv.fr/besoin-d-aide/violences-au-sein-du-couple" target="_blank" rel="noopener">Arrêtons les violences</a>)</span></li>
      <li><b>En 2025</b>, sur 62 176 appels au 3919 pour des violences dans le couple, 72 % des appelantes avaient au moins un enfant. Les enfants avaient été témoins dans 96 % des cas, victimes directes dans 51 %. 106 enfants sont devenus orphelins après un féminicide ou un homicide dans le couple, 9 ont été tués. <span class="src">(<a href="https://arretonslesviolences.gouv.fr/sites/default/files/2026-11/Lettre%20novembre%202026%20ONVFF_V20261130.pdf" target="_blank" rel="noopener">Observatoire national, Lettre n° 28, p. 9 et 23</a>)</span></li>
      <li><b>L'agresseur se sert souvent des enfants</b> : il dévalorise la mère devant eux, menace de les lui enlever, l'empêche d'accéder au dossier scolaire, lui reproche leurs « mauvais résultats ». <span class="src">(<a href="https://arretonslesviolences.gouv.fr/sites/default/files/2022-06/MIPROF_guide_p%C3%A9dagogique_Outre_Mer_MAI%202022%20VD.pdf" target="_blank" rel="noopener">Livret MIPROF, p. 26 et 32</a> · <a href="https://arretonslesviolences.gouv.fr/besoin-d-aide/violences-au-sein-du-couple" target="_blank" rel="noopener">Arrêtons les violences</a>)</span></li>
    </ul>
    <h4>Ce qui peut se voir à l'école</h4><ul>
      <li><b>Des effets sur son développement</b> : stress post-traumatique, troubles du comportement, du sommeil, de l'alimentation, difficultés scolaires. <span class="src">(<a href="https://arretonslesviolences.gouv.fr/sites/default/files/2022-06/MIPROF_guide_p%C3%A9dagogique_Outre_Mer_MAI%202022%20VD.pdf" target="_blank" rel="noopener">Livret MIPROF, p. 31</a>)</span></li>
      <li><b>La peur et la culpabilité</b> : l'enfant a peur que sa mère soit blessée ou tuée ; il peut se sentir responsable quand l'agresseur se sert de lui comme prétexte. <span class="src">(<a href="https://arretonslesviolences.gouv.fr/sites/default/files/2022-06/MIPROF_guide_p%C3%A9dagogique_Outre_Mer_MAI%202022%20VD.pdf" target="_blank" rel="noopener">Livret MIPROF, p. 31</a>)</span></li>
      <li><b>Avec les autres</b> : certains reproduisent la violence vécue (faible tolérance à la frustration, conflits réglés par la force), d'autres prennent le rôle de la victime. <span class="src">(<a href="https://arretonslesviolences.gouv.fr/sites/default/files/2022-06/MIPROF_guide_p%C3%A9dagogique_Outre_Mer_MAI%202022%20VD.pdf" target="_blank" rel="noopener">Livret MIPROF, p. 31</a>)</span></li>
      <li><b>Un exemple</b> du film de formation : une fillette de 9 ans a des problèmes à l'école depuis quelques jours, régresse, refait pipi au lit. Sa mère finit par dire qu'il l'a traînée par les cheveux devant elle. <span class="src">(<a href="https://arretonslesviolences.gouv.fr/sites/default/files/2022-06/MIPROF_guide_p%C3%A9dagogique_Outre_Mer_MAI%202022%20VD.pdf" target="_blank" rel="noopener">Livret MIPROF, p. 32</a>)</span></li>
    </ul>
    <p>Pour aller plus loin : le kit de formation « Tom et Léna » (court-métrage et livret) sur l'impact des violences au sein du couple sur les enfants, sur <a href="https://arretonslesviolences.gouv.fr/je-suis-professionnel/outils-violences-au-sein-du-couple" target="_blank" rel="noopener">arretonslesviolences.gouv.fr</a>.</p>
    <div class="rangee"><button class="btn plein" data-act="p-page" data-v="vif">Que faire : Protéger › Violences conjugales</button></div>` },
  { id: "documents", titre: "Les plans d'aide : PPRE, PAP, PAI, PPS, PAOA", couleur: "#0E7490", html: `
    <p>Partir du besoin de l'élève. Seuls le PPS et la PAOA passent par la MDPH. <b>Clique sur un sigle</b> pour la fiche détaillée : étapes, documents à remplir, sources officielles.</p>
    <div class="tab-defile"><table class="tab"><thead><tr><th></th><th>Pour quel élève</th><th>Qui décide</th><th>Qui l'écrit</th><th>MDPH</th><th>Durée et suivi</th></tr></thead><tbody>
      <tr><th scope="row"><button class="sigle-btn" data-act="voir-pro" data-id="ppre">PPRE</button></th><td>Risque de ne pas maîtriser les attendus de fin de cycle.</td><td>Le directeur, en y associant les parents</td><td>L'équipe enseignante</td><td>Non</td><td>Courte, ajustable</td></tr>
      <tr><th scope="row"><button class="sigle-btn" data-act="voir-pro" data-id="pap">PAP</button></th><td>Difficultés dues à un trouble des apprentissages («&nbsp;dys&nbsp;»…).</td><td>Proposé par le conseil des maîtres ou demandé par la famille ; avis du médecin scolaire</td><td>L'équipe pédagogique</td><td>Non</td><td>Suit l'élève, revu chaque année</td></tr>
      <tr><th scope="row"><button class="sigle-btn" data-act="voir-pro" data-id="pai">PAI</button></th><td>Maladie chronique, allergie, intolérance alimentaire.</td><td>Demandé par la famille, ou proposé avec son accord</td><td>Le directeur avec le médecin scolaire ou de PMI</td><td>Non</td><td>Revu quand la santé évolue</td></tr>
      <tr><th scope="row"><button class="sigle-btn" data-act="voir-pro" data-id="pps">PPS</button></th><td>Élève en situation de handicap.</td><td>La CDAPH, à la demande de la famille</td><td>L'équipe pluridisciplinaire de la MDPH</td><td>Oui</td><td>ESS au moins une fois par an</td></tr>
      <tr><th scope="row"><button class="sigle-btn" data-act="voir-pro" data-id="paoa">PAOA</button></th><td>PPS, avec des objectifs très éloignés de ceux des élèves du même âge.</td><td>Besoin inscrit au PPS</td><td>Les enseignants, en conseil de cycle</td><td>Oui (PPS)</td><td>Un an au moins ; l'ESS vérifie</td></tr>
    </tbody></table></div>
    <ul>
      <li>Le <b>PAP</b> remplace un éventuel PPRE.</li>
      <li>Avec ou sans plan, les aménagements se notent dans le <b><button class="sigle-btn" data-act="voir-pro" data-id="lpi">LPI</button></b>. Pour la MDPH, l'école remplit le <b><button class="sigle-btn" data-act="voir-pro" data-id="gevasco">GEVA-Sco</button></b>.</li>
    </ul>
    <p class="muted">Source : <a href="https://pedagogie.ac-nantes.fr/poles-et-actions-educatives/ecole-inclusive/informations-institutionnelles-1" target="_blank" rel="noopener">Académie de Nantes, « Quel plan pour qui ? »</a> (vérifié le 15 décembre 2026).</p>` },
  { id: "notification", titre: "Lire une notification de la MDPH", couleur: "#BE185D", html: `
    <p>Quand la famille dépose un dossier, l'équipe pluridisciplinaire de la MDPH évalue les besoins et la CDAPH décide. Chaque décision fait l'objet d'une <b>notification</b> envoyée à la famille. Celles qui concernent l'école sont inscrites dans le <b>PPS</b>.</p>
    <h4>Les trois familles de décisions</h4>
    <dl class="gloss">
      <dt>Aides à la scolarisation</dt><dd>AESH (individuelle, mutualisée, collective en ULIS) ; matériel pédagogique adapté.</dd>
      <dt>CDAPH</dt><dd>Commission des droits et de l'autonomie des personnes handicapées (elle décide, au sein de la MDPH).</dd>
      <dt>CDOEASD</dt><dd>Commission départementale d'orientation vers les enseignements adaptés du second degré (SEGPA).</dd>
      <dt>DAR</dt><dd>Dispositif d'autorégulation (troubles du neurodéveloppement, en classe ordinaire).</dd>
      <dt>DITEP</dt><dd>Dispositif ITEP : l'ITEP et le SESSAD fonctionnent ensemble, avec un accompagnement modulable.</dd>
      <dt>IEM</dt><dd>Institut d'éducation motrice (déficience motrice).</dd>
      <dt>IES</dt><dd>Institut d'éducation sensorielle (déficience visuelle ou auditive).</dd>
      <dt>IME</dt><dd>Institut médico-éducatif (déficience intellectuelle, 3 à 20 ans). Sections : IMP (jeunes enfants) et IMPro (14 à 20 ans).</dd>
      <dt>ITEP</dt><dd>Institut thérapeutique, éducatif et pédagogique (troubles du comportement, capacités intellectuelles préservées).</dd>
      <dt>MPA</dt><dd>Matériel pédagogique adapté (notifié par la MDPH).</dd>
      <dt>Orientations</dt><dd>Maintien en maternelle ; ULIS ; SEGPA (pour un élève qui a un PPS) ; unité d'enseignement d'un établissement médico-social (IME, ITEP…) ; SESSAD.</dd>
      <dt>PAS</dt><dd>Pôle d'appui à la scolarité (remplace progressivement les PIAL).</dd>
      <dt>PIAL</dt><dd>Pôle inclusif d'accompagnement localisé (organise l'emploi du temps des AESH).</dd>
      <dt>Prestations</dt><dd>AEEH (aide financière aux parents) et ses compléments, carte de stationnement, carte d'invalidité.</dd>
      <dt>SEGPA</dt><dd>Section d'enseignement général et professionnel adapté (collège).</dd>
      <dt>UEE</dt><dd>Unité d'enseignement externalisée (classe d'un établissement médico-social installée dans une école).</dd>
      <dt>UEEA</dt><dd>Unité d'enseignement élémentaire autisme (6 à 11 ans).</dd>
      <dt>UEMA</dt><dd>Unité d'enseignement maternelle autisme (3 à 6 ans).</dd>
      <dt>ULIS</dt><dd>Unité localisée pour l'inclusion scolaire (dispositif, pas une classe séparée).</dd>
      <dt>ViaTrajectoire</dt><dd>Site qui aide à chercher un établissement médico-social et à s'y inscrire.</dd>
    </dl>
    <h4>De la notification à la place</h4>
    <ol class="etapes">
      <li><b>Le dossier.</b> La famille dépose le formulaire MDPH et un certificat médical de moins d'un an. L'école remplit le GEVA-Sco (première demande) : elle décrit des faits sur la scolarité, elle ne choisit pas l'orientation.</li>
      <li><b>La décision.</b> La MDPH dispose de 4 mois d'après la réglementation. La durée réelle varie selon les départements.</li>
      <li><b>La notification.</b> Une orientation en ULIS ou en SEGPA se fait avec l'accord des parents.</li>
      <li><b>La place.</b> Une notification n'est pas une place. ULIS : affectation par le directeur académique, selon le secteur et les places. IME, ITEP : admission par l'établissement, après contact de la famille. SESSAD : liste d'attente du service. En attendant, l'élève reste à l'école avec les aides déjà notifiées.</li>
      <li><b>Le suivi.</b> L'équipe de suivi de la scolarisation (ESS) se réunit au moins une fois par an. Préparer le renouvellement avant la fin d'une notification.</li>
    </ol>` },
  { id: "choisir", titre: "Quelle orientation pour quel élève ?", couleur: "#4D7C0F", html: `
    <p>On part des aides les plus proches de la classe (aménagements, PPRE, RASED, PAP), et on ne va vers une aide plus spécialisée que si elles ne suffisent pas. Le choix revient à la famille et à la MDPH. L'enseignant décrit ce qu'il observe.</p>
    <div class="tab-defile"><table class="tab"><thead><tr><th></th><th>Pour quel élève</th><th>Âge</th><th>Qui décide</th><th>Où</th></tr></thead><tbody>
      <tr><th scope="row">AESH</th><td>Besoin d'une aide humaine pour l'autonomie en classe.</td><td>Toute la scolarité</td><td>MDPH</td><td>Classe ordinaire</td></tr>
      <tr><th scope="row">ULIS</th><td>Handicap, besoin d'enseignement adapté en petit groupe, tout en restant dans sa classe.</td><td>École, collège, lycée</td><td>MDPH, puis affectation par le DASEN</td><td>Classe de référence et ULIS</td></tr>
      <tr><th scope="row">UEMA, UEEA</th><td>Trouble du spectre de l'autisme, besoins importants.</td><td>3 à 6 ans (UEMA), 6 à 11 ans (UEEA)</td><td>MDPH, puis l'établissement gestionnaire</td><td>Classe spécialisée dans une école</td></tr>
      <tr><th scope="row">SESSAD</th><td>Besoin d'une équipe de rééducation et de soutien qui vient à l'enfant.</td><td>Jusqu'à 20 ans</td><td>MDPH, puis liste d'attente du service</td><td>École, maison</td></tr>
      <tr><th scope="row">SEGPA</th><td>Grande difficulté scolaire durable.</td><td>Fin de CM2 (ou de 6e)</td><td>Commission départementale et IA-DASEN (MDPH si PPS)</td><td>Collège</td></tr>
      <tr><th scope="row">IME</th><td>Déficience intellectuelle.</td><td>3 à 20 ans</td><td>MDPH, puis l'établissement</td><td>Établissement avec unité d'enseignement</td></tr>
      <tr><th scope="row">ITEP, DITEP</th><td>Troubles du comportement qui bloquent apprentissages et vie en groupe, capacités intellectuelles préservées.</td><td>6 ans environ à 20 ans</td><td>MDPH, puis l'établissement</td><td>Établissement ou dispositif</td></tr>
    </tbody></table></div>` },
  { id: "danger", titre: "Si l'enfant est peut-être en danger", couleur: "#B42318", html: `
    <ul>
      <li>Ce n'est plus une question d'orientation vers un soin : en parler <b>tout de suite</b> au directeur.</li>
      <li>L'école transmet une <b>information préoccupante</b> à la cellule départementale (CRIP), ou un signalement au procureur si le danger est grave.</li>
      <li>On ne mène pas d'enquête, on n'interroge pas l'enfant : on note ses paroles exactes et ce que l'on a vu.</li>
      <li>Danger immédiat : <b>17</b>. Conseil et écoute : <b>119</b> (Allô Enfance en danger), jour et nuit.</li>
    </ul>` },
  { id: "glossaire", titre: "Les sigles", couleur: "#64748B", html: `
    <dl class="gloss">
      <dt>AESH</dt><dd>Accompagnant d'élève en situation de handicap.</dd>
      <dt>AEEH</dt><dd>Allocation d'éducation de l'enfant handicapé (aide financière, MDPH).</dd>
      <dt>APC</dt><dd>Activités pédagogiques complémentaires.</dd>
      <dt>CAMSP</dt><dd>Centre d'action médico-sociale précoce (0 à 6 ans).</dd>
      <dt>CMP</dt><dd>Centre médico-psychologique (public, gratuit).</dd>
      <dt>CMPP</dt><dd>Centre médico-psycho-pédagogique (gratuit).</dd>
      <dt>CRIP</dt><dd>Cellule de recueil des informations préoccupantes (Département).</dd>
      <dt>ESS</dt><dd>Équipe de suivi de la scolarisation (élèves avec un PPS).</dd>
      <dt>GEVA-Sco</dt><dd>Document rempli par l'école pour la MDPH.</dd>
      <dt>LPI</dt><dd>Livret de parcours inclusif (application qui garde la trace des aménagements).</dd>
      <dt>MDPH</dt><dd>Maison départementale des personnes handicapées.</dd>
      <dt>PAI</dt><dd>Projet d'accueil individualisé (santé).</dd>
      <dt>PAOA</dt><dd>Programmation adaptée des objectifs d'apprentissage (dans le cadre du PPS).</dd>
      <dt>PAP</dt><dd>Plan d'accompagnement personnalisé (troubles des apprentissages).</dd>
      <dt>PCO</dt><dd>Plateforme de coordination et d'orientation (troubles du neurodéveloppement, 0 à 12 ans).</dd>
      <dt>PMI</dt><dd>Protection maternelle et infantile (0 à 6 ans).</dd>
      <dt>PPRE</dt><dd>Programme personnalisé de réussite éducative.</dd>
      <dt>PPS</dt><dd>Projet personnalisé de scolarisation (MDPH).</dd>
      <dt>PsyEN</dt><dd>Psychologue de l'Éducation nationale.</dd>
      <dt>RASED</dt><dd>Réseau d'aides spécialisées aux élèves en difficulté.</dd>
      <dt>SESSAD</dt><dd>Service d'éducation spéciale et de soins à domicile (sur décision MDPH).</dd>
      <dt>TDAH</dt><dd>Trouble du déficit de l'attention avec ou sans hyperactivité.</dd>
      <dt>TND</dt><dd>Troubles du neurodéveloppement (TSA, TDAH, troubles dys, troubles du développement intellectuel).</dd>
      <dt>TSA</dt><dd>Trouble du spectre de l'autisme.</dd>
    </dl>` }
];

// Vérification du contenu : date et sources générales (affichées dans les fiches et dans « À propos »).
// Un rappel apparaît quand la vérification a plus d'un an.
const VERIFICATION = {
  date: "2026-11",
  sources: ["ameli.fr", "sante.fr", "monparcourshandicap.gouv.fr", "service-public.fr", "loire-atlantique.fr", "eduscol.education.gouv.fr", "education.gouv.fr (BO)", "onisep.fr"]
};

/* ============================================================
   PROTÉGER : enfant en danger ou en risque de l'être
   Tout ce qui suit vient de sources officielles (liste en bas : PROTEGER.sources),
   vérifiées le 21 novembre 2026. Ne rien ajouter sans source.
   ============================================================ */
const PROTEGER = {
  verifie: "2026-11-21",

  // Numéros d'urgence (barre toujours visible en haut de l'onglet)
  urgences: [
    { num: "17", txt: "Police ou gendarmerie", court: "Police", detail: "Danger immédiat" },
    { num: "15", txt: "SAMU", court: "SAMU", detail: "Enfant blessé ou malade" },
    { num: "18", txt: "Pompiers", court: "Pompiers", detail: "Secours" },
    { num: "119", txt: "Allô enfance en danger", court: "Enfance en danger", detail: "Écoute et conseil, jour et nuit" }
  ],

  // « Que faire ? » : les questions s'enchaînent ; la première réponse « oui » donne l'issue.
  arbre: [
    { id: "urgence", q: "L'enfant est-il en danger immédiat ?",
      aide: "Il est blessé, menacé, terrorisé à l'idée de rentrer chez lui, ou un adulte dangereux l'attend à la sortie.", issue: "urgence" },
    { id: "faits", q: "As-tu connaissance de faits graves commis sur l'enfant ?",
      aide: "Violences physiques, violences ou atteintes sexuelles : vues par un adulte de l'école ou révélées par l'enfant. Tu n'as pas à en apporter la preuve ni à vérifier.", issue: "signalement" },
    { id: "risque", q: "Des éléments font-ils craindre pour sa santé, sa sécurité ou son éducation ?",
      aide: "Négligences qui se répètent (soins, hygiène, repas), enfant livré à lui-même, absences inexpliquées, propos ou comportements très inquiétants, violences dans la famille.", issue: "ip",
      lien: ["vif", "Violences entre les parents : voir la page Violences conjugales"] }
  ],
  // Issue quand toutes les réponses sont « non » ou « je ne sais pas »
  issueSinon: "suivre",

  issues: {
    urgence: { titre: "Urgence : protéger l'enfant tout de suite", couleur: "#B42318", picto: "alerte",
      etapes: [
        "<b>Appelle le 17</b> (ou le 15 si l'enfant est blessé ou malade). Garde l'enfant à l'école, avec un adulte.",
        "<b>Préviens le directeur</b>, puis l'IEN de circonscription.",
        "<b>Écris tout de suite</b> ce que tu as vu et les paroles exactes de l'enfant, avec la date et l'heure.",
        "<b>Ensuite</b>, le directeur fait le signalement écrit au procureur (voir « Signalement »)."
      ] },
    signalement: { titre: "Signalement au procureur de la République", couleur: "#B42318", picto: "alerte",
      etapes: [
        "<b>Ne préviens pas la personne mise en cause.</b> Informer les parents n'est pas automatique : évalue avec l'IEN si c'est pertinent, en pensant à ne pas gêner l'enquête ni exposer l'enfant.",
        "<b>N'enquête pas</b> et ne cherche pas à vérifier : tu n'as pas à apporter de preuve. Note ce que tu as vu et ses paroles exactes, datées.",
        "<b>Le directeur rédige le signalement</b> au procureur de la République : parquet des mineurs du <b>tribunal judiciaire de Nantes</b> (compétent pour Blain), sur le modèle « article 40 » de la convention départementale « école protectrice ».",
        "<b>Envoie-le par courriel, en PDF, avec accusé de réception</b>, à ttr.famille.pr.tj-nantes@justice.fr. Objet du message : « SIGNALEMENT enfance en danger » suivi du NOM et du prénom du mineur.",
        "<b>Mets en copie</b> l'IEN, la CRIP 44 (crip44@loire-atlantique.fr) et le service d'action sociale en faveur des élèves de la DSDEN 44 (actionsociale-eleves-44@ac-nantes.fr).",
        "<b>Double l'envoi d'un appel à la CRIP 44</b> : 02 51 17 21 88.",
        "<b>Si l'enfant est en danger immédiat</b> : 17 d'abord."
      ] },
    ip: { titre: "Information préoccupante à la CRIP", couleur: "#D97706", picto: "fichier",
      etapes: [
        "<b>Note les faits</b>, datés, sans jugement (bouton « Rédiger l'IP » ci-dessous).",
        "<b>Parles-en au directeur</b> et fais le point en équipe éducative : l'évaluation de la situation se fait avec plusieurs professionnels. Ne reste pas seul : psychologue de l'Éducation nationale, IEN, conseiller technique de service social de la DSDEN.",
        "<b>Informe les parents avant la transmission</b>, sauf si c'est contraire à l'intérêt de l'enfant (art. L226-2-1 CASF). Présente-le comme une démarche pour que la famille puisse être aidée.",
        "<b>Le directeur remplit le formulaire en ligne du Département</b> avec le compte de l'école. Il obtient un numéro de dossier pour y revenir et ajouter un complément.",
        "<b>Mets en copie l'IEN</b> et le service d'action sociale en faveur des élèves de la DSDEN 44 (actionsociale-eleves-44@ac-nantes.fr).",
        "<b>Fiche « recueil d'éléments factuels observables en milieu scolaire »</b> (document DSDEN 44) : une photographie des faits à un instant T, pas une évaluation sociale. À adresser en PDF par courriel au service de protection de l'enfance, avec copie au service d'action sociale en faveur des élèves.",
        "<b>Continue d'observer</b> et transmets un complément si de nouveaux éléments apparaissent."
      ] },
    suivre: { titre: "Pas d'élément de danger pour l'instant : rester attentif", couleur: "#0F8F6C", picto: "groupe",
      etapes: [
        "<b>Rencontre les parents</b> : décris ce que tu observes, écoute ce qu'ils voient à la maison, propose une aide (Répertoire › Soutien aux parents).",
        "<b>Parles-en en équipe</b> : conseil des maîtres ou de cycle, psychologue de l'Éducation nationale.",
        "<b>En cas de doute, demande l'avis de la CRIP</b> : par courriel (à privilégier) ou par téléphone aux heures de bureau.",
        "<b>Note les faits datés.</b> Si la situation change, refais ce questionnaire.",
        "<b>Absences répétées</b> : à partir de quatre demi-journées sans motif légitime dans le mois, le directeur saisit le DASEN sous couvert de l'IEN (formulaire de la circulaire départementale)."
      ] }
  },

  // Tableau « Comparer »
  comparer: {
    cols: ["Rencontrer les parents", "Information préoccupante (IP)", "Signalement"],
    lignes: [
      ["Quand", "Une inquiétude, sans élément de danger.", "Un danger ou un risque de danger, sans urgence : signes de souffrance, témoignages indirects, absentéisme, comportements ou conduites à risques. Une évaluation est nécessaire.", "Connaissance directe des faits : maltraitances physiques et psychologiques manifestes, révélation d'abus sexuels dans le cadre intrafamilial direct, avec mise à l'abri immédiate. Ou des faits qui peuvent être un crime ou un délit."],
      ["À qui", "La famille.", "La CRIP du Département (formulaire en ligne, compte de l'école), copie à l'IEN et au service d'action sociale en faveur des élèves.", "Le procureur de la République (parquet des mineurs, tribunal judiciaire de Nantes), en PDF avec accusé de réception. Copie à l'IEN, à la CRIP 44 et au service d'action sociale en faveur des élèves, et appel à la CRIP 44."],
      ["Les parents", "Présents.", "Informés avant, sauf si c'est contraire à l'intérêt de l'enfant.", "Pertinence à évaluer avec l'IEN : la personne mise en cause n'est pas prévenue."],
      ["Qui décide la suite", "La famille, avec l'école.", "La CRIP : évaluation, aide proposée à la famille, orientation, ou transmission au procureur.", "Le procureur : enquête, protection immédiate, saisine du juge des enfants."],
      ["Textes", "—", "Art. L226-2-1 et R226-2-2 du code de l'action sociale et des familles.", "Art. 40 du code de procédure pénale ; art. 434-3 du code pénal."]
    ]
  },

  // Références citées point par point (lien cliquable sous chaque point). Clé courte -> titre et lien.
  refs: {
    eduscol: { c: "Fiche Éduscol", t: "Éduscol, fiche « L'action des personnels de l'Éducation nationale pour protéger les élèves »", u: "https://eduscol.education.gouv.fr/sites/default/files/document/fiche-action-des-personnels-protection-des-eleves-101862.pdf" },
    livret: { c: "Livret national", t: "Livret national « Accompagnement et prise en charge des situations de protection de l'enfance » (2021)", u: "https://eduscol.education.gouv.fr/sites/default/files/document/2021-11-25-livret-daccompagnement-accompagnement-prise-charge-situation-protection-enfancepdf-73728.pdf" },
    vsif: { c: "Vademecum Éduscol", t: "Vademecum Éduscol « Violences sexuelles intrafamiliales : comprendre, prévenir, repérer et agir »", u: "https://eduscol.education.fr/document/12583/download" },
    ciivise: { c: "CIIVISE", t: "CIIVISE, livret de formation « Mélissa et les autres » (juin 2023)", u: "https://ciivise.fr/sites/ciivise/files/2024-10/Livret-de-formation-CIIVISE-juin%202023.pdf" },
    has: { c: "HAS", t: "HAS, conseils pour les entretiens avec l'enfant (cadre national de référence, 2021)", u: "https://has-sante.fr/upload/docs/application/pdf/2021-01/cadre_nationale_de_reference_-_boite_outils_5-conseils_entretien_enfant.pdf" },
    allo119: { c: "119", t: "Allô 119, enfance en danger", u: "https://www.allo119.gouv.fr/" },
    protoVSS: { c: "Protocole VSS 2026", t: "Ministère, « Protocole d'action en cas de violences sexistes ou sexuelles au sein des écoles et établissements scolaires » (mars 2026)", u: "https://eduscol.education.gouv.fr/sites/default/files/document/protocole-d-action-en-cas-de-violences-sexistes-et-sexuelles-125861.pdf" },
    guideVSS: { c: "Guide VSS 2026", t: "Ministère, « Dispositif de lutte contre les violences sexistes et sexuelles : guide de mise en œuvre » (octobre 2026)", u: "https://eduscol.education.gouv.fr/sites/default/files/document/guide-vss-2026-130299.pdf" },
    evar: { c: "Livret EVAR", t: "Éduscol, livret d'accompagnement du programme « Éducation à la vie affective et relationnelle » (2025)", u: "https://eduscol.education.fr/document/66844/download" },
    // Violences conjugales (vérifiés le 16 décembre 2026)
    avlCouple: { c: "Arrêtons les violences", t: "Gouvernement, arretonslesviolences.gouv.fr : « Violences au sein du couple »", u: "https://arretonslesviolences.gouv.fr/besoin-d-aide/violences-au-sein-du-couple" },
    avlConfie: { c: "Arrêtons les violences, témoin", t: "Gouvernement, arretonslesviolences.gouv.fr : « Que faire quand la victime se confie ? »", u: "https://arretonslesviolences.gouv.fr/je-suis-temoin/que-faire-quand-la-victime-se-confie" },
    hasCouple: { c: "HAS", t: "HAS, recommandation « Repérage des femmes victimes de violences au sein du couple » (validée en décembre 2020)", u: "https://www.has-sante.fr/jcms/p_3104867/fr/reperage-des-femmes-victimes-de-violences-au-sein-du-couple" },
    miprof: { c: "Livret MIPROF", t: "MIPROF (mission interministérielle pour la protection des femmes), livret pédagogique « Les violences au sein du couple et les violences sexuelles faites aux femmes » (mai 2022)", u: "https://arretonslesviolences.gouv.fr/sites/default/files/2022-06/MIPROF_guide_p%C3%A9dagogique_Outre_Mer_MAI%202022%20VD.pdf" },
    onvff: { c: "Observatoire 2026", t: "Observatoire national des violences faites aux femmes, Lettre n° 28 : les violences sexistes et sexuelles en France en 2025 (novembre 2026)", u: "https://arretonslesviolences.gouv.fr/sites/default/files/2026-11/Lettre%20novembre%202026%20ONVFF_V20261130.pdf" },
    spConj: { c: "Service-public", t: "Service-public : « Violences conjugales » (vérifié le 1er décembre 2026)", u: "https://www.service-public.gouv.fr/particuliers/vosdroits/F12544" },
    autoPar: { c: "Autorité parentale", t: "Ministère, « L'exercice de l'autorité parentale en milieu scolaire » (2011)", u: "https://eduscol.education.gouv.fr/sites/default/files/document/autoriteparentale170278pdf-68094.pdf" },
    dep44: { c: "Département 44", t: "Département de Loire-Atlantique : « Des professionnels à votre écoute » (violences faites aux femmes)", u: "https://www.loire-atlantique.fr/44/violences-faites-aux-femmes/des-professionnel-les-a-votre-ecoute/c_1277447" },
    nantesVF: { c: "Nantes Métropole", t: "Nantes Métropole : « Lutter contre les violences faites aux femmes et aux filles »", u: "https://metropole.nantes.fr/violences-femmes" }
  },

  // « Recueillir la parole de l'enfant » : étapes détaillées. s = [clé de refs, page].
  // Vérifié le 13 décembre 2026 sur les documents eux-mêmes.
  parole: {
    verifie: "2026-12-13",
    intro: "Un enfant te confie qu'il subit des violences. Ton rôle : l'écouter, le croire, le protéger et transmettre. Pas d'enquête : chercher les preuves, c'est le rôle des enquêteurs.",
    etapes: [
      { titre: "Il commence à parler", couleur: "#2453C7", points: [
        { t: "<b>S'il parle devant la classe ou pendant une activité</b> : dis-lui que tu as bien entendu et compris, et propose-lui de te retrouver dans un endroit plus calme. Fixe ce moment tout de suite. Ce court délai t'aide aussi à dépasser la surprise. Montre aux autres élèves que sa parole a été entendue et sera traitée à part. Ne cherche pas à en savoir plus devant eux.", s: [["ciivise", "p. 34"], ["evar", "p. 3"]] },
        { t: "<b>Un endroit calme</b>, où personne ne vous dérange. Parle d'un ton calme et rassurant.", s: [["ciivise", "p. 35"]] },
        { t: "<b>Seul avec lui</b> de préférence : un enfant se confie plus facilement à un seul adulte.", s: [["has", "p. 3"]] },
        { t: "<b>Ne le force pas à parler.</b>", s: [["ciivise", "p. 35"]] }
      ] },
      { titre: "L'écouter", couleur: "#0F8F6C", points: [
        { t: "<b>Écoute-le et crois-le.</b> Prends sa parole en considération, ne la remets pas en doute.", s: [["eduscol", ""], ["vsif", "p. 22"]] },
        { t: "<b>Laisse-le parler librement, avec ses mots.</b> Pour ouvrir : « Raconte-moi. »", s: [["eduscol", ""]] },
        { t: "<b>Reformule plutôt que poser des questions.</b> Pas de questions fermées (oui / non), qui soufflent la réponse : pas « Est-ce que ton papa t'a tapé ? », mais « Raconte-moi ce qui s'est passé. »", s: [["livret", "p. 4"], ["eduscol", ""], ["vsif", "p. 22"]] },
        { t: "<b>Ne le fais pas répéter.</b> S'il y a une enquête, son audition sera filmée pour qu'il n'ait pas à tout redire et à le revivre.", s: [["vsif", "p. 22"]] },
        { t: "<b>Ce qui est utile, sans jamais souffler la réponse</b> : quand, où, qui, ce qui s'est passé, et si ça s'est répété. Ce n'est pas une recherche de preuve.", s: [["eduscol", ""], ["vsif", "p. 22"]] },
        { t: "<b>Évalue le danger immédiat</b> : est-il encore en contact avec la personne ? Rentre-t-il chez elle ce soir ? Si oui et que c'est grave : 17 et directeur tout de suite.", s: [["eduscol", ""], ["vsif", "p. 22-23"], ["ciivise", "p. 35"]] },
        { t: "<b>Reste neutre</b> : ne juge pas, ne laisse pas paraître tes émotions. Observe ses réactions (attitude, émotions).", s: [["livret", "p. 4"], ["vsif", "p. 22"]] }
      ] },
      { titre: "Ce que tu lui dis", couleur: "#7C3AED", dire: true },
      { titre: "S'il te demande le secret", couleur: "#B45309", points: [
        { t: "<b>Ne promets pas le secret</b>, ni rien sur la suite.", s: [["livret", "p. 4"], ["eduscol", ""], ["ciivise", "p. 36"]] },
        { t: "<b>Explique-lui</b> que ce qu'il t'a confié est grave et que, pour le protéger, tu dois en parler à des personnes dont c'est le métier.", s: [["eduscol", ""]] },
        { t: "<b>Dis-lui que la personne n'a pas le droit de lui imposer ce secret.</b> Il y a des bons et des mauvais secrets.", s: [["ciivise", "p. 36 et 42"]] }
      ] },
      { titre: "Lui dire ce qui va se passer", couleur: "#475166", points: [
        { t: "<b>Dis-lui que tu vas prévenir le directeur</b> et, pour des faits graves, que vous allez prévenir le procureur, la personne chargée de protéger les enfants. Avec des mots adaptés à son âge.", s: [["vsif", "p. 22"], ["ciivise", "p. 35"]] },
        { t: "<b>Ne promets rien sur la suite</b> (« Tout va s'arranger »).", s: [["eduscol", ""], ["ciivise", "p. 36"]] },
        { t: "<b>Passe le relais à un professionnel formé</b> (psychologue de l'Éducation nationale, infirmier, médecin, assistant de service social) : il précisera sa parole. Toi, tu l'accueilles ; évaluer sa souffrance revient à ces professionnels. Celui qui a reçu la révélation garde l'obligation de signaler.", s: [["guideVSS", "p. 7 et 9"]] },
        { t: "<b>Cherche avec lui des adultes relais</b> à qui il peut parler, et parle-lui du 119 : gratuit, pour les enfants, au téléphone ou par tchat.", s: [["ciivise", "p. 35"], ["allo119", ""]] },
        { t: "<b>Ne préviens pas la famille</b> si un parent est mis en cause dans des violences graves ou sexuelles. Sinon, l'annonce aux parents se prépare avec l'assistant de service social de la DSDEN ou la CRIP.", s: [["vsif", "p. 11"]] }
      ] },
      { titre: "Noter tout de suite", couleur: "#D97706", noter: true, points: [
        { t: "<b>Ses mots exacts entre « guillemets »</b>, même crus, sans les traduire.", s: [["livret", "p. 5"], ["vsif", "p. 23"]] },
        { t: "<b>Tes questions et ses réponses</b>, écrites comme le dialogue d'une pièce de théâtre.", s: [["ciivise", "p. 54"]] },
        { t: "<b>La date, l'heure, le lieu</b>, ce qui l'a amené à parler (spontanément ou en réponse à quoi), son attitude, sans interprétation.", s: [["eduscol", ""], ["vsif", "p. 22-23"]] },
        { t: "<b>Préviens le directeur le jour même</b>, puis suis « Que faire ? » : signalement au procureur ou information préoccupante.", s: [["vsif", "p. 21-22"]] }
      ] },
      { titre: "S'il revient sur ce qu'il a dit", couleur: "#0E7490", points: [
        { t: "<b>C'est fréquent.</b> Face aux conséquences, l'enfant a peur de perdre l'affection de ses proches. Il peut ensuite redire les faits.", s: [["vsif", "p. 14"]] },
        { t: "<b>Ne lui reproche rien.</b> La démarche n'est pas annulée : note ses nouveaux propos, datés, et transmets-les en complément d'information.", s: [["vsif", "p. 14"], ["livret", "p. 5"]] },
        { t: "<b>Pourquoi c'est si difficile pour lui</b> : il n'a pas les mots, il a honte, il se sent coupable, il a peur de ne pas être cru, il a été menacé, il craint pour sa famille ou est attaché à l'auteur.", s: [["vsif", "p. 14"], ["has", "p. 2"]] }
      ] },
      { titre: "Et toi ?", couleur: "#B42318", points: [
        { t: "<b>Ne reste pas seul</b> : directeur, IEN, psychologue de l'Éducation nationale, conseiller technique de service social de la DSDEN (il aide aussi à rédiger).", s: [["vsif", "p. 19 et 23"]] },
        { t: "<b>Tes réactions sont normales</b> : doute, banalisation, déni, sidération, ou au contraire vouloir tout porter. Parles-en à un autre professionnel une fois l'échange fini.", s: [["vsif", "p. 28"], ["has", "p. 2"]] },
        { t: "<b>Ne pas savoir ce que devient l'enfant</b> peut peser (incompréhension, colère, regret). C'est courant : tu peux le dire à la CRIP ou à ton IEN.", s: [["vsif", "p. 28"]] }
      ] }
    ],
    // Phrases reprises du livret CIIVISE (p. 35-36) et de la fiche Éduscol
    dire: [
      "Tu as bien fait de m'en parler.",
      "Tu es courageux de me dire tout cela.",
      "Ce n'est pas de ta faute. Tu n'as pas à avoir honte.",
      "Il n'a pas le droit de te faire ça.",
      "Ça s'appelle de la violence. La loi l'interdit et la punit.",
      "Il existe des personnes qui peuvent t'aider.",
      "Tu peux appeler le 119, c'est gratuit, pour les enfants."
    ],
    direS: [["ciivise", "p. 35"], ["eduscol", ""]],
    nePasDire: [
      "Ce n'est pas grave.",
      "Je vais garder ton secret. / Ça restera entre nous.",
      "Tout va s'arranger.",
      "C'est un malade.",
      "Qu'est-ce que tu as fait pour que… ? / Tu es sûr ?"
    ],
    nePasDireS: [["ciivise", "p. 36"], ["eduscol", ""]]
  },

  // Accompagnements détaillés (même forme que « parole ») : tuiles de l'onglet Protéger.
  // Vérifiés le 13 décembre 2026 sur les documents de PROTEGER.refs.
  guides: {
    parents: { titre: "Informer les parents", verifie: "2026-12-13",
      intro: "Pour une information préoccupante, la loi demande d'informer les parents avant, sauf si c'est contraire à l'intérêt de l'enfant. Pour un signalement au procureur, la règle est différente.",
      etapes: [
        { titre: "Faut-il les informer ?", couleur: "#2453C7", points: [
          { t: "<b>Information préoccupante</b> : les parents sont informés avant la transmission, « selon des modalités adaptées », sauf si c'est contraire à l'intérêt de l'enfant (art. L226-2-1 du code de l'action sociale et des familles).", s: [["vsif", "p. 11"]] },
          { t: "<b>Ne les informe pas s'il y a un risque de représailles</b> pour l'enfant.", s: [["vsif", "p. 11"]] },
          { t: "<b>Signalement au procureur</b> : les parents ne sont pas informés s'ils sont désignés comme auteurs de violences graves ou sexuelles (représailles, nouvelles violences, preuves qui disparaissent).", s: [["vsif", "p. 11"]] },
          { t: "<b>Violences sexuelles</b> : si l'auteur présumé ne vit pas au foyer et sans suspicion d'inceste, les parents sont informés tout de suite. S'il vit au foyer, surtout en cas d'inceste, ils ne sont pas informés : c'est la justice qui décidera de les prévenir.", s: [["guideVSS", "p. 10"]] }
        ] },
        { titre: "Préparer l'annonce", couleur: "#0F8F6C", points: [
          { t: "<b>Évalue le risque avec un professionnel</b> : le conseiller technique de service social de la DSDEN ou l'assistant de service social peut t'aider à décider s'il faut informer les parents.", s: [["vsif", "p. 11"]] },
          { t: "<b>Révélation de violences sexuelles dans la famille</b> : l'annonce demande des savoir-faire spécifiques. Les réactions peuvent être fortes (choc, sidération, pressions sur l'enfant). Appuie-toi sur les personnels sociaux de l'Éducation nationale ou la CRIP. Le 119, la police ou la gendarmerie peuvent aussi conseiller.", s: [["vsif", "p. 11"]] },
          { t: "<b>Ne le fais pas seul</b> : avec le directeur.", s: [["vsif", "p. 19"]] }
        ] },
        { titre: "Ce que tu peux leur dire", couleur: "#7C3AED", points: [
          { t: "<b>Ce qui va se passer</b> : une information est transmise à la CRIP du Département. Ses services ont trois mois pour évaluer la situation et peuvent proposer une aide à la famille. Ils informent la famille avant de contacter l'école, sauf intérêt contraire de l'enfant.", s: [["vsif", "p. 25"]] },
          { t: "<b>Les aides possibles</b> : CMP, CMPP, maison des adolescents, services sociaux, associations habilitées.", s: [["vsif", "p. 23"]] }
        ] },
        { titre: "Après l'annonce", couleur: "#D97706", noter: true, points: [
          { t: "<b>Note leur attitude et leur réaction</b> : elles font partie de l'information préoccupante.", s: [["livret", "p. 5"]] },
          { t: "<b>S'ils n'ont pas été informés, écris pourquoi</b> dans l'écrit transmis.", s: [["protoVSS", "p. 11"]] }
        ] }
      ] },

    // Violences conjugales : la mère et l'enfant. repli : chaque étape est une section repliable.
    vif: { titre: "Violences conjugales : protéger la mère et l'enfant", verifie: "2026-12-16",
      intro: "Un enfant qui vit les violences entre ses parents en est victime, même s'il n'est pas frappé. Cette page dit quoi faire ; les effets sur l'enfant et les signes à repérer sont dans Former. Elle parle surtout des mères : les mêmes contacts aident toute victime de violences dans le couple.", former: "vif",
      etapes: [
        { titre: "Une mère se confie", couleur: "#2453C7", points: [
          { t: "<b>Si elle se sent en danger</b> : rappelle-lui d'appeler le 17.", s: [["avlConfie", ""]] },
          { t: "<b>Crois-la, déculpabilise-la</b> : dis-lui qu'elle a eu raison d'en parler, que rien dans son attitude ne justifie les violences, que l'agresseur est le seul responsable. Si elle minimise, mets des mots : c'est de la violence, interdite par la loi.", s: [["avlConfie", ""]] },
          { t: "<b>Des phrases possibles</b> : « Vous n'y êtes pour rien. » « La loi interdit et punit les violences. » « Vous pouvez être aidée. » Pour la soutenir comme mère : « Être mère, c'est difficile, surtout dans ces situations de violence. »", s: [["avlConfie", ""], ["miprof", "p. 32"]] },
          { t: "<b>À éviter</b> : mettre en doute son récit, atténuer la responsabilité de l'agresseur, juger ses choix.", s: [["avlConfie", ""]] },
          { t: "<b>Respecte ses choix</b> pour ce qui la concerne : pas trop directif, les démarches se font avec son accord. La protection de l'enfant, elle, ne dépend pas de son accord (étape suivante).", s: [["avlConfie", ""], ["hasCouple", ""]] },
          { t: "<b>Propose d'écrire ce qu'elle t'a relaté</b>, vite, avec la date, le lieu, le contexte. Le jour où elle portera plainte, ce témoignage s'ajoutera aux preuves. Ne le lui remets que si cela ne la met pas en danger.", s: [["avlConfie", ""]] },
          { t: "<b>Donne-lui les contacts</b> (dernière étape) et, seulement si elle peut la garder en sécurité, la carte « Numéros utiles ». Elle peut aussi apprendre les numéros par cœur.", s: [["avlConfie", ""], ["avlCouple", ""]] },
          { t: "<b>Pour toi</b> : se sentir mal à l'aise, dépassé, en colère, c'est normal. Tu peux demander conseil à une association d'aide aux victimes.", s: [["avlConfie", ""]] }
        ] },
        { titre: "Protéger l'enfant : IP ou signalement", couleur: "#B42318", noter: true, points: [
          { t: "<b>Ce que tu peux dire à l'enfant</b> s'il en parle : « La violence n'est pas de ta faute, ni de la faute de ta maman. » « Il existe des personnes qui peuvent vous aider, toi et ta maman. » Puis suis la page Recueillir la parole.", s: [["miprof", "p. 32"]] },
          { t: "<b>Parles-en au directeur</b> le jour même. L'assistant de service social en faveur des élèves (DSDEN) peut guider l'équipe.", s: [["livret", "p. 5"]] },
          { t: "<b>L'enfant vit dans un foyer où la mère subit des violences</b> : c'est un danger ou un risque de danger, donc une information préoccupante à la CRIP (motif « Violences conjugales dans la famille »). Suis « Que faire ? ».", s: [["livret", "p. 8"], ["hasCouple", ""]] },
          { t: "<b>Danger immédiat</b> : 17. <b>Violences sur l'enfant lui-même</b> : le fonctionnaire qui a connaissance d'un crime ou d'un délit en avise sans délai le procureur (art. 40 du code de procédure pénale) : c'est le signalement.", s: [["livret", "p. 9"], ["avlConfie", ""]] },
          { t: "<b>L'accord de la mère n'est pas nécessaire</b> quand la victime est un mineur.", s: [["hasCouple", ""]] },
          { t: "<b>Informer les parents</b> : pour une IP, c'est la règle, sauf si c'est contraire à l'intérêt de l'enfant. Ne les informe pas s'il y a un risque de représailles : décide-le avec l'assistant de service social de la DSDEN ou la CRIP, et écris pourquoi dans l'IP.", s: [["vsif", "p. 11"], ["protoVSS", "p. 11"]] }
        ] },
        { titre: "À l'école, au quotidien", couleur: "#0F8F6C", points: [
          { t: "<b>Les deux parents gardent leurs droits</b> à l'école tant qu'aucune décision du juge ne dit autre chose. La copie d'une décision qui touche à la scolarité doit être remise au directeur : demande-la. Voir aussi <button class=\"sigle-btn\" data-act=\"g-former\" data-v=\"separes\">Former › Parents séparés</button>.", s: [["autoPar", "p. 3"]] },
          { t: "<b>L'ordonnance de protection</b> (juge aux affaires familiales, même sans plainte) peut interdire au parent violent tout contact avec la mère et, éventuellement, les enfants, et cacher l'adresse de la mère. Respecte strictement ce qu'elle prévoit.", s: [["spConj", ""]] },
          { t: "<b>Si le parent est poursuivi pour un crime sur l'autre parent</b>, l'exercice de son autorité parentale et ses droits de visite sont suspendus d'office jusqu'à la décision du juge (art. 378-2 du code civil).", s: [["avlCouple", ""]] },
          { t: "<b>Pas de médiation familiale</b> quand des violences sont alléguées : la loi l'interdit (art. 373-2-10 du code civil).", s: [["avlCouple", ""]] },
          { t: "<b>Pour l'enfant</b> : il a besoin de savoir qu'il peut grandir en sécurité et que d'autres façons de vivre ensemble, sans violence et à égalité, existent.", s: [["miprof", "p. 32"]] }
        ] },
        { titre: "Ce qui existe pour la mère, et vers qui l'orienter", couleur: "#9D174D", contacts: true, points: [
          { t: "<b>3919</b> : écoute, information, orientation vers l'aide locale. Gratuit, anonyme, jour et nuit, absent des factures. Pas un numéro d'urgence : en danger, <b>17</b> (SMS au <b>114</b>).", s: [["spConj", ""], ["avlCouple", ""]] },
          { t: "<b>Tchat de signalement</b> avec des policiers ou gendarmes formés, jour et nuit ; la conversation peut être quittée et effacée vite.", s: [["avlCouple", ""]] },
          { t: "<b>Près d'ici</b> : l'espace départemental des solidarités (travailleur social) et une intervenante sociale en gendarmerie, qui accompagne avant, pendant et après les démarches.", s: [["dep44", ""]] },
          { t: "<b>À Nantes</b> : Citad'elles accueille les femmes et leurs enfants ; Solidarité Femmes Loire-Atlantique, France Victimes 44 et le CIDFF accompagnent et informent sur les droits.", s: [["nantesVF", ""]] },
          { t: "<b>Porter plainte</b> : la police et la gendarmerie ne peuvent pas refuser une plainte ; la main courante n'est pas possible pour des violences dans le couple. Le certificat médical est souhaitable, pas obligatoire.", s: [["avlCouple", ""]] },
          { t: "<b>Se protéger</b> : ordonnance de protection (le juge statue dans les 6 jours qui suivent la fixation de l'audience), ordonnance provisoire en 24 heures en cas de danger grave et immédiat, téléphone grave danger, bracelet anti-rapprochement.", s: [["avlCouple", ""]] },
          { t: "<b>Partir</b> : subir des violences justifie de quitter le domicile commun. Préparer un scénario de protection pour elle et ses enfants : personnes à prévenir, numéros appris par cœur, conduite à tenir expliquée aux enfants, papiers et preuves mis en lieu sûr.", s: [["avlCouple", ""]] },
          { t: "<b>Aides</b> : aide universelle d'urgence (Caf ou MSA) pour quitter le foyer, aide juridictionnelle pour l'avocat, places d'hébergement d'urgence prioritaires, demande de logement social prioritaire.", s: [["avlCouple", ""]] }
        ] }
      ] },

    ecole: { titre: "Si c'est à l'école", verifie: "2026-12-13",
      intro: "Un adulte de l'école ou un autre élève est mis en cause. Les gestes pour l'enfant sont les mêmes (voir Recueillir la parole), mais le circuit change.",
      etapes: [
        { titre: "Un adulte de l'école est mis en cause", couleur: "#B42318", points: [
          { t: "<b>Préviens immédiatement le directeur.</b> Toute situation doit être signalée, même en cas de doute. Tu n'as pas à enquêter.", s: [["protoVSS", "p. 6"]] },
          { t: "<b>Si c'est le directeur</b> : adresse-toi directement à la DSDEN, comme le protocole le prévoit quand l'auteur présumé est le supérieur direct.", s: [["protoVSS", "p. 6"]] },
          { t: "<b>Signalement au procureur sans délai</b> (article 40 du code de procédure pénale), de préférence par écrit. Ne pas signaler peut entraîner des sanctions disciplinaires et pénales.", s: [["protoVSS", "p. 10"]] },
          { t: "<b>Le directeur</b> informe immédiatement l'IEN et la DSDEN par Faits établissement, doublé d'un appel ou d'un courriel en cas d'urgence.", s: [["protoVSS", "p. 12"]] },
          { t: "<b>Le directeur recueille les témoignages</b>, jamais seul, dans un lieu adapté. Pour un élève mineur, de préférence avec l'accord des parents. Comptes rendus datés et signés, transmis à la DSDEN.", s: [["protoVSS", "p. 13-14"]] },
          { t: "<b>Ne fais pas tout redire à l'enfant</b> : appuie-toi sur ce qui a été noté de ses paroles.", s: [["vsif", "p. 22"]] },
          { t: "<b>La suspension de l'agent</b> relève de la DSDEN ou du rectorat. Une IP à la CRIP s'ajoute au signalement.", s: [["protoVSS", "p. 15 et 22"]] }
        ] },
        { titre: "Un élève est mis en cause", couleur: "#B45309", points: [
          { t: "<b>Chez les jeunes enfants</b>, la curiosité pour le corps et des jeux liés à cette exploration peuvent apparaître. Il ne faut pas tout confondre : l'intention des enfants, les jeux et les violences sexuelles.", s: [["evar", "p. 9 et 18"]] },
          { t: "<b>Ne reste pas seul</b> : parles-en au directeur et aux personnels sociaux et de santé de l'Éducation nationale.", s: [["evar", "p. 3"]] },
          { t: "<b>Toute situation de danger</b> fait l'objet d'un signalement au procureur ou d'une IP à la CRIP.", s: [["evar", "p. 3"]] },
          { t: "<b>Entre frères et sœurs</b> : ces violences sont souvent prises pour des jeux. Leurs conséquences sont aussi graves que si l'auteur était un adulte.", s: [["vsif", "p. 78"]] },
          { t: "<b>Harcèlement sexiste ou sexuel</b> : prise en charge avec l'équipe ressource pHARe de la circonscription.", s: [["guideVSS", "p. 9"]] },
          { t: "<b>Le signalement</b> précise l'âge du mineur mis en cause, les mesures prises par l'école et une éventuelle procédure disciplinaire.", s: [["protoVSS", "p. 11"]] },
          { t: "<b>Un élève témoin qui vient te le dire a bien fait</b> : c'est ce que le protocole lui demande. Écoute-le de la même façon.", s: [["protoVSS", "p. 5"]] }
        ] }
      ] },

    suite: { titre: "Après : avec l'élève", verifie: "2026-12-13",
      intro: "La transmission faite, l'élève reste dans ta classe. Ton rôle continue.",
      etapes: [
        { titre: "Au quotidien", couleur: "#0F8F6C", points: [
          { t: "<b>Accueille-le normalement</b> et reste disponible. Il ne doit pas avoir le sentiment que tout repose sur ses propos.", s: [["has", "p. 2"]] },
          { t: "<b>Rappelle-lui qu'il peut venir te voir</b>, ou un autre adulte de confiance, à tout moment, et qu'il peut appeler le 119.", s: [["guideVSS", "p. 5"], ["ciivise", "p. 35"]] },
          { t: "<b>S'il dit d'autres choses</b> : note-les, datées, et transmets-les en complément d'information.", s: [["livret", "p. 5"]] },
          { t: "<b>S'il revient sur ce qu'il a dit</b> : c'est fréquent, la démarche n'est pas annulée (voir Recueillir la parole).", s: [["vsif", "p. 14"]] }
        ] },
        { titre: "L'aider à l'école", couleur: "#2453C7", points: [
          { t: "<b>Consultations individuelles</b> possibles avec les personnels sociaux et de santé de l'Éducation nationale.", s: [["evar", "p. 3"]] },
          { t: "<b>Selon ses besoins</b> : PPRE, PAP, PAI (troubles psychiques durables), suivis dans le livret de parcours inclusif.", s: [["vsif", "p. 26-27"]] }
        ] },
        { titre: "Les nouvelles de la situation", couleur: "#475166", points: [
          { t: "<b>CRIP</b> : un accusé de réception est obligatoire, mais le Département n'a pas à te dire quelles mesures il prend.", s: [["vsif", "p. 25"]] },
          { t: "<b>Parquet</b> : il n'a pas à informer l'auteur du signalement des décisions prises, même en cas de placement provisoire.", s: [["vsif", "p. 25"]] },
          { t: "<b>Ne pas savoir</b> peut créer de l'incompréhension ou de la colère : parles-en à ton IEN ou au service social de la DSDEN.", s: [["vsif", "p. 28"]] }
        ] },
        { titre: "Pour toi", couleur: "#B42318", points: [
          { t: "<b>Signalement de bonne foi</b> : il ne peut pas engager ta responsabilité (art. 226-14 du code pénal).", s: [["ciivise", "p. 48"]] },
          { t: "<b>Si tu es menacé ou mis en cause</b> à cause de ta démarche : demande la protection fonctionnelle.", s: [["protoVSS", "p. 16"]] },
          { t: "<b>Si c'est trop lourd</b> : réseau PAS (Prévention, aide, suivi), 0 805 500 005, jour et nuit, ou le numéro d'écoute de l'académie.", s: [["guideVSS", "p. 5"]] }
        ] }
      ] },

    autrement: { titre: "Élèves qui s'expriment autrement", verifie: "2026-12-13",
      intro: "Très jeunes enfants, élèves en situation de handicap ou qui parlent peu le français : ils ont plus de mal à se confier, et leurs signes sont plus faciles à manquer.",
      etapes: [
        { titre: "Savoir", couleur: "#B42318", points: [
          { t: "<b>Un risque plus élevé</b> : un enfant en situation de handicap a 2,9 fois plus de risque d'être victime de violences sexuelles ; 4,6 fois avec une déficience intellectuelle.", s: [["ciivise", "p. 18"]] },
          { t: "<b>Ne mets pas sur le compte du handicap</b> un changement brusque de comportement, une crise ou une automutilation : ce peuvent être les signes d'un traumatisme.", s: [["ciivise", "p. 36 et 40"]] },
          { t: "<b>Chez un élève autiste</b>, les violences sexuelles peuvent accentuer les difficultés sensorielles, par exemple le refus d'être touché.", s: [["ciivise", "p. 30"]] },
          { t: "<b>Ne mets pas sa parole en doute</b> parce qu'il a du mal à s'exprimer ou à comprendre.", s: [["ciivise", "p. 40"]] },
          { t: "<b>Les jeunes enfants</b> ne connaissent pas tous le mot violence, et certains gestes ne leur paraissent pas violents sur le moment.", s: [["evar", "p. 3"]] }
        ] },
        { titre: "L'aider à dire", couleur: "#0F8F6C", points: [
          { t: "<b>Observe son langage corporel</b> et ses changements de comportement.", s: [["ciivise", "p. 39"]] },
          { t: "<b>Utilise ses outils habituels</b> : images, pictogrammes, supports numériques, textes faciles à lire et à comprendre (FALC), histoires, « météo de l'humeur ».", s: [["ciivise", "p. 39"]] },
          { t: "<b>Parle de situations vécues par d'autres</b> : l'enfant a souvent peu conscience d'être lui-même victime.", s: [["ciivise", "p. 39"]] },
          { t: "<b>Respecte son rapport au toucher</b> : annonce tes gestes, cherche son accord, convenez d'un geste pour attirer son attention.", s: [["evar", "p. 19"]] }
        ] },
        { titre: "Se faire aider", couleur: "#2453C7", points: [
          { t: "<b>Demande l'appui d'un professionnel</b> (psychologue de l'Éducation nationale, médecin, infirmier) : c'est particulièrement utile avec un très jeune enfant, un élève en situation de handicap ou avec un trouble du neurodéveloppement.", s: [["has", "p. 1"]] },
          { t: "<b>La présence de l'AESH peut ne pas suffire</b> si l'élève ne peut pas répondre seul : un entretien avec un professionnel santé-psycho-social peut lui être proposé.", s: [["guideVSS", "p. 5"]] },
          { t: "<b>Un élève qui parle peu le français</b> rencontre les mêmes difficultés pour se confier : passe par un professionnel.", s: [["has", "p. 2"]] }
        ] }
      ] },

    prevenir: { titre: "Prévenir en classe", verifie: "2026-12-13",
      intro: "Depuis le décret du 14 octobre 2026, chaque élève de la grande section au CM2 bénéficie chaque année d'une séance d'éducation à la vie affective et relationnelle (EVAR), d'un questionnaire et, si besoin, d'un entretien individuel.",
      etapes: [
        { titre: "Ce qui est obligatoire", couleur: "#2453C7", points: [
          { t: "<b>Chaque année</b> : une séance d'EVAR, la proposition d'un questionnaire, un entretien individuel avec un professionnel santé-psycho-social pour les élèves qui pourraient être victimes. Au moins trois séances d'EVAR par an.", s: [["guideVSS", "p. 2"]] },
          { t: "<b>Au moins une séance annuelle</b> d'information sur l'enfance maltraitée, notamment les violences sexuelles intrafamiliales (art. L542-3 du code de l'éducation).", s: [["vsif", "p. 34"]] }
        ] },
        { titre: "Organiser la passation", couleur: "#0F8F6C", points: [
          { t: "<b>Un courrier aux parents</b> en début d'année : ils peuvent s'opposer par écrit. La date précise ne leur est pas donnée. Questionnaire sur papier, jamais sur écran.", s: [["guideVSS", "p. 6"]] },
          { t: "<b>Deux questionnaires</b> : illustré de la GS au CE1, un autre du CE2 au CM2. À partir de la rentrée de la Toussaint.", s: [["guideVSS", "p. 6"]] },
          { t: "<b>Un binôme</b> : toi et un professionnel santé-psycho-social. S'il manque, la séance est reportée. En début de journée, réponses lues dans la foulée pour mettre un élève en sécurité le jour même.", s: [["guideVSS", "p. 6"]] },
          { t: "<b>Élèves à besoins particuliers</b> : si un élève lit mal, toutes les questions sont lues à voix haute pour la classe. Versions FALC. Entretien possible si l'élève ne peut pas répondre seul.", s: [["guideVSS", "p. 5 et 7"]] }
        ] },
        { titre: "Pendant la séance", couleur: "#7C3AED", points: [
          { t: "<b>Dis aux élèves</b> que répondre n'est pas obligatoire, qu'ils peuvent écrire leur nom, demander un entretien même sans répondre, et prendre leur temps.", s: [["guideVSS", "p. 8"]] },
          { t: "<b>Fais chercher à chacun un adulte de confiance</b> dans l'école et distribue le document des ressources (professionnels, numéros d'écoute).", s: [["guideVSS", "p. 8"]] },
          { t: "<b>Travaille</b> la règle des parties intimes, la différence entre un bon secret et un secret qui fait mal, l'adulte de confiance.", s: [["guideVSS", "p. 6 et 16"]] },
          { t: "<b>Observe</b> les réactions, le non-verbal, les émotions des élèves.", s: [["guideVSS", "p. 8"]] }
        ] },
        { titre: "Si un élève parle", couleur: "#D97706", points: [
          { t: "<b>Devant la classe</b> : accueille sans jugement, sans chercher à en savoir plus. Dis-lui que tu l'écouteras seul, et montre aux autres que sa parole a été entendue.", s: [["evar", "p. 3"]] },
          { t: "<b>Ensuite</b> : suis Recueillir la parole, et passe le relais à un professionnel formé. Celui qui a reçu la révélation doit signaler au procureur.", s: [["guideVSS", "p. 7"]] },
          { t: "<b>Pour toi</b> : le sujet peut réveiller des souvenirs difficiles. Réseau PAS, 0 805 500 005, jour et nuit.", s: [["guideVSS", "p. 5"]] }
        ] }
      ] }
  },

  // Aide à rédiger : motifs (nomenclature du livret national) et mots à repérer
  motifs: ["Négligences lourdes", "Conditions d'éducation", "Comportement de l'enfant", "Défaut de scolarisation (absences)",
    "Violences physiques", "Violences psychologiques", "Violences sexuelles", "Violences conjugales dans la famille",
    "Harcèlement (y compris en ligne)", "Autre"],
  // Mots repérés hors des guillemets : ce sont des jugements ou des diagnostics, pas des faits.
  mots: [
    { re: "maltrait|violent|brutal", conseil: "Décris ce que tu as vu ou entendu, sans le qualifier." },
    { re: "alcool|ivre|drogu", conseil: "Décris le fait observé (date, ce que tu as vu ou senti), sans conclure." },
    { re: "pervers|malade mental|fou\\b|folle|menteu|manipul|négligent|démission", conseil: "Jugement sur une personne : remplace par un fait daté." },
    { re: "dépress|hyperacti|tdah|autis|dyslex|bipolaire|trouble", conseil: "Diagnostic : seul un médecin peut le poser. Décris le comportement observé." },
    { re: "je pense|je crois|il est évident|sans doute|forcément|certainement|visiblement|on voit bien", conseil: "Garde les faits. Ce qui n'est pas vérifié s'écrit au conditionnel, avec sa source." }
  ],

  // Règles de rédaction (livret national)
  regles: [
    "<b>Ce que tu as constaté</b> : style direct (« J'ai constaté que… », « J'ai vu… »).",
    "<b>Ce qu'on t'a confié</b> : style indirect, avec la source (« L'enseignante m'a dit que… »).",
    "<b>Ce qui n'est pas vérifié</b> : au conditionnel.",
    "<b>Les paroles de l'enfant</b> : entre guillemets, mot pour mot, même les mots crus.",
    "<b>Sans censure, sans jugement, sans commentaire personnel</b>, sans vérification préalable : des faits."
  ],

  // Textes de loi (vérifiés)
  droit: [
    { ref: "Art. L226-2-1 du code de l'action sociale et des familles", txt: "Les personnes qui concourent à la protection de l'enfance transmettent sans délai au Département toute information préoccupante. Sauf intérêt contraire de l'enfant, les parents en sont préalablement informés." },
    { ref: "Art. R226-2-2 du code de l'action sociale et des familles", txt: "Définit l'information préoccupante : une information transmise à la CRIP sur un mineur dont la santé, la sécurité ou la moralité sont en danger ou en risque de l'être, ou dont l'éducation ou le développement sont gravement compromis ou en risque de l'être." },
    { ref: "Art. 40 du code de procédure pénale", txt: "Le fonctionnaire qui, dans l'exercice de ses fonctions, a connaissance d'un crime ou d'un délit en avise sans délai le procureur de la République." },
    { ref: "Art. 434-3 du code pénal", txt: "Ne pas informer les autorités de privations, de mauvais traitements ou d'agressions ou atteintes sexuelles infligés à un mineur dont on a connaissance est un délit." },
    { ref: "Art. 226-14 du code pénal", txt: "Le signalement aux autorités fait dans les conditions de cet article ne peut engager la responsabilité civile, pénale ou disciplinaire de son auteur, sauf s'il est établi qu'il n'a pas agi de bonne foi." },
    { ref: "Art. L226-8 du code de l'action sociale et des familles", txt: "L'affichage du 119 est obligatoire dans tous les établissements qui reçoivent des mineurs, donc dans l'école." },
    { ref: "Art. L542-3 du code de l'éducation", txt: "Au moins une séance annuelle d'information et de sensibilisation sur la protection de l'enfance, notamment les violences intrafamiliales et sexuelles, est inscrite dans l'emploi du temps." }
  ],

  // Contacts fixes (les contacts de la circonscription se règlent dans Réglages)
  contacts: [
    { nom: "CRIP de Loire-Atlantique (Département)", tel: "02 51 17 21 88", mail: "crip44@loire-atlantique.fr",
      detail: "Lundi au vendredi, 9h-12h30 et 13h30-17h30. Pour un avis en cas de doute : le courriel est à privilégier. Le service ne reçoit pas de public. La fiche technique de la DSDEN 44 (3 février 2025) indique une ligne ouverte jusqu'à 18h : à confirmer.",
      liens: [{ t: "Formulaire en ligne (professionnels)", u: "https://demarche.loire-atlantique.fr/recueil-info-preoccupante/" }] },
    { nom: "Tribunal judiciaire de Nantes (parquet des mineurs)", tel: "02 72 65 64 59", mail: "ttr.famille.pr.tj-nantes@justice.fr",
      detail: "Compétent pour Blain. Courriel et permanence du parquet des mineurs indiqués par la fiche technique de la DSDEN 44 (annexe 2, 3 février 2025). Standard du tribunal : 02 51 17 95 00 (lundi au vendredi, 8h-17h), 19, quai François Mitterrand, 44000 Nantes.",
      liens: [{ t: "Fiche officielle", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/59edbec7-feb1-49aa-bb94-5f6c316b9093" }] },
    { nom: "119, Allô enfance en danger", tel: "119", mail: "",
      detail: "Numéro national, gratuit, jour et nuit. En dehors des heures d'ouverture de la CRIP, ses appels basculent vers le 119.",
      liens: [{ t: "allo119.gouv.fr", u: "https://www.allo119.gouv.fr/" }] },
    { nom: "Absences répétées : DSDEN de Loire-Atlantique", tel: "", mail: "eleves44-absenteistes-degre1@ac-nantes.fr",
      detail: "Formulaire de signalement de la circulaire départementale (3 octobre 2025), transmis sous couvert de l'IEN.",
      liens: [{ t: "Circulaire absentéisme 1er degré 2025-2026", u: "https://textes-officiels-academiques.ac-nantes.fr/medias/fichier/circulaire-absenteisme-1er-degre-2025-2026_1762958212159" }] }
  ],

  // Après la transmission, et pour l'adulte
  apres: [
    "<b>Après une IP</b>, la CRIP décide des suites : orientation vers une aide de droit commun, évaluation de la situation par les services de l'aide sociale à l'enfance, ou transmission au procureur en cas d'infraction ou de danger immédiat.",
    "<b>Après un signalement</b>, le procureur décide : enquête pénale, mesure de protection immédiate ou saisine du juge des enfants.",
    "<b>Ton rôle continue</b> : accueillir l'enfant normalement, rester disponible, noter les faits nouveaux et les transmettre en complément.",
    "<b>Ne reste pas seul</b> : en parler au directeur, à l'IEN, au conseiller technique de service social de la DSDEN.",
    "<b>Si tu es menacé ou mis en cause</b> à cause de ta démarche : demande la protection fonctionnelle à ton administration (code général de la fonction publique, art. L134-1 et suivants)."
  ],

  sources: [
    { t: "Département de Loire-Atlantique : alerter sur la situation préoccupante d'un enfant", u: "https://www.loire-atlantique.fr/44/enfance-familles/alerter-sur-la-situation-preoccupante-d-un-enfant/c_1282021" },
    { t: "Département de Loire-Atlantique : la CRIP", u: "https://www.loire-atlantique.fr/44/enfance-familles/cellule-de-recueil-des-informations-preoccupantes-crip/c_1209992" },
    { t: "Éduscol : enfants en danger, comment les repérer et que faire ?", u: "https://eduscol.education.gouv.fr/4974/enfants-en-danger-comment-les-reperer-et-que-faire" },
    { t: "Livret national : accompagnement et prise en charge des situations de protection de l'enfance", u: "https://eduscol.education.gouv.fr/sites/default/files/document/2021-11-25-livret-daccompagnement-accompagnement-prise-charge-situation-protection-enfancepdf-73728.pdf" },
    { t: "Vademecum : violences sexuelles intrafamiliales, comprendre, prévenir, repérer et agir", u: "https://eduscol.education.fr/document/12583/download" },
    { t: "Éduscol : l'action des personnels de l'Éducation nationale pour protéger les élèves (fiche)", u: "https://eduscol.education.gouv.fr/sites/default/files/document/fiche-action-des-personnels-protection-des-eleves-101862.pdf" },
    { t: "CIIVISE : livret de formation « Mélissa et les autres », violences sexuelles faites aux enfants, repérer et signaler (juin 2023)", u: "https://ciivise.fr/sites/ciivise/files/2024-10/Livret-de-formation-CIIVISE-juin%202023.pdf" },
    { t: "Ministère : protocole d'action en cas de violences sexistes ou sexuelles à l'école (mars 2026)", u: "https://eduscol.education.gouv.fr/sites/default/files/document/protocole-d-action-en-cas-de-violences-sexistes-et-sexuelles-125861.pdf" },
    { t: "Ministère : dispositif de lutte contre les violences sexistes et sexuelles, guide de mise en œuvre (octobre 2026)", u: "https://eduscol.education.gouv.fr/sites/default/files/document/guide-vss-2026-130299.pdf" },
    { t: "Éduscol : livret d'accompagnement du programme d'éducation à la vie affective et relationnelle (2025)", u: "https://eduscol.education.fr/document/66844/download" },
    { t: "HAS : conseils pour les entretiens avec l'enfant (cadre national de référence, 2021)", u: "https://has-sante.fr/upload/docs/application/pdf/2021-01/cadre_nationale_de_reference_-_boite_outils_5-conseils_entretien_enfant.pdf" },
    { t: "Académie de Nantes : convention pour une école protectrice en Loire-Atlantique (modèles d'IP et d'article 40)", u: "https://www.ac-nantes.fr/une-convention-pour-une-ecole-protectrice-en-loire-atlantique-128246" },
    { t: "DSDEN 44 : circulaire absentéisme 1er degré 2025-2026", u: "https://textes-officiels-academiques.ac-nantes.fr/medias/fichier/circulaire-absenteisme-1er-degre-2025-2026_1762958212159" },
    { t: "Service-public : tribunal judiciaire de Nantes", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/59edbec7-feb1-49aa-bb94-5f6c316b9093" },
    { t: "Allô 119 : affichage obligatoire dans les établissements scolaires", u: "https://allo119.gouv.fr/sites/default/files/upload/content/actualites/cp-affichage_du_119-_etablissements_scolaires-010922.pdf" }
  ]
};

// Secteurs proposés au premier lancement. commune : réglage « Ma commune » ; zone : les coordonnées locales (zone "bn") ne s'affichent pas pour « sans secteur »
const SECTEURS = [
  { id: "blain", nom: "Secteur de Blain", commune: "Blain", college: "Collège Alice Milliat" },
  { id: "heric", nom: "Secteur d'Héric", commune: "Héric", college: "Collège Marcelle Baron" },
  { id: "nozay", nom: "Secteur de Nozay", commune: "Nozay", college: "Collège Jean Mermoz" },
  { id: "aucun", nom: "Sans secteur", commune: "", college: "" }
];
// Zone Blain-Nozay : tout sauf l'appui DSDEN 44 (crise, protection) et les structures départementales
(function () {
  const dept = ["pco", "camsp", "cmpp", "uema", "itep"];
  CONTACTS_DEFAUT.forEach(function (c) { if (c.grp !== "crise" && c.grp !== "protection" && dept.indexOf(c.pro) < 0) c.zone = "bn"; });
})();
