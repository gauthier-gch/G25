# G25 🎉

Site d'organisation du weekend des 25 ans — du vendredi 21 au dimanche 23 mai.

Stack : Vite + React, authentification Firebase (Google ou email + mot de passe), hébergement GitHub Pages.
Une fois connecté sur un appareil, la session est conservée : pas besoin de se reconnecter.

Pensé pour le téléphone : barre d'onglets en bas de l'écran, compte à rebours sur l'accueil,
et le site peut être ajouté à l'écran d'accueil (Safari : Partager → « Sur l'écran d'accueil »)
pour s'ouvrir comme une appli.

> Les liens ouverts depuis WhatsApp / Instagram s'affichent dans leur navigateur intégré,
> où Google refuse la connexion : le site affiche alors un message pour l'ouvrir dans Safari/Chrome
> (la connexion par email fonctionne partout).

## Mise en place (une seule fois)

1. Crée un projet sur https://console.firebase.google.com
2. **Authentication > Sign-in method** : active **Google** et **Adresse e-mail/Mot de passe**
3. **Paramètres du projet > Vos applications** : ajoute une application **Web**, puis copie la config
4. **Firestore Database** : clique sur **Créer une base de données** (mode production, région `eur3`),
   puis dans l'onglet **Règles**, colle :
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid} {
         allow read: if request.auth != null;
         allow write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```
   (sert à stocker la photo de profil et les réponses aux questionnaires)
5. `cp .env.example .env.local` et remplis les valeurs
6. `npm install`

## Google Sheet (optionnel)

Les réponses aux questionnaires sont enregistrées dans Firestore (`users/{uid}`) et recopiées dans
[le Google Sheet](https://docs.google.com/spreadsheets/d/1YEIkC_48MH-5UkYVxJR0-Sf9fByBmZU7EN3FLHHU33E/edit) :
onglet **FORM1** pour « T'es là ? », **FORM2** pour « T'es qui toi ? » (une ligne par personne,
mise à jour à chaque modification, retrouvée grâce à la colonne `UID`).

1. Dans le Google Sheet : **Extensions > Apps Script**
2. Remplace le contenu de `Code.gs` par celui de [`apps-script/Code.gs`](apps-script/Code.gs), puis enregistre
3. **Déployer > Nouveau déploiement** > type **Application Web** :
   - Exécuter en tant que : **Moi**
   - Qui peut accéder : **Tout le monde**
   - Autorise l'accès quand Google le demande
4. Copie l'URL de l'application Web (`https://script.google.com/macros/s/…/exec`) dans
   `VITE_GSHEET_URL` (`.env.local` + variable GitHub, cf. plus bas)

Les colonnes sont retrouvées par leur nom en ligne 1 (`UID`, `Email`, `Compte`, `Présent ?`, `Prénom`,
`Nom`, `Surnom`, `Signe astro`, `Mis à jour le`) ; celles qui manquent sont ajoutées automatiquement.
Seules les réponses enregistrées après la mise en place sont recopiées.

> Si tu modifies le script plus tard : **Déployer > Gérer les déploiements > ✏️ > Version : Nouvelle version**
> (l'URL reste la même).

## Développement

```bash
npm run dev
```

## Mise en ligne (GitHub Pages)

Chaque push sur `main` déploie automatiquement le site sur https://gauthier-gch.github.io/G25/
(workflow `.github/workflows/deploy.yml`).

Configuration à faire une seule fois :

1. **Settings > Pages > Source** : choisir **GitHub Actions**
2. **Settings > Secrets and variables > Actions > onglet Variables** : créer les 4 variables
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`
   (mêmes valeurs que dans `.env.local`), et `VITE_GSHEET_URL` si tu utilises le Google Sheet
3. Console Firebase > **Authentication > Paramètres > Domaines autorisés** : ajouter `gauthier-gch.github.io`

GitHub Pages n'est gratuit que pour les repos publics. La config Firebase Web n'est pas secrète
(elle est de toute façon visible dans le site en ligne), le repo peut donc être public sans risque.

## Onglets

- La villa
- Les provisions
- Les questionnaires (« T'es là ? » et « T'es qui toi ? »)
- La tombola
- Le planning
