/* Crée le formulaire « Boussole élève : signaler une erreur, proposer une idée » dans TON compte Google.
   Mode d'emploi : voir en bas de ce fichier. */

function creerFormulaire() {
  var f = FormApp.create('Boussole élève : signaler une erreur, proposer une idée');
  f.setDescription('Tu as repéré une information à corriger (coordonnées, délai, procédure) ou tu as une idée pour améliorer Boussole élève ? Écris-le ici, merci !\n\n' +
    'N’écris aucun prénom ni nom d’élève, ni aucune information sur la situation d’un enfant.\n' +
    'Ce formulaire n’est pas un canal de signalement : si un enfant est en danger, appelle le 119 ou fais une information préoccupante.');
  // Réglages facultatifs : certains ne sont pas disponibles sur un compte Gmail personnel, on les essaie un par un.
  [function () { f.setCollectEmail(false); },
   function () { f.setRequireLogin(false); },
   function () { f.setLimitOneResponsePerUser(false); },
   function () { f.setAllowResponseEdits(false); },
   function () { f.setShowLinkToRespondAgain(false); },
   function () { f.setConfirmationMessage('Merci ! Ton message est bien arrivé.'); }
  ].forEach(function (reglage) { try { reglage(); } catch (e) { Logger.log('Réglage ignoré : ' + e.message); } });

  f.addMultipleChoiceItem()
    .setTitle('Ton message est…')
    .setChoiceValues(['Une information à corriger ou qui a changé', 'Une idée', 'Un problème dans l’outil', 'Une question'])
    .setRequired(true);

  f.addTextItem()
    .setTitle('Où ça se trouve ? (onglet, fiche, contact…)')
    .setRequired(false);

  f.addParagraphTextItem()
    .setTitle('Ton message')
    .setHelpText('Si tu peux, indique la source (lien, courrier, site officiel). N’écris aucun prénom ni nom d’élève.')
    .setRequired(true);

  var version = f.addTextItem()
    .setTitle('Version de l’outil (déjà remplie si tu viens de l’outil)')
    .setRequired(false);

  f.addTextItem()
    .setTitle('Ton adresse e-mail, si tu veux une réponse (facultatif)')
    .setRequired(false);

  // Te prévient par e-mail à chaque message (l'adresse n'est écrite nulle part dans le code).
  ScriptApp.newTrigger('avertir').forForm(f).onFormSubmit().create();

  // Lien prérempli : l'outil remplace XVERSIONX par sa version.
  var lienPrerempli = f.createResponse()
    .withItemResponse(version.createResponse('XVERSIONX'))
    .toPrefilledUrl();

  Logger.log('=== À ENVOYER À CLAUDE (lien prérempli) ===');
  Logger.log(lienPrerempli);
  Logger.log('=== Lien du formulaire (à partager si besoin) ===');
  Logger.log(f.getPublishedUrl());
  Logger.log('=== Tes réponses (pour toi) ===');
  Logger.log(f.getEditUrl());
}

function avertir(e) {
  var reponses = e.response.getItemResponses(), adresse = '';
  var texte = reponses.map(function (r) {
    var rep = String(r.getResponse());
    if (/adresse e-mail/i.test(r.getItem().getTitle()) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rep.trim())) adresse = rep.trim();
    return r.getItem().getTitle() + ' :\n' + rep;
  }).join('\n\n');
  var options = adresse ? { replyTo: adresse } : {};
  if (adresse) texte = '↩ Tu peux répondre directement à ce message (adresse : ' + adresse + ').\n\n' + texte;
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Boussole élève : nouveau message', texte, options);
}

/* MODE D'EMPLOI
   1. Va sur https://script.google.com, connecte-toi avec ton compte Google, « Nouveau projet ».
   2. Efface le code d'exemple, colle tout ce fichier, clique sur l'icône disquette (Enregistrer).
   3. En haut, choisis la fonction « creerFormulaire » puis clique sur « Exécuter ».
   4. Google demande une autorisation (Formulaires, Gmail pour t'envoyer les alertes) : « Examiner les autorisations »,
      choisis ton compte, « Paramètres avancés » puis « Accéder à… (non sécurisé) » : c'est ton propre script. Autorise.
   5. Clique de nouveau sur « Exécuter » si l'exécution s'est arrêtée à l'autorisation.
   6. Ouvre « Journal d'exécution » (en bas) : copie la ligne sous « À ENVOYER À CLAUDE » et envoie-la-moi.
   Ne lance « creerFormulaire » qu'une seule fois : chaque exécution crée un nouveau formulaire.
*/
