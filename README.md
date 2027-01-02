# Site HEC Pro

Site de HEC Pro, en HTML statique. La commande, la connexion et les cours passent par l'espace étudiant, dans `/espace/`.

## Modifier le site

| Je veux changer | Fichier |
| --- | --- |
| Un prix, une promo, le numéro WhatsApp, les sponsors, l'offre gratuite | `config.json` |
| Un texte, une question de la FAQ, un avis, les CGV | `src/contenu.mjs` |
| Les couleurs, la mise en page | `src/style.css` |

Ensuite :

```
node build.mjs
```

Le site complet est régénéré dans `docs/`. Il n'y a rien à installer à part Node 18 ou plus récent. Ne modifie pas `docs/` à la main, tout y est écrasé à chaque génération.

## Mettre en ligne

**GitHub Pages** : Settings, Pages, Deploy from a branch, branche `main`, dossier `/docs`. Avec un compte GitHub gratuit, le dépôt doit être public.

**Vercel ou Netlify** : importe le dépôt. Les réglages sont déjà dans `vercel.json` et `netlify.toml`. Le dépôt peut rester privé.

**Autre hébergeur** : envoie le contenu de `docs/` par FTP. Les liens sont relatifs, le site fonctionne aussi dans un sous-dossier.

## L'espace étudiant

La page `/espace/` ne contient aucun cours : tout vient du serveur, après connexion et vérification de l'achat.

Pour ouvrir les ventes :

1. Ajoute les clés Stripe et Resend dans Supabase (Edge Functions, Secrets) : `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`. Les codes de connexion partent de `connexion@hecpro.ch` : vérifie ce domaine dans un compte Resend réservé à HEC Pro. `EMAIL_EXPEDITEUR` permet de choisir une autre adresse hecpro.ch.
2. Fais un achat test et vérifie que le cours s'ouvre. Sans clé Stripe, la page de commande propose de commander sur WhatsApp.
3. Donne l'accès aux étudiants qui ont déjà acheté.
4. Fais pointer ton domaine vers ce site, puis renseigne `siteUrl`, `domaineGithubPages` et `hebergeur` dans `config.json`. Tant que `siteUrl` est une adresse github.io, les moteurs de recherche n'indexent pas le site.

### Connexion

- L'étudiant reste connecté : la session se prolonge toute seule (`renouveler` dans `src/espace/espace.js`). Seules une déconnexion volontaire, trois appareils plus récents ou une session supprimée côté serveur la ferment. Une panne ou une coupure ne déconnecte pas.
- L'email de connexion contient un code et un bouton (`#/entrer/<email>/<code>`), valables dix minutes et une seule fois.

### Progression

- Le vu (`data-vu`) est rouge tant que la leçon reste à faire et vert dès qu'elle est terminée. Il est le même en haut, en bas et dans les listes.
- La figure de chaque matière se dessine à mesure que l'étudiant termine ses leçons (`trace` et `feter` dans `src/espace/espace.js`).
- La page d'accueil montre les jours étudiés de la semaine, la série de jours et six étapes. Le serveur les calcule (fonction SQL `ep_rythme`), à l'heure suisse.
- Un quiz terminé envoie son pourcentage. Seul le meilleur est gardé (table `ep_resultats`). Refaire ses seules erreurs ne compte pas.

## Codes de réduction

Les codes sont dans la table `ep_reductions` de Supabase : pourcentage, produits, nombre de personnes, date de fin. `actif` à `false` ferme un code. Un code à 100 % ouvre le pack sans paiement. N'écris jamais un code dans ce dépôt, il est public.

## Protection des cours

- Code à 6 chiffres valable dix minutes, cinq essais, une seule utilisation.
- Trois appareils au maximum par compte. Un quatrième ferme le plus ancien.
- Chaque page est vérifiée, chiffrée avec la session, puis affichée avec l'email de l'étudiant en petit, en bas de page, et une marque presque invisible qui ressort en forçant le contraste.
- La page se masque quand on appuie sur une touche de capture ou quand une autre fenêtre passe devant. Le navigateur refuse d'exporter les pages dessinées.
- Pas de téléchargement, d'impression, de copie ni de clic droit. 60 pages par minute et 900 par jour au maximum.

Aucun site ne peut empêcher une capture sur téléphone ni une photo de l'écran. La marque permet d'en retrouver l'origine.

## À ne jamais mettre dans ce dépôt

Les cours, fiches, examens et corrections vendus. Seules deux pages d'une fiche servent d'aperçu.
