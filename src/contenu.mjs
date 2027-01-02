// Tous les textes du site. Modifie ici, puis lance : node build.mjs

export const matieres = [
  {
    slug: 'mathematiques', nom: 'Mathématiques I', prix: 99, lecons: 98,
    accroche: 'Comprends les méthodes au lieu d’appliquer des formules sans savoir pourquoi elles fonctionnent.',
    desc: 'Maîtrise les formules, comprends les raisonnements et entraîne-toi à résoudre les exercices avec méthode. Une préparation structurée pour gagner en rapidité, en précision et en confiance le jour de l’examen.',
    points: ['Comprendre les notions clés et la logique derrière les méthodes', 'Maîtriser les raisonnements et techniques indispensables', 'S’entraîner sur des exercices proches du niveau attendu à l’examen'],
    contenu: ['Guide du semestre', 'Guide orienté examen', 'Fiches d’apprentissage', 'Résumés', 'QCM', 'Exercices', 'Anciens examens', 'Corrections vidéo par un assistant du cours'],
  },
  {
    slug: 'statistiques-i', nom: 'Statistiques I', prix: 99, lecons: 56,
    accroche: 'Comprends ce que tu fais en statistiques au lieu d’appliquer des formules et des commandes R sans vraiment savoir pourquoi.',
    desc: 'Des probabilités aux tests statistiques, comprends la logique derrière chaque calcul et apprends à identifier la bonne méthode. Évite les erreurs classiques et développe les automatismes nécessaires pour l’examen.',
    points: ['Comprendre l’intuition derrière les méthodes et savoir quand les utiliser', 'Maîtriser R avec des guides et une documentation pensés pour le cours', 'S’entraîner sur des exercices et anciens examens pour voir le niveau réellement attendu'],
    contenu: ['Guide du semestre', 'Guide orienté examen', 'Résumés', 'QCM', 'Exercices', 'Anciens examens', 'Guides et documentation R', 'Corrections vidéo par un assistant du cours'],
  },
  {
    slug: 'microeconomie', nom: 'Microéconomie', prix: 79, lecons: 50,
    accroche: 'Comprends la logique derrière les modèles au lieu d’apprendre des graphiques et des formules par cœur.',
    desc: 'Des choix du consommateur au fonctionnement des marchés, comprends les intuitions économiques, maîtrise les graphiques et apprends à interpréter chaque résultat.',
    points: ['Comprendre les choix des consommateurs, des entreprises et le fonctionnement des marchés', 'Maîtriser les graphiques, raisonnements et méthodes essentielles', 'S’entraîner sur des exercices et anciens examens avec des corrections vidéo pour voir le raisonnement attendu'],
    contenu: ['Guide du semestre', 'Guide orienté examen', 'Résumés', 'QCM', 'Exercices', 'Anciens examens', 'Corrections vidéo par un assistant du cours'],
  },
  {
    slug: 'comptabilite', nom: 'Comptabilité financière', prix: 99, lecons: 27,
    accroche: 'Comprends la logique derrière les écritures et arrête d’appliquer des mécanismes sans savoir pourquoi.',
    desc: 'Maîtrise la logique comptable, des écritures aux états financiers, sans te perdre dans les détails. Des explications structurées et une préparation orientée pratique.',
    points: ['Comprendre les bilans, comptes de résultat et flux', 'S’entraîner sur des QCM et exercices ciblés', 'Se préparer avec les anciens examens'],
    contenu: ['Guide du semestre', 'Guide orienté examen', 'Résumés', 'QCM', 'Exercices', 'Anciens examens'],
  },
  {
    slug: 'informatique', nom: 'Informatique', prix: 79, lecons: 31,
    accroche: 'Comprends enfin la logique des bases de données et des requêtes, au lieu d’enchaîner du SQL sans vraiment savoir pourquoi ça fonctionne.',
    desc: 'Maîtrise les bases de données, les requêtes SQL et les concepts informatiques essentiels. Passe de la théorie à la pratique et gagne en autonomie face aux exercices.',
    points: ['Comprendre la logique des bases de données et des requêtes SQL', 'Maîtriser les jointures, filtres et commandes essentielles', 'S’entraîner sur des exercices proches de ce qui est demandé en cours et à l’examen'],
    contenu: ['Guide du semestre', 'Guide orienté examen', 'Résumés', 'QCM', 'Exercices', 'Anciens examens'],
  },
  {
    slug: 'management', nom: 'Management', prix: 79, lecons: 22,
    accroche: 'Comprends les concepts de management au lieu de simplement retenir des définitions.',
    desc: 'Retrouve les théories essentielles, comprends leurs applications et entraîne-toi à distinguer les bonnes réponses des pièges classiques.',
    points: ['Comprendre les modèles et les idées clés du cours', 'Relier la théorie à des situations concrètes', 'S’entraîner sur les raisonnements et questions attendus à l’examen'],
    contenu: ['Guide du semestre', 'Guide orienté examen', 'Résumés', 'QCM', 'Exercices', 'Anciens examens'],
  },
  {
    slug: 'durabilite-a', nom: 'Durabilité', prix: 79, lecons: 26,
    accroche: 'Comprends les grands enjeux de durabilité sans te perdre dans une accumulation de concepts, modèles et notions.',
    desc: 'Une vision claire et structurée des enjeux de la durabilité, des limites planétaires et des concepts fondamentaux du cours. Identifie ce qu’il faut réellement maîtriser.',
    points: ['Comprendre les liens entre les différents thèmes du cours et les ateliers', 'Structurer les concepts pour retenir ce qui compte vraiment', 'Se préparer avec des QCM, exercices et anciens examens'],
    contenu: ['Guide du semestre', 'Résumés', 'QCM', 'Anciens examens'],
  },
];

// [fonction, dans Découverte, dans Elite]
// Contenu du Pack Découverte : [titre, ce qu'on y trouve, pages]
export const packDecouverte = [
  ['La vie à la HEC, rentrée 2026-2027', 'Fonctionnement du Bachelor, crédits, sessions, campus, associations et méthode de travail', 25],
  ['Mathématiques I', 'Contexte, attentes et fiches, des dérivées aux mathématiques financières', 430],
  ['Statistiques I', 'Contexte, attentes, fiches de chaque cours et guide R', 123],
  ['Microéconomie', 'Contexte, attentes et fiches de chaque cours', 117],
  ['Comptabilité financière', 'Contexte, attentes et fiches de chaque cours', 131],
  ['Informatique', 'Contexte, attentes et fiches de chaque cours', 122],
  ['Management', 'Contexte, attentes et fiches de chaque cours', 96],
  ['Durabilité', 'Les fiches de tous les modules', 63],
];

export const comparatif = [
  ['La vie à la HEC, le guide de la rentrée', true, true],
  ['Un guide par matière : contexte, fonctionnement et attentes', true, true],
  ['Des fiches d’explication pour chaque cours', true, true],
  ['Une progression claire, semaine après semaine', true, true],
  ['Guides de révision orientés examen', false, true],
  ['Fiches de synthèse complètes', false, true],
  ['Des centaines de QCM d’entraînement', false, true],
  ['Exercices corrigés', false, true],
  ['Anciens examens', false, true],
  ['Corrections vidéo par des assistants du cours', false, true],
];

export const avis = [
  ['Léo', 'Étudiant en 1re année HEC', 'Franchement, ça m’a évité de partir dans tous les sens. J’avais pas mal de retard en décembre et HECPro m’a permis de voir directement quoi prioriser pour les examens. Je recommande.'],
  ['Fab', 'Redoublant en 1re année HEC', 'Au début j’hésitais un peu à prendre HECPro, surtout pour le prix. Mais en vrai, ça m’a bien aidé. J’étais beaucoup moins perdu dans mes révisions, je savais mieux quoi bosser et les QCM/corrections m’ont permis de bien m’entraîner. Clairement, ça m’a fait gagner du temps.💪'],
  ['Emma', 'Étudiante en 1re année HEC', 'Les supports sont clairs et vont droit au but. Pas besoin de passer des heures à chercher quoi réviser, tout est beaucoup plus structuré.'],
  ['Manon', 'Étudiante en 1re année HEC', 'Honnêtement, je n’étais pas sûre que ça vaille vraiment le coup au début. Je pensais pouvoir gérer seule avec les slides et les anciens résumés. Mais avec le retard qui s’accumulait, je commençais vraiment à galérer. J’ai pris le pack juste avant les révisions et ça m’a surtout évité de perdre du temps à chercher quoi travailler.'],
  ['Nathan', 'Étudiant en 1re année HEC', 'Ce que j’ai bien aimé au 1er semestre, c’est que ce n’est pas juste des résumés. Tu as aussi des QCM, des conseils et une vraie méthode pour bosser plus intelligemment. J’ai aussi bcp aimé les vidéos ! 😄'],
  ['Christopher', 'Étudiant en 1re année HEC', 'J’ai beaucoup aimé travailler avec HECPro, ça m’a fait gagner énormément de temps. Les résumés étaient précis et reprenaient bien l’ensemble du cours. Ça m’a aussi permis de mieux structurer mes révisions et de savoir quoi travailler en priorité. L’équipe a toujours été très réactive quand j’avais une question. Si HECPro est disponible pour les prochaines années, je le reprendrai sans hésiter.'],
];

export const faq = [
  ['Quel pack est fait pour moi ?', 'Si tu viens de commencer HEC et que tu veux surtout comprendre tes cours, prendre tes repères et arrêter d’avancer dans le flou, le Pack Découverte est fait pour ça. Si tu veux aller plus loin et disposer de tout le matériel pour travailler la matière jusqu’aux examens, le Pack Elite regroupe l’expérience HECPro complète.'],
  ['Qu’est-ce que je reçois concrètement avec le Pack Découverte ?', 'Tu retrouves les 7 matières du premier semestre, chacune avec un guide pour comprendre la matière, son fonctionnement et ses attentes, puis des fiches qui reprennent les cours au fil du semestre. Tu sors du cours, tu ouvres HECPro et tu remets rapidement les choses au clair.'],
  ['Et qu’est-ce que le Pack Elite apporte en plus ?', 'Le Pack Elite contient tout le Pack Découverte, puis ajoute les ressources pensées pour aller chercher les résultats : résumés, QCM, exercices, anciens examens, corrections vidéo d’examens par des assistants et guides ciblés examen. Tu ne repars pas de zéro au moment des révisions.'],
  ['Je comprends déjà plutôt bien mes cours. HECPro peut quand même m’être utile ?', 'Oui. Même si tu comprends déjà bien tes cours, tu peux gagner énormément de temps en évitant de chercher, trier, résumer et reconstruire toi-même tout ce dont tu as besoin. L’essentiel est déjà structuré et tu te concentres directement sur ce qui compte.'],
  ['Pourquoi commencer maintenant plutôt qu’attendre les examens ?', 'Parce que les révisions sont beaucoup plus simples lorsque tu n’as pas un semestre entier à reconstruire. Utiliser HECPro tôt te permet de comprendre au fur et à mesure, de garder une vision claire des matières et d’arriver à la période d’examens avec des bases déjà solides.'],
  ['HECPro remplace les cours ?', 'Non, et ce n’est pas le but. Tu suis le cours, puis tu disposes d’un support clair pour comprendre, remettre les notions dans l’ordre et savoir ce qu’il faut réellement retenir et maîtriser.'],
  ['J’ai déjà des résumés et les documents des profs. Quelle différence ?', 'Les documents du cours contiennent la matière. HECPro est construit pour te permettre de l’utiliser efficacement. Les contenus sont organisés pour comprendre les notions, gagner du temps et, avec Elite, passer progressivement de la compréhension à l’entraînement puis aux examens.'],
  ['Est-ce que tout est vraiment adapté à HEC Lausanne ?', 'Oui. HECPro est construit autour des 7 matières du premier semestre de première année à HEC Lausanne. Ce n’est pas une plateforme généraliste : les supports suivent les matières, les contenus et les exigences auxquelles tu es réellement confronté.'],
  ['Quand est-ce que j’ai accès au contenu ?', 'Dès ton achat, tu accèdes à ton espace HECPro et aux ressources comprises dans ton pack. Tu peux commencer immédiatement.'],
  ['Et si HECPro ne me correspond pas ?', 'Tu as 24 heures pour découvrir HECPro. Si le contenu ne te convient pas, tu peux demander ton remboursement selon les conditions prévues.'],
];

export const coachingPoints = [
  ['Débloquer un cours', 'Reprendre une notion jusqu’à ce qu’elle devienne logique.'],
  ['Comprendre un exercice', 'Voir le raisonnement, pas seulement la réponse.'],
  ['Préparer un examen', 'Cibler ce qui peut vraiment te faire gagner des points.'],
  ['Gagner du temps', 'Une heure ciblée plutôt que plusieurs heures à tourner en rond.'],
];

export const cgv = [
  ['Champ d’application', ['Les présentes Conditions Générales de Vente (CGV) régissent l’ensemble des achats effectués sur la plateforme hecpro.ch, exploitée par HEC Pro. Elles s’appliquent à tous les produits digitaux proposés (cours en ligne, anciens examens, résumés et autres documents pédagogiques).', 'En validant sa commande, l’utilisateur reconnaît avoir lu, compris et accepté les présentes CGV.']],
  ['Produits et services', ['HEC Pro met à disposition des contenus digitaux exclusivement réservés aux étudiants de la Faculté des HEC de l’Université de Lausanne. Les produits sont livrés sous forme électronique, par accès immédiat après paiement.']],
  ['Prix', ['Les prix sont indiqués en francs suisses (CHF), toutes taxes comprises. HEC Pro se réserve le droit de modifier ses tarifs à tout moment. Toutefois, les prix appliqués sont ceux en vigueur au moment de la commande.']],
  ['Modalités de paiement', ['Les paiements sont acceptés via :', ['Stripe (cartes bancaires)', 'PayPal', 'Twint (uniquement sur accord préalable par échange d’email)'], 'La commande est considérée comme définitive dès confirmation du paiement.']],
  ['Livraison des produits digitaux', ['L’accès aux contenus est fourni immédiatement après la validation du paiement. Aucun envoi physique n’a lieu.']],
  ['Garantie « satisfait ou remboursé »', ['L’utilisateur qui n’est pas satisfait du contenu peut demander son remboursement dans les 24 heures suivant l’achat, en contactant HEC Pro par écrit. Le remboursement entraîne la suppression de l’accès aux contenus.']],
  ['Propriété intellectuelle et usage strictement personnel', ['Tous les contenus vendus par HEC Pro sont protégés par le droit d’auteur. Il est strictement interdit de :', ['copier, reproduire, partager ou revendre les produits', 'transmettre l’accès ou les documents à des tiers'], 'Toute violation de cette clause entraîne automatiquement une pénalité contractuelle de CHF 1’000.– (mille francs suisses), sans préjudice de poursuites civiles ou pénales.']],
  ['Responsabilité', ['HEC Pro s’efforce d’assurer la qualité et la fiabilité des documents proposés. Toutefois, aucune garantie n’est donnée quant à la réussite académique de l’utilisateur, ni quant à l’exactitude absolue des informations contenues dans les documents.']],
  ['Protection des données personnelles', ['Les données collectées sont utilisées pour la gestion des commandes et l’accès aux produits. Leur traitement, y compris par les prestataires de paiement et d’hébergement, est décrit dans la politique de confidentialité.']],
  ['Droit applicable et juridiction compétente', ['Les présentes CGV sont régies par le droit suisse. Tout litige est soumis à la compétence des tribunaux du canton de Neuchâtel, Suisse. Les fors impératifs prévus par la loi en faveur des consommateurs sont réservés.']],
];

export const confidentialite = (c) => [
  ['Qui traite tes données', [`HEC Pro exploite ce site et décide de la manière dont tes données sont utilisées. Pour toute question, écris-nous sur WhatsApp au ${c.whatsapp.affichage}${c.exploitant.email ? ` ou à ${c.exploitant.email}` : ''}.`]],
  ['Ce que ce site collecte', ['Ce site vitrine n’utilise ni cookie, ni outil de mesure d’audience, ni publicité. Les polices, les images et la vidéo sont servies par le site lui-même.', `Le site est hébergé par ${c.hebergeur}. Comme tout hébergeur, il enregistre des données techniques de connexion, notamment ton adresse IP, pour faire fonctionner et sécuriser le service.`]],
  c.espaceActif
    ? ['Quand tu achètes ou ouvres un compte', ['Le paiement est traité par Stripe. HEC Pro ne voit pas ton numéro de carte. Ton compte, tes achats et ta progression sont enregistrés chez Supabase, dans un centre de données à Zurich. Resend envoie les emails avec ton code de connexion.', 'Chaque page de cours affiche ton adresse email. Nous enregistrons les pages ouvertes, avec l’heure, et les appareils connectés, trois au maximum, pour repérer les partages de compte et les copies en masse.']]
    : c.connexionInterne
    ? ['Quand tu achètes ou ouvres un compte', ['Les achats se font sur notre boutique, fournie par Podia, qui place des cookies nécessaires au panier. Le paiement est traité par Stripe ou PayPal. HEC Pro ne voit pas ton numéro de carte.', 'Ton compte étudiant, tes accès et ta progression sont enregistrés chez Supabase, dans un centre de données à Zurich. Resend envoie les emails avec ton code de connexion.', 'Chaque page de cours affiche ton adresse email. Nous enregistrons les pages ouvertes, avec l’heure, et les appareils connectés, trois au maximum, pour repérer les partages de compte et les copies en masse.']]
    : ['Quand tu achètes ou ouvres un compte', ['Les achats, les comptes et l’accès aux cours se font sur notre boutique, fournie par Podia. Les données traitées sont ton adresse email, ton nom, tes achats et ton utilisation des cours. Podia place des cookies nécessaires au panier et à la connexion.', 'Le paiement est traité par Stripe ou PayPal. HEC Pro ne voit pas ton numéro de carte.']],
  ['Quand tu t’inscris aux nouvelles', ['Le formulaire « Reste informé » enregistre ton adresse email et la date, chez Supabase à Zurich, pour t’envoyer les nouveautés et les offres HEC Pro. Une empreinte de ton adresse IP sert à bloquer les robots. Tu peux te désinscrire à tout moment en nous écrivant.']],
  ['Quand tu nous écris', ['Si tu nous contactes sur WhatsApp, service de Meta, nous recevons ton numéro, ton nom de profil et le contenu de tes messages. Nous les utilisons pour te répondre et organiser ton coaching ou ton accès.']],
  ['Pourquoi nous utilisons ces données', [['Traiter ta commande et te donner accès aux contenus', 'Répondre à tes questions et organiser le coaching', 'Respecter nos obligations légales, notamment comptables']]],
  ['Prestataires et transfert à l’étranger', ['Tes données ne sont pas vendues. Elles sont transmises aux prestataires cités plus haut dans la mesure nécessaire au service. Ces prestataires peuvent les traiter hors de Suisse, notamment aux États-Unis et dans l’Union européenne.']],
  ['Tes droits', ['Tu peux demander à consulter tes données, à les faire corriger ou supprimer, et à en recevoir une copie. Tu peux aussi t’adresser au Préposé fédéral à la protection des données et à la transparence (PFPDT).']],
];
