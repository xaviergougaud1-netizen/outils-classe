/* Parcours élève : structure du document Grist (tables, colonnes, listes) et réglages de départ.
   Modifier ici la structure, sans toucher au code de index.html.
   Les identifiants (id) n'ont ni accent ni espace ; les étiquettes (label) s'affichent dans Grist.
   Les listes (choices) pourront être modifiées dans les Réglages du widget. */

const LISTES = {
  oui_non: ["OK", "N"],
  notes: ["1", "2", "3", "4"],
  orientation: ["ULIS", "SEGPA", "IME", "ITEP", "SESSAD", "UEMA", "Autre"],
  etat_suivi: ["Préconisé", "En cours", "Terminé", "Arrêté"],
  frequence: ["1 fois par semaine", "2 fois par semaine", "1 fois tous les 15 jours"],
  types_suivi_base: ["Orthophoniste", "Orthoptiste", "Ergothérapeute", "Psychomotricien", "Psychologue", "Neuropsychologue", "CMP", "CMPP", "SESSAD", "IME", "ITEP / DITEP", "UEMA / UEEA"],
  preconisations_reunion: ["RASED", "PPRE", "PAP", "Aide personnalisée (APC)", "Aménagements", "Maintien", "Dossier MDPH conseillé", "Dossier MDPH en cours", "Orthophoniste", "Ergothérapeute", "Psychomotricité", "CMP", "Médecin scolaire", "Psychologue EN", "PCO", "Médecin de PMI", "Stage de réussite", "UPE2A", "Saut de classe"],
  presents_reunion: ["Enseignant", "Père", "Mère"],
  type_rencontre: ["Entretien avec les parents", "Équipe éducative", "ESS", "Autre"],
  troubles: ["Trouble développemental du langage (TDL)", "Trouble spécifique des apprentissages avec déficit en lecture", "Trouble spécifique des apprentissages avec déficit de l'expression écrite", "Trouble spécifique des apprentissages avec déficit du calcul", "Trouble de l'écriture (lisibilité, lenteur)", "Trouble développemental de la coordination (TDC)", "Trouble du déficit de l'attention avec ou sans hyperactivité (TDAH)", "Trouble du spectre de l'autisme (TSA)", "Trouble de la communication sociale (pragmatique)", "Trouble des sons de la parole", "Bégaiement (trouble de la fluence)", "Trouble des fonctions visuo-spatiales", "Trouble de l'oralité alimentaire", "Trouble du développement intellectuel (TDI)"],
  jours: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"],
  motifs_pai: ["Asthme", "Allergie alimentaire", "Diabète", "Épilepsie", "Autre"],
  types_protection: ["Information préoccupante (CRIP)", "Signalement au procureur", "Autre"],
  etats_protection: ["En cours", "Clos"],
  etats_aide: ["Proposé", "Accepté", "En place", "Terminé", "Refusé"],
  types_doc_mdph: ["GEVA-Sco 1re demande", "GEVA-Sco réexamen", "PPS", "Notification", "Autre"],
  nature_mdph: ["AESH individuelle", "AESH mutualisée", "AESH collective (ULIS)", "Matériel pédagogique adapté", "ULIS", "UEMA", "UEEA", "DAR", "SESSAD", "IME", "ITEP / DITEP", "IES / IEM", "Transport", "Autre"],
  amenagements: ["Temps majoré", "Police adaptée", "Ordinateur", "Lecture des consignes", "Place près du tableau", "Fiche à compléter", "Pauses", "Secrétaire / scripteur"],
  echeance_type: ["Jour", "Semaine", "Mois", "Période"],
  repetition: ["Chaque semaine", "Chaque mois", "Chaque période"],
  roles_conflit: ["Agresseur", "Victime", "Témoin actif", "Témoin passif"],
  suites_entretien: ["Réparation", "Excuse", "Informations famille", "Fiche de réflexion"],
  types_entretien: ["Conflit entre élèves", "Confidence", "Régulation / médiation", "Comportement", "Autre"],
  statut: ["Présent", "Archivé"],
  dossier_origine: ["Reçu", "À demander", "Sans objet"],
  motifs_depart: ["Passage au collège", "Déménagement", "Changement d'école", "Autre"]
};

// Colonnes « auteur » : remplies par Grist lui-même à la création (formule de déclenchement), jamais saisies dans le widget.
const AUTO_FORMULE = "user.Name or user.Email";
const SCHEMA = [
  { id: "Eleves", cols: [
    { id: "Nom", type: "Text", label: "Nom" },
    { id: "Prenom", type: "Text", label: "Prénom" },
    { id: "Naissance", type: "Date", label: "Date de naissance" },
    { id: "Classe", type: "Text", label: "Classe" },
    { id: "Statut", type: "Choice", label: "Statut", choices: "statut" },
    { id: "Depart", type: "Date", label: "Date de départ" },
    { id: "INE", type: "Text", label: "INE" },
    { id: "Sexe", type: "Text", label: "Sexe" },
    { id: "Niveau", type: "Text", label: "Niveau" },
    { id: "Motif_depart", type: "Choice", label: "Motif de départ", choices: "motifs_depart" },
    { id: "Destination", type: "Text", label: "École ou établissement d'accueil" },
    { id: "Arrivee", type: "Date", label: "Date d'arrivée" },
    { id: "Ecole_origine", type: "Text", label: "École d'origine" },
    { id: "Dossier_origine", type: "Choice", label: "Dossier de l'école d'origine", choices: "dossier_origine" },
    { id: "A_suivre", type: "Bool", label: "À suivre" },
    { id: "Motif_suivi", type: "Text", label: "Pourquoi suivre cet élève" },
    { id: "Dispositif", type: "Text", label: "Dispositif (ULIS…) en plus de la classe" }
  ]},
  { id: "Professionnels", cols: [
    { id: "Type", type: "Text", label: "Type" },
    { id: "Nom", type: "Text", label: "Nom" },
    { id: "Adresse", type: "Text", label: "Adresse" },
    { id: "Telephone", type: "Text", label: "Téléphone" },
    { id: "Mail", type: "Text", label: "Mail" },
    { id: "Structure", type: "Text", label: "Structure, cabinet" },
    { id: "Lien", type: "Text", label: "Site, prise de rendez-vous" },
    { id: "Verifie", type: "Text", label: "Vérifié le" }
  ]},
  { id: "Parcours", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Annee", type: "Text", label: "Année scolaire" },
    { id: "Classe", type: "Text", label: "Classe" },
    { id: "Enseignant", type: "Text", label: "Enseignant" },
    { id: "Travail", type: "Choice", label: "Travail (1 à 4)", choices: "notes" },
    { id: "Comportement", type: "Choice", label: "Comportement (1 à 4)", choices: "notes" },
    { id: "Points_appui", type: "Text", label: "Points d'appui, réussites" },
    { id: "Rased_demande", type: "Bool", label: "RASED demandé" },
    { id: "Rased_suivi", type: "Bool", label: "RASED suivi" },
    { id: "Psy_EN", type: "Bool", label: "Psychologue scolaire" },
    { id: "PPRE", type: "Bool", label: "PPRE" },
    { id: "PAP", type: "Bool", label: "PAP" },
    { id: "PAI", type: "Bool", label: "PAI" },
    { id: "PPS", type: "Bool", label: "PPS" },
    { id: "Aide_perso_proposee", type: "Bool", label: "Aide personnalisée proposée" },
    { id: "Aide_perso_acceptee", type: "Bool", label: "Aide personnalisée acceptée" },
    { id: "Stage_RAN_propose", type: "Bool", label: "Stage RAN proposé" },
    { id: "Stage_RAN_accepte", type: "Bool", label: "Stage RAN accepté" },
    { id: "Bilan_ortho_preconise", type: "Bool", label: "Bilan ortho préconisé" },
    { id: "Bilan_ortho_realise", type: "Bool", label: "Bilan ortho réalisé" },
    { id: "UPE2A", type: "Bool", label: "Élève allophone (UPE2A)" },
    { id: "Amenagements", type: "ChoiceList", label: "Aménagements en classe", choices: "amenagements" },
    { id: "Redoublement_preconise", type: "Bool", label: "Redoublement préconisé" },
    { id: "Redoublement_avis_parents", type: "Choice", label: "Redoublement : avis des parents", choices: "oui_non" },
    { id: "Redoublement_avis_IEN", type: "Choice", label: "Redoublement : avis de l'IEN", choices: "oui_non" },
    { id: "Orientation_proposee", type: "Choice", label: "Orientation proposée", choices: "orientation" },
    { id: "Orientation_avis_parents", type: "Choice", label: "Orientation : avis des parents", choices: "oui_non" },
    { id: "Orientation_avis_commission", type: "Choice", label: "Orientation : avis de la commission", choices: "oui_non" },
    { id: "Abs_P1", type: "Numeric", label: "Absences P1 (jours)" },
    { id: "Abs_P2", type: "Numeric", label: "Absences P2 (jours)" },
    { id: "Abs_P3", type: "Numeric", label: "Absences P3 (jours)" },
    { id: "Abs_P4", type: "Numeric", label: "Absences P4 (jours)" },
    { id: "Abs_P5", type: "Numeric", label: "Absences P5 (jours)" },
    { id: "Commentaire", type: "Text", label: "Commentaire" }
  ]},
  { id: "Suivis", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Professionnel", type: "Ref:Professionnels", label: "Professionnel", visible: "Nom" },
    { id: "Type", type: "Text", label: "Type de suivi" },
    { id: "Nom_libre", type: "Text", label: "Nom (hors annuaire)" },
    { id: "Etat", type: "Choice", label: "État", choices: "etat_suivi" },
    { id: "Date_preconisation", type: "Date", label: "Date de préconisation" },
    { id: "Debut", type: "Date", label: "Début" },
    { id: "Debut_precision", type: "Text", label: "Début : précision (annee, mois ou vide)" },
    { id: "Fin", type: "Date", label: "Fin" },
    { id: "Frequence", type: "Text", label: "Fréquence" },
    { id: "Note", type: "Text", label: "Note" },
    { id: "Bilan_date", type: "Date", label: "Bilan effectué le" },
    { id: "Troubles", type: "ChoiceList", label: "Troubles identifiés au bilan", choices: "troubles" },
    { id: "Troubles_plausibles", type: "ChoiceList", label: "Troubles seulement plausibles (les autres sont diagnostiqués)", choices: "troubles" },
    { id: "CR", type: "Attachments", label: "Compte rendu (fichier)" },
    { id: "Lien", type: "Text", label: "Lien vers le fichier (Nuage)" },
    { id: "Bilan_par", type: "Text", label: "Bilan saisi par", auto: "Bilan_date" },
    { id: "Auteur", type: "Text", label: "Ajouté par", auto: true }
  ]},
  { id: "SuiviCreneaux", cols: [
    { id: "Suivi", type: "Ref:Suivis", label: "Suivi", visible: "Type" },
    { id: "Jour", type: "Text", label: "Jour" },
    { id: "Debut", type: "Text", label: "Début (hh:mm)" },
    { id: "Fin", type: "Text", label: "Fin (hh:mm)" }
  ]},
  { id: "Rencontres", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Date", type: "Date", label: "Date" },
    { id: "Type", type: "Choice", label: "Type", choices: "type_rencontre" },
    { id: "Presents_cases", type: "ChoiceList", label: "Présents", choices: "presents_reunion" },
    { id: "Presents", type: "Text", label: "Autres présents" },
    { id: "Preconisations", type: "ChoiceList", label: "Décisions et préconisations (cases)", choices: "preconisations_reunion" },
    { id: "Dit", type: "Text", label: "Ce qui a été dit" },
    { id: "Important", type: "Text", label: "À retenir (information importante)" },
    { id: "Decisions", type: "Text", label: "Décisions et préconisations" },
    { id: "Resume", type: "Text", label: "Résumé du bilan" },
    { id: "CR", type: "Attachments", label: "Compte rendu joint" },
    { id: "Auteur", type: "Text", label: "Noté par", auto: true }
  ]},
  { id: "Entretiens", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Date", type: "Date", label: "Date" },
    { id: "Type", type: "Choice", label: "Type", choices: "types_entretien" },
    { id: "Autre_eleve", type: "Ref:Eleves", label: "Autre élève concerné", visible: "Nom" },
    { id: "Note", type: "Text", label: "Ce qui a été dit" },
    { id: "Suites", type: "Text", label: "Suites données" },
    { id: "Role", type: "Choice", label: "Rôle de l'élève dans la situation", choices: "roles_conflit" },
    { id: "Suites_cases", type: "ChoiceList", label: "Suites données (cases)", choices: "suites_entretien" },
    { id: "Fiche", type: "Attachments", label: "Fiche de réflexion" },
    { id: "Auteur", type: "Text", label: "Noté par", auto: true }
  ]},
  { id: "Participants", cols: [
    { id: "Entretien", type: "Ref:Entretiens", label: "Entretien", visible: "Type" },
    { id: "Eleve", type: "Ref:Eleves", label: "Élève concerné", visible: "Nom" },
    { id: "Role", type: "Choice", label: "Rôle", choices: "roles_conflit" }
  ]},
  { id: "Classes", cols: [
    { id: "Classe", type: "Text", label: "Classe" },
    { id: "Enseignants", type: "Text", label: "Enseignant(s), séparés par ;" },
    { id: "ATSEM", type: "Text", label: "ATSEM, séparées par ;" },
    { id: "Emails", type: "Text", label: "Adresses mail des comptes Grist des enseignants, séparées par ;" }
  ]},
  { id: "Notes", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Date", type: "Date", label: "Date" },
    { id: "Texte", type: "Text", label: "Note" },
    { id: "Important", type: "Bool", label: "Important (toujours en premier)" },
    { id: "Auteur", type: "Text", label: "Noté par", auto: true }
  ]},
  { id: "Rappels", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève (facultatif)", visible: "Nom" },
    { id: "Texte", type: "Text", label: "À faire" },
    { id: "Echeance_type", type: "Choice", label: "Échéance : type", choices: "echeance_type" },
    { id: "Echeance", type: "Date", label: "Échéance (au plus tard le)" },
    { id: "Periode", type: "Text", label: "Période scolaire" },
    { id: "Responsable", type: "Text", label: "Responsable" },
    { id: "Suivi", type: "Ref:Suivis", label: "Suivi concerné", visible: "Type" },
    { id: "Source", type: "Text", label: "Lié à (réunion, entretien, MDPH)" },
    { id: "Note", type: "Text", label: "Note" },
    { id: "Repetition", type: "Choice", label: "Répétition", choices: "repetition" },
    { id: "Fait", type: "Bool", label: "Fait" },
    { id: "Date_fait", type: "Date", label: "Fait le" },
    { id: "Fait_par", type: "Text", label: "Fait par", auto: "Fait" },
    { id: "Auteur", type: "Text", label: "Noté par", auto: true }
  ]},
  { id: "AESH", cols: [
    { id: "Prenom", type: "Text", label: "Prénom" },
    { id: "Nom", type: "Text", label: "Nom" },
    { id: "Quotite", type: "Numeric", label: "Temps de travail (h/semaine)" },
    { id: "Note", type: "Text", label: "Note" }
  ]},
  { id: "Creneaux", cols: [
    { id: "AESH", type: "Ref:AESH", label: "AESH", visible: "Prenom" },
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Jour", type: "Choice", label: "Jour", choices: "jours" },
    { id: "Moment", type: "Text", label: "Moment (M1, M2, A1, A2)" },
    { id: "Semaine", type: "Text", label: "Semaine (vide = toutes, A ou B)" },
    { id: "Debut", type: "Text", label: "Début (hh:mm)" },
    { id: "Fin", type: "Text", label: "Fin (hh:mm)" },
    { id: "Note", type: "Text", label: "Note" }
  ]},
  { id: "MDPH", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Nature", type: "ChoiceList", label: "Nature de la notification", choices: "nature_mdph" },
    { id: "Date_notification", type: "Date", label: "Date de la notification" },
    { id: "Debut", type: "Date", label: "Début" },
    { id: "Fin", type: "Date", label: "Fin" },
    { id: "Fins_natures", type: "Text", label: "Valable jusqu'au, par décision" },
    { id: "Quotite_AESH", type: "Numeric", label: "Quotité AESH (h/semaine)" },
    { id: "Nom_AESH", type: "Text", label: "Nom de l'AESH" },
    { id: "AESH", type: "Ref:AESH", label: "AESH", visible: "Prenom" },
    { id: "Enseignant_referent", type: "Ref:Professionnels", label: "Enseignant référent", visible: "Nom" },
    { id: "Note", type: "Text", label: "Note" },
    { id: "Auteur", type: "Text", label: "Ouvert par", auto: true }
  ]},
  /* Aides et dispositifs (RASED, PPRE, PAP, APC, maintien, saut de classe…) : proposés en réunion puis suivis étape par étape, chaque étape datée. */
  { id: "Aides", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Aide", type: "Text", label: "Aide ou dispositif" },
    { id: "Etat", type: "Choice", label: "Étape", choices: "etats_aide" },
    { id: "Date_propose", type: "Date", label: "Proposé le" },
    { id: "Date_accepte", type: "Date", label: "Accepté le" },
    { id: "Date_en_place", type: "Date", label: "En place le" },
    { id: "Date_fin", type: "Date", label: "Terminé le" },
    { id: "Date_refus", type: "Date", label: "Refusé le" },
    { id: "Rencontre", type: "Ref:Rencontres", label: "Proposé lors de", visible: "Date" },
    { id: "Note", type: "Text", label: "Note" },
    { id: "Auteur", type: "Text", label: "Noté par", auto: true }
  ]},
  /* Documents du dossier MDPH (GEVA-Sco, PPS, notification) : fichier joint ou lien. */
  { id: "DocsMDPH", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Type", type: "Choice", label: "Document", choices: "types_doc_mdph" },
    { id: "Date", type: "Date", label: "Date" },
    { id: "Fichier", type: "Attachments", label: "Fichier" },
    { id: "Lien", type: "Text", label: "Lien (Nuage, ENT…)" },
    { id: "Note", type: "Text", label: "Note" },
    { id: "Auteur", type: "Text", label: "Ajouté par", auto: true }
  ]},
  { id: "PAI", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Date", type: "Date", label: "Date" },
    { id: "Renouvellement", type: "Date", label: "À renouveler le" },
    { id: "Motif", type: "ChoiceList", label: "Motif du PAI", choices: "motifs_pai" },
    { id: "Note", type: "Text", label: "Note" },
    { id: "Auteur", type: "Text", label: "Ouvert par", auto: true }
  ]},
  /* Protection de l'enfance : IP et signalements. Détails réservés au propriétaire (règles d'accès Grist, voir Réglages › Droits) ;
     seules les colonnes Eleve et Etat restent lisibles par l'équipe (repère discret « suivi en cours »). */
  { id: "Protection", cols: [
    { id: "Eleve", type: "Ref:Eleves", label: "Élève", visible: "Nom" },
    { id: "Etat", type: "Choice", label: "État", choices: "etats_protection" },
    { id: "Type", type: "Choice", label: "Nature", choices: "types_protection" },
    { id: "Date", type: "Date", label: "Rédigée le" },
    { id: "Fichier", type: "Attachments", label: "Fichier (IP ou signalement)" },
    { id: "Reponses", type: "Text", label: "Réponses des services de la CRIP" },
    { id: "Suivi_educatif", type: "Bool", label: "Suivi par des éducateurs" },
    { id: "Precisions", type: "Text", label: "Précisions" },
    { id: "Auteur", type: "Text", label: "Ouvert par", auto: true }
  ]},
  { id: "Propositions", cols: [
    { id: "Date", type: "Date", label: "Envoyée le" },
    { id: "Table", type: "Text", label: "Table concernée" },
    { id: "Ligne", type: "Int", label: "Ligne modifiée (0 = ajout)" },
    { id: "Valeurs", type: "Text", label: "Valeurs proposées (JSON)" },
    { id: "Message", type: "Text", label: "Message pour la direction" },
    { id: "Etat", type: "Text", label: "État (En attente, Validée, Refusée)" },
    { id: "Traite_le", type: "Date", label: "Traitée le" },
    { id: "Auteur", type: "Text", label: "Proposée par", auto: true }
  ]},
  { id: "Reglages", cols: [
    { id: "Cle", type: "Text", label: "Réglage" },
    { id: "Valeur", type: "Text", label: "Valeur" }
  ]}
];

// Valeurs de départ de la table Reglages (délais en mois). Modifiables ensuite.
const REGLAGES_DEFAUT = [
  ["alerte_mdph_mois", "6"],
  ["alerte_ess_mois", "12"],
  ["alerte_pai_mois", "2"],
  ["alerte_suivi_mois", "3"],
  ["archivage_mois", "12"],
  ["conflit_seuil", "3"],
  ["periode_P2", "11-02"],
  ["periode_P3", "01-04"],
  ["periode_P4", "03-08"],
  ["periode_P5", "05-03"],
  ["annee_fin", "07-04"],
  ["rappel_jours", "7"],
  ["rappel_modeles_entretien", "Revoir l'élève; Informer la famille; Vérifier que la réparation est faite; Faire le point avec l'enseignant"],
  ["rappel_modeles_mdph", "Préparer le dossier de renouvellement; Programmer l'ESS; Contacter l'enseignant référent"],
  ["rappel_modeles_reunion", "Envoyer le compte rendu à la famille; Programmer la prochaine {type}; Relancer la famille; Transmettre les décisions à l'équipe"],
  ["moments_aesh", "08:45-10:15; 10:30-11:45; 13:30-14:45; 15:00-16:15"],
  ["preconisations_reunion", "RASED; PPRE; PAP; Aide personnalisée (APC); Aménagements; Maintien; Dossier MDPH conseillé; Dossier MDPH en cours; Orthophoniste; Ergothérapeute; Psychomotricité; CMP; Médecin scolaire; Psychologue EN; PCO; Médecin de PMI; Stage de réussite; UPE2A; Saut de classe"],
  ["types_suivi", "Orthophoniste; Orthoptiste; Ergothérapeute; Psychomotricien; Psychologue; Neuropsychologue; CMP; CMPP; SESSAD; IME; ITEP / DITEP; UEMA / UEEA"],
  ["nature_mdph", "AESH individuelle; AESH mutualisée; AESH collective (ULIS); Matériel pédagogique adapté; ULIS; UEMA; UEEA; DAR; SESSAD; IME; ITEP / DITEP; IES / IEM; Transport; Autre"],
  ["presents_reunion", "Enseignant; Père; Mère; ATSEM; AESH; Orthophoniste; Psychomotricienne; Ergothérapeute; Psychologue; Enseignant référent; PREV"],
  ["presents_reunion_autres", "Psychomotricienne; Ergothérapeute; Psychologue; Enseignant référent; PREV"],
  ["preconisations_reunion_autres", "Psychologue EN; PCO; Médecin de PMI; Stage de réussite; UPE2A; Saut de classe"],
  ["alerte_aide_semaines", "4"],
  ["ess_gevasco_jours", "15"],
  ["ee_convocation_jours", "15"],
  ["preconisations_sans_suivi", "-"],
  ["troubles_autres", "-"],
  ["atsem_ecole", ""],
  ["presents_ee_ess", "Orthophoniste; Psychomotricienne; Ergothérapeute"],
  ["reunion_champs", ""],
  ["rappel_modeles_eleve", "Appeler la famille; Faire le point avec l'enseignant; Vérifier les aménagements en classe"],
  ["rappel_modeles_general", "Préparer le conseil des maîtres; Préparer le conseil de cycle; Relancer les dossiers en attente"],
  ["acces_par_classe", "1"],
  ["dispositifs", "ULIS"],
  ["enseignant_referent", "Patrick Durand"],
  ["jours_ecole", "Lundi; Mardi; Jeudi; Vendredi"],
  ["troubles", "Trouble développemental du langage (TDL); Trouble spécifique des apprentissages avec déficit en lecture; Trouble spécifique des apprentissages avec déficit de l'expression écrite; Trouble spécifique des apprentissages avec déficit du calcul; Trouble de l'écriture (lisibilité, lenteur); Trouble développemental de la coordination (TDC); Trouble du déficit de l'attention avec ou sans hyperactivité (TDAH); Trouble du spectre de l'autisme (TSA); Trouble de la communication sociale (pragmatique); Trouble des sons de la parole; Bégaiement (trouble de la fluence); Trouble des fonctions visuo-spatiales; Trouble de l'oralité alimentaire; Trouble du développement intellectuel (TDI)"],
  ["motifs_pai", "Asthme; Allergie alimentaire; Diabète; Épilepsie; Autre"],
  ["pai_rappel_debut", "07-01"],
  ["pai_rappel_fin", "09-15"],
  ["roles_conflit", "Agresseur; Victime; Témoin actif; Témoin passif"],
  ["suites_entretien", "Réparation; Excuse; Informations famille; Fiche de réflexion"],
  ["rappel_modeles", "Relancer la famille pour le suivi {type}; Téléphoner à {pro}; Demander un compte rendu à {pro}"]
];

// Retouches de colonnes déjà installées : appliquées une seule fois, seulement si l'ancien réglage est encore là.
const MIGRATIONS = [
  { table: "Suivis", col: "Etat", si: "Demandé", choices: "etat_suivi" },
  { table: "Parcours", col: "Orientation_proposee", si: "SEGPA", sans: "UEMA", choices: "orientation" }
];

/* Listes de réglages reprises de Boussole élève 1.7.0 : remplacées dans un document existant seulement si elles sont encore exactement l'ancienne liste de départ (une liste modifiée par l'équipe n'est jamais touchée). */
const REGLAGES_A_REPRENDRE = [
  { cle: "nature_mdph", ancien: "AESH individuelle; AESH mutualisée; Matériel pédagogique adapté; ULIS; SESSAD; ITEP; Transport; Autre" },
  { cle: "types_suivi", ancien: "Orthophoniste; Orthoptiste; Ergothérapeute; Psychomotricien; Psychologue; Neuropsychologue; CMP; CMPP; SESSAD" }
];

/* Protection réelle par classe (0.51) : chaque table du widget reçoit une colonne calculée « Lecteurs ».
   Eleves : adresses mail (Classes.Emails) des enseignants de la classe et du dispositif de l'élève.
   Tables d'un élève : les lecteurs de cet élève. Tables communes (et rappels sans élève) : « * » = tout le monde.
   Une seule règle d'accès Grist (Réglages › L'école › Accès des enseignants) s'appuie dessus. Le widget n'écrit jamais cette colonne. */
const FORMULE_LECTEURS_ELEVE = [
  "noms = [x.strip().lower() for x in ($Classe, $Dispositif) if x]",
  "mails = set()",
  "for c in Classes.all:",
  "  if (c.Classe or '').strip().lower() in noms:",
  "    for m in (c.Emails or '').replace(',', ';').split(';'):",
  "      if m.strip():",
  "        mails.add(m.strip().lower())",
  "return ' '.join(sorted(mails))"
].join("\n");
for (const t of SCHEMA) {
  const ref = t.cols.find(c => c.id === "Eleve"), suivi = t.cols.find(c => c.id === "Suivi");
  const f = t.id === "Eleves" ? FORMULE_LECTEURS_ELEVE
    : ref ? '$Eleve.Lecteurs if $Eleve else "*"'
    : suivi ? '$Suivi.Eleve.Lecteurs if $Suivi and $Suivi.Eleve else "*"'
    : '"*"';
  t.cols.push({ id: "Lecteurs", type: "Text", label: "Lecteurs (accès par classe, calculé)", formule: f });
}
