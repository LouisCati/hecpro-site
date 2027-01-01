# Site HEC Pro

Site vitrine de [hecpro.ch](https://www.hecpro.ch), en HTML statique. Il remplace les pages publiques de Podia. Les achats, les comptes et les cours restent sur Podia : chaque bouton d'achat y envoie l'étudiant.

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

## Basculer hecpro.ch vers ce site

L'ordre compte. Si le domaine bascule avant l'étape 2, les boutons d'achat ne mènent plus à Podia.

1. Dans Podia, remplace le domaine `www.hecpro.ch` par un sous-domaine, par exemple `app.hecpro.ch` (CNAME vers `sites.podia.com`).
2. Dans `config.json`, mets `"boutiqueUrl": "https://app.hecpro.ch"`, puis lance `node build.mjs`. Les anciennes adresses de connexion, de panier et d'achat redirigent alors toutes seules vers Podia.
3. Vérifie un achat de bout en bout.
4. Fais pointer `www.hecpro.ch` vers le nouvel hébergeur. Pour GitHub Pages, renseigne aussi `domaineGithubPages` dans `config.json`.
5. Adapte `hebergeur` dans `config.json` : ce nom apparaît dans la politique de confidentialité.

Les liens vers hecpro.ch dans les emails déjà envoyés par Podia peuvent cesser de fonctionner après l'étape 1.

## À ne jamais mettre dans ce dépôt

Les cours, fiches, examens et corrections vendus. Seules deux pages d'une fiche servent d'aperçu.
