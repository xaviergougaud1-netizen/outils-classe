/* Orienter un élève : données (contenu du répertoire, constats, aides, formation).
   Modifier ici le contenu, sans toucher au code de index.html.
   Dernière vérification des prises en charge : novembre 2026. */

// Catégories du répertoire
const CATEGORIES = [
  { id: "ecole", nom: "À l'école", couleur: "#2453C7", picto: "ecole" },
  { id: "sante", nom: "Santé", couleur: "#0F8F6C", picto: "sante" },
  { id: "structure", nom: "Structures", couleur: "#7C3AED", picto: "structure" },
  { id: "dispositif", nom: "Dispositifs", couleur: "#D97706", picto: "fichier" },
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
  { id: "ppre", cat: "dispositif", nom: "PPRE (programme personnalisé de réussite éducative)", court: "Aide pédagogique de l'école",
    sert: "Plan écrit par l'école pour un élève en difficulté : objectifs précis, aides en classe, durée courte, bilan. Sans démarche médicale.",
    quand: ["Difficulté scolaire repérée", "Risque de ne pas atteindre les attendus"],
    acces: ["Rédigé par l'enseignant, présenté à la famille"],
    ordo: "Via l'école", cout: "gratuit", coutTxt: "Gratuit.", delai: "Immédiat",
    famille: "", parler: "" },
  { id: "pap", cat: "dispositif", nom: "PAP (plan d'accompagnement personnalisé)", court: "Troubles des apprentissages",
    sert: "Liste des aménagements pédagogiques pour un élève qui a un trouble des apprentissages (dyslexie, dyspraxie, TDAH…). Il suit l'élève d'une année sur l'autre. Sans passer par la MDPH.",
    quand: ["Trouble des apprentissages confirmé par des bilans"],
    acces: ["Demandé par l'école ou la famille", "Le médecin scolaire donne son avis à partir des bilans", "Le directeur le met en place avec l'équipe"],
    ordo: "Avis du médecin scolaire", cout: "gratuit", coutTxt: "Gratuit.", delai: "Quelques semaines",
    famille: "", parler: "" },
  { id: "pps", cat: "dispositif", nom: "PPS (projet personnalisé de scolarisation)", court: "Décision de la MDPH",
    sert: "Projet décidé par la MDPH pour un élève en situation de handicap : AESH, matériel, aménagements, orientation. Suivi chaque année en équipe de suivi de la scolarisation (ESS).",
    quand: ["Après une décision de la MDPH"],
    acces: ["Demande de la famille à la MDPH"],
    ordo: "Décision MDPH", cout: "gratuit", coutTxt: "Gratuit.", delai: "Plusieurs mois",
    famille: "", parler: "" },
  { id: "pai", cat: "dispositif", nom: "PAI (projet d'accueil individualisé)", court: "Maladie, allergie, traitement",
    sert: "Organise l'accueil d'un élève malade ou allergique : traitement, régime, conduite à tenir en cas d'urgence.",
    quand: ["Maladie chronique, allergie, traitement à l'école"],
    acces: ["Demandé par la famille, avec le médecin qui suit l'enfant et le médecin scolaire"],
    ordo: "Avis médical", cout: "gratuit", coutTxt: "Gratuit.", delai: "Quelques semaines",
    famille: "", parler: "" },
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
    lien: { txt: "Onisep : l'équipe de suivi de la scolarisation", url: "https://www.onisep.fr/inclusion-et-handicap/qui-peut-vous-aider/l-equipe-de-suivi-de-la-scolarisation-des-eleves-en-situation-de-handicap" },
    verifie: "2026-11-22" },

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
  { id: "tisf", cat: "parents", nom: "TISF (technicien de l'intervention sociale et familiale)", court: "Un professionnel qui vient à la maison",
    sert: "Vient au domicile quelques heures par semaine pour aider les parents dans le quotidien et l'éducation : rythmes, repas, coucher, devoirs, sorties. Il ou elle fait avec les parents, pas à leur place.",
    quand: ["Quotidien très difficile à tenir (fatigue, naissance, maladie, séparation)", "Besoin de repères sur les rythmes de l'enfant (sommeil, écrans, repas)"],
    acces: ["Demande auprès de la CAF ou d'une association d'aide à domicile, pour certains événements (naissance, maladie, séparation…)", "Ou proposée par le travailleur social de l'espace départemental des solidarités", "Toujours avec l'accord des parents"],
    ordo: "Accord des parents", cout: "revenus", coutTxt: "Participation de la famille selon ses revenus (CAF) ; gratuit quand c'est le Département qui le propose.", delai: "Quelques semaines",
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
  "Bilan de santé de la PMI ou visite du médecin scolaire"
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
  { id: "ortho", nom: "Orthophonistes et neuropsychologues", couleur: "#A21CAF", picto: "bulle", imp: false }
];
// Rubrique d'une coordonnée qui n'en a pas encore (appareils installés avant la version 1.4)
const GRP_DE_PRO = { cmp: "soins", pco: "soins", camsp: "soins", cmpp: "soins", eds: "social", laep: "social", ortho: "ortho", neuropsy: "ortho" };
// Communes de la circonscription (filtre « Ma commune » de l'onglet Contacts)
const COMMUNES = ["Abbaretz", "Blain", "Bouvron", "Fay-de-Bretagne", "Héric", "La Chevallerais", "La Grigonnais", "Le Gavre", "Notre-Dame-des-Landes", "Nozay", "Saffré", "Treffieux", "Vay", "Vigneux-de-Bretagne"];

// Coordonnées locales par défaut (modifiables dans Réglages)
// verifie : date de vérification (AAAA-MM-JJ ou AAAA-MM). depuis : version des réglages où la fiche a été ajoutée
// (la migration ajoute aux appareils déjà installés les fiches plus récentes que leurs réglages, sans rien effacer).
const CONTACTS_DEFAUT = [
  { pro: "cmp", grp: "soins", nom: "CMPEA Blain (EPSYLAN)", role: "Centre médico-psychologique enfants et adolescents : souffrance, comportement, émotions", adresse: "15, rue Pierre Morin, 44130 Blain", tel: "02 40 79 86 80", mail: "", horaires: "Lun., mar., jeu., ven. 8h30-12h45 et 13h30-17h ; mer. 8h30-12h45 et 13h30-16h30", verifie: "2026-12-03" },
  { pro: "eds", grp: "social", nom: "Espace départemental des solidarités Blain-Nozay", role: "Travailleur social : écoute, aides aux familles, porte d'entrée vers les autres services", adresse: "3 bis, rue Charles de Gaulle, 44130 Blain", tel: "02 40 79 11 01", mail: "", horaires: "Lun., mer., jeu., ven. 9h-12h15 et 14h-17h15 ; mar. 14h-17h15", verifie: "2026-12-03", depuis: 2 },
  { pro: "laep", grp: "social", role: "Lieu d'accueil enfants-parents", nom: "LAEP Les P'tites Graines", adresse: "6, rue du Moulin, 44130 Blain", tel: "", mail: "laep.lesptitesgraines@gmail.com", verifie: "2026-11", depuis: 2 },
  { pro: "laep", grp: "social", role: "Lieu d'accueil enfants-parents (0 à 4 ans)", nom: "LAEP Le Sablier (Département, enfants de 0 à 4 ans)", adresse: "16, rue Charles Perron, 44100 Nantes (Dervallières). Mardi et jeudi 15h-18h, mercredi 9h30-12h et 15h-18h", tel: "02 40 43 82 66", mail: "", verifie: "2026-11", depuis: 2 },
  { pro: "pco", grp: "soins", role: "Plateforme de coordination et d'orientation (troubles du neurodéveloppement)", nom: "PCO TND 44 Ouest (APAJH 44)", adresse: "51, rue François-René de Chateaubriand, 44600 Saint-Nazaire", tel: "02 40 70 98 08", mail: "pcotndouest@apajh44.org", verifie: "2026-11" },
  { pro: "camsp", grp: "soins", role: "Centre d'action médico-sociale précoce (0 à 6 ans)", nom: "CAMSP Kerbrun (APAJH 44)", adresse: "51, rue François-René de Chateaubriand, 44600 Saint-Nazaire", tel: "", mail: "contact-kerbrun@apajh44.org", verifie: "2026-11" },
  { pro: "cmpp", grp: "soins", role: "Centre médico-psycho-pédagogique (difficultés scolaires et psychologiques)", nom: "CMPP Kerbrun (APAJH 44)", adresse: "51, rue François-René de Chateaubriand, 44600 Saint-Nazaire", tel: "", mail: "contact-kerbrun@apajh44.org", verifie: "2026-11" },
  // Orthophonistes autour de Blain (tableau de Xavier du 18 novembre 2026 ; disponibilités à confirmer)
  { pro: "ortho", nom: "Hélène Bureau-Maurice", adresse: "13, rue de Nantes, 44130 Blain", tel: "06 61 62 86 03", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Camille Dabriou", adresse: "13, rue de Nantes, 44130 Blain", tel: "06 13 99 45 30", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Ophélie Dauger", adresse: "13, rue de Nantes, 44130 Blain", tel: "06 11 04 70 83", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Ellénita Rouzioux", adresse: "7, rue des Droits de l'Homme, 44130 Blain", tel: "02 40 87 30 33", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Charlotte Varin", adresse: "7, rue des Droits de l'Homme, 44130 Blain", tel: "02 40 51 05 55", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Adeline Ruaud-Pichot", adresse: "2, rue Colette Besson, 44130 Blain", tel: "02 40 79 47 49", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Amélie Pasquier", adresse: "28, rue du Lavoir, 44130 Fay-de-Bretagne", tel: "09 87 09 23 80", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Adèle Vasseur", adresse: "4, rue du Pré Clos, 44130 Fay-de-Bretagne", tel: "07 44 43 52 72", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Anne Lecomte", adresse: "26, avenue Gustave Eiffel, 44810 Héric", tel: "02 40 57 65 07", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Lis Redouloux", adresse: "26, avenue Gustave Eiffel, 44810 Héric", tel: "02 40 57 65 07", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Maryse Coudray", adresse: "26, avenue Gustave Eiffel, 44810 Héric", tel: "", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Anne Passiant", adresse: "17, La Ville Dinais, 44630 Plessé", tel: "02 40 51 27 56", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Marlène Leray", adresse: "10, avenue du Château, 44390 Saffré", tel: "07 86 51 12 34", mail: "", verifie: "2026-11-18", depuis: 3 },
  { pro: "ortho", nom: "Cabinet d'orthophonistes de Nozay", adresse: "2 C, rue du 11 Novembre, 44170 Nozay", tel: "02 40 79 34 51", mail: "nozay.orthophonie@gmail.com", verifie: "2026-11-18", depuis: 3 },
  // Neuropsychologues (liste de Xavier, novembre 2026 ; tarifs et délais à demander)
  { pro: "neuropsy", nom: "Marie-Laure Beaussart-Corbat", adresse: "Immeuble Le Philaë, parc commercial de la Colleraye, 44260 Savenay", tel: "07 85 24 78 29", mail: "ml.beaussart.corbat@gmail.com", note: "Bilans neuropsychologiques de 3 ans à 16 ans et 11 mois, dont l'évaluation d'une suspicion de TDAH.", site: "https://www.neuropsychologue-savenay.fr/consultations", verifie: "2026-11-21", depuis: 3 },
  { pro: "neuropsy", nom: "Louise Farnoud", adresse: "40, rue de l'Église, 44260 Savenay", tel: "06 72 10 10 00", mail: "lfarnoud.neuropsy@gmail.com", note: "Bilans psychométriques et neuropsychologiques, enfants et adolescents. Demander si la question de l'attention (TDAH) est prise en charge.", site: "https://loufarnoud.wixsite.com/neuropsysavenay/la-psycholgue", verifie: "2026-11-21", depuis: 3 },
  { pro: "neuropsy", nom: "Coline Larmet-Burgeot", adresse: "5, rue des Troènes, bâtiment KPLA, 44600 Saint-Nazaire. À partir du 30 novembre 2026 : Espace Santé, 8, place de la Mairie, 44117 Saint-André-des-Eaux", tel: "07 86 07 54 79", mail: "", note: "Bilans neuropsychologiques enfants, dont troubles de l'attention et TDAH. Vérifier le lieu au moment du rendez-vous.", site: "https://www.psychologue-neuropsychologue44.fr/", verifie: "2026-11-21", depuis: 3 },
  { pro: "neuropsy", nom: "Coralie Rastel", adresse: "5, rue des Troènes, bâtiment KPLA, 44600 Saint-Nazaire. À partir du 30 novembre 2026 : Espace Santé, 8, place de la Mairie, 44117 Saint-André-des-Eaux", tel: "06 31 42 47 77", mail: "", note: "Même cabinet que Coline Larmet-Burgeot. Vérifier le lieu au moment du rendez-vous.", site: "https://www.psychologue-neuropsychologue44.fr/", verifie: "2026-11-21", depuis: 3 },
  { pro: "neuropsy", nom: "Lyla Rigoulot", adresse: "1, rue d'Argentré, 44000 Nantes", tel: "07 82 70 12 44", mail: "neuropsychologuelylarigoulot@gmail.com", note: "Bilans jusqu'à 16 ans et 11 mois, avec tests attentionnels et exécutifs.", site: "https://www.lyla-rigoulot-neuropsychologue.fr/", verifie: "2026-11-21", depuis: 3 },
  { pro: "neuropsy", nom: "Pierre Martineau", adresse: "16, impasse des Dunes, 44300 Nantes", tel: "07 85 99 54 12", mail: "pierre.martineau@neuropsychologue-44.fr", note: "Bilans enfants et adolescents, dont questionnement TDAH ou difficultés scolaires.", site: "https://www.neuropsychologue-44.fr/le-bilan/", verifie: "2026-11-21", depuis: 3 },
  { pro: "neuropsy", nom: "Morgane Kpalma", adresse: "14 bis, boulevard des Trois Croix, 35000 Rennes", tel: "06 18 74 06 49", mail: "", note: "Enfants à partir de 6 ans, bilans attentionnels et TDAH.", site: "https://perfactive.fr/neuropsychologue/rennes/morgane-kpalma", verifie: "2026-11-21", depuis: 3 },
  // ---------- Ajouts de la version 4 (onglet Contacts) : données de Xavier du 3 décembre 2026 ----------
  // grp : rubrique de l'onglet Contacts · role : « pour quoi l'appeler » · horaires · communes : [] = toutes, ["*"] = toutes aussi ; sinon la liste des communes concernées
  // cle : repère interne (ien, ctss) utilisé par l'onglet Protéger
  // École et circonscription
  { grp: "ecole", cle: "ien", nom: "Appoline Vilain, IEN de la circonscription", role: "Inspectrice de l'Éducation nationale : situation grave, avis, signalement", adresse: "", tel: "", mail: "", verifie: "2026-12-03", depuis: 4 },
  { grp: "ecole", nom: "Tiphaine Le Thuaut, conseillère pédagogique (CPC)", role: "Conseil pédagogique, accompagnement des équipes", adresse: "", tel: "", mail: "tiphaine.le-thuaut@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { grp: "ecole", nom: "Sophie Guirriec, conseillère pédagogique (CPC)", role: "Conseil pédagogique, accompagnement des équipes", adresse: "", tel: "", mail: "sophie.guirriec@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { grp: "ecole", nom: "M. Durand, enseignant référent", role: "Enseignant référent (MDPH) : PPS, GEVA-Sco, équipe de suivi de la scolarisation (ESS)", adresse: "", tel: "", mail: "erpu-sect15@ac-nantes.fr", note: "Boîte du secteur 15.", verifie: "2026-12-03", depuis: 4 },
  { grp: "ecole", nom: "PIAL (pôle inclusif d'accompagnement localisé)", role: "Demandes et suivi des AESH", adresse: "", tel: "", mail: "pial.0440308w@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  // RASED (composition communiquée par le RASED ; la commune choisie dans Contacts filtre l'affichage)
  { pro: "psyen", grp: "rased", nom: "RASED de Nozay-Blain (boîte commune)", role: "Demande d'aide au RASED, rendez-vous avec la psychologue", adresse: "", tel: "", mail: "rased.nozay@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { pro: "rasede", grp: "rased", nom: "Estelle Lucas", role: "Enseignante spécialisée, aide à dominante pédagogique (maître E)", adresse: "", tel: "", mail: "", communes: ["Abbaretz", "Héric", "La Grigonnais", "Notre-Dame-des-Landes", "Nozay", "Saffré", "Treffieux", "Vay"], verifie: "2026-12-03", depuis: 4 },
  { pro: "rasede", grp: "rased", nom: "Florence Beulé", role: "Enseignante spécialisée, aide à dominante pédagogique (maître E)", adresse: "", tel: "", mail: "florence.beule1@ac-nantes.fr", communes: ["Blain", "Bouvron", "Fay-de-Bretagne", "La Chevallerais", "Le Gavre", "Vigneux-de-Bretagne"], verifie: "2026-12-03", depuis: 4 },
  { pro: "rasedg", grp: "rased", nom: "Mélanie Ropert", role: "Enseignante spécialisée, aide à dominante relationnelle (maître G)", adresse: "", tel: "", mail: "", communes: ["*"], note: "Intervient dans toutes les communes.", verifie: "2026-12-03", depuis: 4 },
  { pro: "psyen", grp: "rased", nom: "Jéhanne Monfort", role: "Psychologue de l'Éducation nationale", adresse: "", tel: "", mail: "jehanne.monfort@ac-nantes.fr", communes: ["Abbaretz", "Blain", "Bouvron", "Fay-de-Bretagne", "La Chevallerais", "La Grigonnais", "Le Gavre", "Nozay", "Saffré", "Treffieux", "Vay"], note: "Boîte du RASED : rased.nozay@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { pro: "psyen", grp: "rased", nom: "Solène Lucchi", role: "Psychologue de l'Éducation nationale", adresse: "", tel: "", mail: "solene.lucchi@ac-nantes.fr", communes: ["Héric", "Notre-Dame-des-Landes"], note: "Boîte du RASED : 44rased.orvault@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { pro: "psyen", grp: "rased", nom: "Pascale Menou", role: "Psychologue de l'Éducation nationale", adresse: "", tel: "", mail: "irased-coueron@ac-nantes.fr", communes: ["Vigneux-de-Bretagne"], verifie: "2026-12-03", depuis: 4 },
  // Santé scolaire et PMI
  { pro: "medscol", grp: "sante", nom: "Centre médico-scolaire de Blain", role: "Médecin et infirmière de l'Éducation nationale : PAI, PAP, visites, avis médical", adresse: "17, route Waldeck Rousseau, 44130 Blain", tel: "06 27 94 40 20", mail: "cms.blain@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { pro: "medscol", grp: "sante", nom: "Dr Marie Guiselin, médecin de l'Éducation nationale", role: "Avis médical, PAI, PAP, lien avec les médecins de la famille", adresse: "", tel: "", mail: "Marie.Guiselin@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { pro: "infscol", grp: "sante", nom: "Alexandra Couëdel, infirmière scolaire", role: "Infirmière puéricultrice de l'Éducation nationale : dépistages, conseils de santé. Intervient aussi dans les écoles du secteur", adresse: "Collège Alice Milliat, Blain", tel: "02 40 79 01 33", mail: "infirmerie.alicemilliat@ac-nantes.fr", verifie: "2026-12-03", depuis: 4 },
  { pro: "pmi", grp: "sante", nom: "PMI de Blain (espace départemental des solidarités)", role: "Enfants de 0 à 6 ans : bilan de santé en maternelle, consultations gratuites", adresse: "3 bis, rue Charles de Gaulle, 44130 Blain", tel: "02 40 79 11 01", mail: "", horaires: "Lun., mer., jeu., ven. 9h-12h15 et 14h-17h15 ; mar. 14h-17h15", note: "Même numéro que l'espace départemental des solidarités. Ce numéro va changer : à revérifier.", verifie: "2026-12-03", depuis: 4 },
  // Protection de l'enfance et DSDEN
  { grp: "protection", cle: "ctss", nom: "Valérie Gusse, conseillère technique de service social (DSDEN 44)", role: "Service social en faveur des élèves : situation d'un élève, d'une famille, d'un adulte en difficulté", adresse: "DSDEN de Loire-Atlantique, 8, rue du Général Margueritte, BP 72616, 44326 Nantes cedex 3", tel: "02 51 81 69 25", mail: "", note: "Secrétariat : Alexa Chaigneau.", verifie: "2026-12-03", depuis: 4 },
  { grp: "protection", nom: "Standard de la DSDEN de Loire-Atlantique", role: "Standard de la direction des services départementaux de l'Éducation nationale", adresse: "8, rue du Général Margueritte, BP 72616, 44326 Nantes cedex 3", tel: "02 40 37 37 37", mail: "", verifie: "2026-12-03", depuis: 4 },
  // Soins et structures du secteur
  { grp: "soins", nom: "IME de Blain", role: "Institut médico-éducatif (orientation par la MDPH)", adresse: "30, rue de la Goupillais, 44130 Blain", tel: "02 40 79 02 65", mail: "", horaires: "Lun., mar., jeu., ven. 8h30-12h15 et 13h15-16h30 ; mer. 8h30-12h30", verifie: "2026-12-03", depuis: 4 },
  // Mairie et sécurité de Blain
  { grp: "commune", nom: "Mairie de Blain", role: "Accueil de la mairie (service scolaire, périscolaire)", adresse: "2, rue Charles de Gaulle, CS 90001, 44130 Blain", tel: "02 40 79 00 08", mail: "", horaires: "Lun. au mer. 8h30-12h15 et 13h30-17h30 ; jeu. 8h30-12h15 ; ven. 8h30-12h15 et 13h30-17h ; sam. 9h-12h (état civil seulement). Varie en juillet et août.", communes: ["Blain"], verifie: "2026-12-03", depuis: 4 },
  { grp: "commune", nom: "Lieutenant Ogereau, gendarmerie", role: "Gendarmerie : contact de proximité, sécurité autour de l'école", adresse: "", tel: "06 22 15 36 71", mail: "mickael.ogerau@gendarmerie.interieur.gouv.fr", communes: ["Blain"], verifie: "2026-12-03", depuis: 4 },
  { grp: "commune", nom: "Communauté de brigades de Blain (gendarmerie)", role: "Gendarmerie de Blain", adresse: "", tel: "02 40 79 00 17", mail: "cob.blain@gendarmerie.interieur.gouv.fr", communes: ["Blain"], verifie: "2026-12-03", depuis: 4 },
  { grp: "commune", nom: "Police municipale de Blain", role: "Sécurité autour de l'école, circulation", adresse: "", tel: "", mail: "policemunicipale@ville-blain.fr", note: "Agents : Nathalie Chapeau, Emmanuel Pedrono, Nathalie Cojo.", communes: ["Blain"], verifie: "2026-12-03", depuis: 4 },
  // ---------- Ajouts de la version 5 : données de Xavier du 4 décembre 2026 ----------
  { grp: "ecole", nom: "Audrey Ragot, enseignante référente aux usages du numérique (ERUN)", role: "Usages du numérique, pour les circonscriptions de Blain-Nozay et de Châteaubriant-Derval", adresse: "", tel: "", mobile: "06 25 78 30 79", mail: "audrey-bea.ragot@ac-nantes.fr", verifie: "2026-12-04", depuis: 5 },
  { grp: "ecole", nom: "Benjamin Boureau, professeur relais enfants du voyage (PREV)", role: "Scolarisation des enfants du voyage (équipe départementale 44), pour les circonscriptions de Pontchâteau, Blain-Nozay, Donges-Savenay et Couëron", adresse: "", tel: "", mail: "benjamin.boureau@ac-nantes.fr", verifie: "2026-12-04", depuis: 5 },
  { grp: "ecole", nom: "Pauline Papin, animatrice pédagogique départementale (OCCE 44)", role: "Animation pédagogique départementale", adresse: "21, rue Émile Péhant, 44000 Nantes", tel: "02 40 46 93 93", mobile: "06 33 37 57 32", mail: "", site: "https://ad44.occe.coop/", verifie: "2026-12-04", depuis: 5 },
  { grp: "soins", nom: "SESSAD Nord (ADAPEI 44), secrétariat", role: "Service d'éducation spéciale et de soins à domicile", adresse: "", tel: "02 28 05 00 25", mail: "sessadnord@adapei44.asso.fr", horaires: "Lun., mar., jeu. 8h30-12h30 et 13h30-17h30 ; mer., ven. 8h30-12h30 et 13h30-16h30", verifie: "2026-12-04", depuis: 5 },
  { grp: "ccpb", nom: "Karen Olivero, service transports (Pays de Blain Communauté)", role: "Service transports", adresse: "29, route du Château d'eau, 44130 Blain", tel: "02 40 79 16 51", mail: "karen.olivero@paysdeblain.fr", note: "Boîte du service : transports@paysdeblain.fr", verifie: "2026-12-04", depuis: 5 },
  { grp: "ccpb", nom: "Centre aquatique Canal Forêt", role: "Pôle équipements sportifs, centre aquatique (équipe d'accueil)", adresse: "10, boulevard de Bretagne, 44130 Blain", tel: "02 28 05 39 01", mail: "mns@paysdeblain.fr", verifie: "2026-12-04", depuis: 5 }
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
    <p>Une famille fatiguée ou démunie n'est pas une famille en danger. Commencer par les aides administratives, en les présentant comme des services pour toutes les familles.</p>` },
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
      <dt>MDPH</dt><dd>Maison départementale des personnes handicapées.</dd>
      <dt>PAI</dt><dd>Projet d'accueil individualisé (santé).</dd>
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
  sources: ["ameli.fr", "sante.fr", "monparcourshandicap.gouv.fr", "service-public.fr", "loire-atlantique.fr", "eduscol.education.gouv.fr"]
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
    { num: "17", txt: "Police ou gendarmerie", detail: "Danger immédiat" },
    { num: "15", txt: "SAMU", detail: "Enfant blessé ou malade" },
    { num: "18", txt: "Pompiers", detail: "Secours" },
    { num: "119", txt: "Allô enfance en danger", detail: "Écoute et conseil, jour et nuit" }
  ],

  // « Que faire ? » : les questions s'enchaînent ; la première réponse « oui » donne l'issue.
  arbre: [
    { id: "urgence", q: "L'enfant est-il en danger immédiat ?",
      aide: "Il est blessé, menacé, terrorisé à l'idée de rentrer chez lui, ou un adulte dangereux l'attend à la sortie.", issue: "urgence" },
    { id: "faits", q: "As-tu connaissance de faits graves commis sur l'enfant ?",
      aide: "Violences physiques, violences ou atteintes sexuelles : vues par un adulte de l'école ou révélées par l'enfant. Tu n'as pas à en apporter la preuve ni à vérifier.", issue: "signalement" },
    { id: "risque", q: "Des éléments font-ils craindre pour sa santé, sa sécurité ou son éducation ?",
      aide: "Négligences qui se répètent (soins, hygiène, repas), enfant livré à lui-même, absences inexpliquées, propos ou comportements très inquiétants, violences dans la famille.", issue: "ip" }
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
        "<b>Ne préviens pas les parents</b> ni la personne mise en cause : cela pourrait gêner l'enquête.",
        "<b>N'enquête pas</b> et ne cherche pas à vérifier : tu n'as pas à apporter de preuve. Note ce que tu as vu et ses paroles exactes, datées.",
        "<b>Le directeur rédige le signalement</b> au procureur de la République : parquet des mineurs du <b>tribunal judiciaire de Nantes</b> (compétent pour Blain), sur le modèle « article 40 » de la convention départementale « école protectrice ».",
        "<b>Copie à la CRIP</b> et information de l'IEN.",
        "<b>Si l'enfant est en danger immédiat</b> : 17 d'abord."
      ] },
    ip: { titre: "Information préoccupante à la CRIP", couleur: "#D97706", picto: "fichier",
      etapes: [
        "<b>Note les faits</b>, datés, sans jugement (bouton « Rédiger l'IP » ci-dessous).",
        "<b>Parles-en au directeur.</b> Ne reste pas seul : psychologue de l'Éducation nationale, IEN, conseiller technique de service social de la DSDEN.",
        "<b>Informe les parents avant la transmission</b>, sauf si c'est contraire à l'intérêt de l'enfant (art. L226-2-1 CASF). Présente-le comme une démarche pour que la famille puisse être aidée.",
        "<b>Le directeur remplit le formulaire en ligne du Département</b> avec le compte de l'école. Il obtient un numéro de dossier pour y revenir et ajouter un complément.",
        "<b>Informe l'IEN.</b>",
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
      ["Quand", "Une inquiétude, sans élément de danger.", "Un danger ou un risque de danger, sans urgence.", "Un danger grave ou immédiat, ou des faits qui peuvent être un crime ou un délit."],
      ["À qui", "La famille.", "La CRIP du Département (formulaire en ligne, compte de l'école).", "Le procureur de la République (parquet des mineurs, tribunal judiciaire de Nantes), copie à la CRIP."],
      ["Les parents", "Présents.", "Informés avant, sauf si c'est contraire à l'intérêt de l'enfant.", "Pas prévenus."],
      ["Qui décide la suite", "La famille, avec l'école.", "La CRIP : évaluation, aide proposée à la famille, orientation, ou transmission au procureur.", "Le procureur : enquête, protection immédiate, saisine du juge des enfants."],
      ["Textes", "—", "Art. L226-2-1 et R226-2-2 du code de l'action sociale et des familles.", "Art. 40 du code de procédure pénale ; art. 434-3 du code pénal."]
    ]
  },

  // « Recueillir la parole de l'enfant » (livret national de l'Éducation nationale)
  parole: {
    faire: [
      "Le prendre à part et le laisser s'exprimer avec ses mots.",
      "Reformuler ce qu'il dit, plutôt que poser des questions.",
      "Le rassurer : on le croit, ce n'est pas de sa faute, il a bien fait de parler.",
      "Lui expliquer que la loi interdit toute forme de violence et qu'il faudra en parler à d'autres adultes pour l'aider.",
      "Noter tout de suite ses paroles exactes, entre guillemets, avec la date, l'heure et le contexte."
    ],
    eviter: [
      "Juger, ou laisser paraître ses propres émotions.",
      "Promettre ce qu'on ne pourra pas tenir, par exemple garder le secret.",
      "Enquêter ou vérifier soi-même ce qu'il dit.",
      "Prévenir la famille quand il s'agit d'un signalement au procureur."
    ]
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
      detail: "Lundi au vendredi, 9h-12h30 et 13h30-17h30. Pour un avis en cas de doute : le courriel est à privilégier. Le service ne reçoit pas de public.",
      liens: [{ t: "Formulaire en ligne (professionnels)", u: "https://demarche.loire-atlantique.fr/recueil-info-preoccupante/" }] },
    { nom: "Tribunal judiciaire de Nantes (parquet des mineurs)", tel: "02 51 17 95 00", mail: "tj-nantes@justice.fr",
      detail: "Compétent pour Blain. 19, quai François Mitterrand, 44000 Nantes. Standard du lundi au vendredi, 8h-17h : demander le parquet des mineurs.",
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
    { t: "Académie de Nantes : convention pour une école protectrice en Loire-Atlantique (modèles d'IP et d'article 40)", u: "https://www.ac-nantes.fr/une-convention-pour-une-ecole-protectrice-en-loire-atlantique-128246" },
    { t: "DSDEN 44 : circulaire absentéisme 1er degré 2025-2026", u: "https://textes-officiels-academiques.ac-nantes.fr/medias/fichier/circulaire-absenteisme-1er-degre-2025-2026_1762958212159" },
    { t: "Service-public : tribunal judiciaire de Nantes", u: "https://lannuaire.service-public.gouv.fr/pays-de-la-loire/loire-atlantique/59edbec7-feb1-49aa-bb94-5f6c316b9093" },
    { t: "Allô 119 : affichage obligatoire dans les établissements scolaires", u: "https://allo119.gouv.fr/sites/default/files/upload/content/actualites/cp-affichage_du_119-_etablissements_scolaires-010922.pdf" }
  ]
};
