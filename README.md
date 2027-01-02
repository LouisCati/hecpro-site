# Site HEC Pro

Site vitrine de [hecpro.ch](https://www.hecpro.ch), en HTML statique. Il remplace les pages publiques de Podia. La connexion et les cours passent par l'espace étudiant. Les achats restent sur Podia jusqu'au branchement de Stripe.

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

## Passer de Podia à l'espace étudiant

L'espace étudiant est à l'adresse `/espace/`. Cette page ne contient aucun cours : tout vient du serveur, après connexion et vérification de l'achat.

Tant que `espaceActif` vaut `false` dans `config.json`, les boutons d'achat mènent à Podia. La connexion passe par notre espace dès que `connexionInterne` vaut `true`. Pour basculer :

1. Ajoute les clés Stripe et Resend dans Supabase (Edge Functions, Secrets) : `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`. Les codes partent de `connexion@hecpro.ch` : vérifie ce domaine dans un compte Resend réservé à HEC Pro. `EMAIL_EXPEDITEUR` permet de choisir une autre adresse hecpro.ch.
2. Fais un achat test et vérifie que le cours s'ouvre.
3. Donne l'accès aux étudiants qui ont déjà acheté sur Podia.
4. Mets `"espaceActif": true`, lance `node build.mjs` et publie.
5. Fais pointer `www.hecpro.ch` vers ce site, puis renseigne `domaineGithubPages` et `hebergeur` dans `config.json`.

Les anciennes adresses de Podia (connexion, panier, produits, achat) redirigent alors vers le nouveau site.

## Protection des cours

- Code à 6 chiffres valable dix minutes, cinq essais, une seule utilisation.
- Trois appareils au maximum par compte. Un quatrième ferme le plus ancien.
- Chaque page est vérifiée, chiffrée avec la session, puis affichée avec l'email de l'étudiant et la date.
- Pas de téléchargement, d'impression, de copie ni de clic droit. 60 pages par minute et 900 par jour au maximum.

Aucun site ne peut empêcher une photo de l'écran. Le nom affiché sur chaque page permet d'en retrouver l'origine.

## À ne jamais mettre dans ce dépôt

Les cours, fiches, examens et corrections vendus. Seules deux pages d'une fiche servent d'aperçu.
