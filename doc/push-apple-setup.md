# Configurer les notifications push (APNs) pour l'appli iPhone « Bebe »

Ce document s'adresse à un agent (ou à une personne) qui doit préparer, côté Apple,
tout ce qu'il faut pour que l'appli iPhone reçoive des notifications push.
Il couvre Apple Developer, App Store Connect, Xcode et le stockage de la clé dans Supabase.

## Contexte

- Dépôt : `SarahBenyossef/journal-bebe`, branche `ios-app` (projet Xcode dans `ios/App/App.xcodeproj`).
  La branche `main` est l'appli web en production (GitHub Pages) : ne jamais la modifier ici.
- Appli : Capacitor 8, target Xcode **App**, nom affiché **Bebe**.
- Bundle ID par défaut : `com.journalbebe.app`. Il sera remplacé par celui du compte développeur
  (exemple : `com.<equipe>.journalbebe`). Utiliser partout le même Bundle ID.
- Back-end : Supabase (projet `blmnzsfrfosagmvoprbd`). Un cron `pg_cron` tourne chaque minute et
  appelle l'Edge Function `send-notifications`, qui envoie les alertes de la table `notif_schedule`.
  Aujourd'hui elle envoie en Web Push (VAPID). L'envoi APNs sera ajouté dans le code ensuite :
  ce document ne prépare que la configuration.

## Règles de sécurité (obligatoires)

1. **La clé .p8 est secrète.** Ne jamais la coller dans un chat, un ticket, un fichier du dépôt,
   un commit ou un log. Le `.gitignore` exclut déjà `*.p8`.
2. **Apple ne permet de la télécharger qu'une seule fois.** Le titulaire du compte la range
   lui-même dans un gestionnaire de mots de passe.
3. **Un humain saisit les secrets** (connexion Apple, double authentification, collage de la clé
   dans Supabase). L'agent prépare, guide et vérifie, sans manipuler la valeur de la clé.
4. **Ne rien supprimer ni révoquer** (clés, certificats, identifiants existants) sans l'accord
   explicite du titulaire du compte.
5. **Ne pas toucher aux autres applis** présentes sur le compte.

## Étape 1 – App ID avec la capacité Push (Apple Developer)

Site : https://developer.apple.com/account → **Certificates, Identifiers & Profiles**.

1. **Identifiers** → `+` → **App IDs** → type **App**.
2. Description : `Bebe – Journal bebe`. Bundle ID **Explicit** : le Bundle ID choisi.
3. Dans **Capabilities**, cocher **Push Notifications**.
4. **Continue** → **Register**.
5. Si l'App ID existe déjà (Xcode le crée parfois tout seul), l'ouvrir et vérifier que
   **Push Notifications** est coché. Sinon, le cocher puis enregistrer.

À vérifier : l'App ID apparaît dans la liste et Push Notifications est actif.

## Étape 2 – Clé d'authentification APNs (.p8)

Toujours dans **Certificates, Identifiers & Profiles** :

1. **Keys** → `+`.
2. Nom : `APNs Journal bebe`. Cocher **Apple Push Notifications service (APNs)**.
   Si Apple propose de choisir un environnement, prendre **Sandbox & Production**.
3. **Continue** → **Register** → **Download**. Le fichier s'appelle `AuthKey_XXXXXXXXXX.p8`.
   C'est le titulaire du compte qui le télécharge et le garde (voir les règles de sécurité).
4. Noter les deux identifiants, qui ne sont pas secrets :
   - **Key ID** : les 10 caractères du nom du fichier, aussi affichés sur la page de la clé ;
   - **Team ID** : en haut à droite du compte, ou dans **Membership details**.

Une seule clé APNs peut servir à toutes les applis du compte. Si une clé APNs existe déjà et que
le titulaire a encore son fichier .p8, on peut la réutiliser plutôt que d'en créer une nouvelle.

## Étape 3 – Fiche de l'appli dans App Store Connect

Site : https://appstoreconnect.apple.com. App Store Connect ne contient aucun réglage de push :
les clés sont gérées sur developer.apple.com (étape 2). Il faut quand même une fiche pour TestFlight.

1. **Apps** → `+` → **New App**.
2. Plateforme **iOS**. Nom : `Bebe` (ou un nom libre si celui-ci est pris, par exemple
   `Le petit journal de bébé`). Langue principale : Français.
   Bundle ID : celui de l'étape 1. SKU : `journal-bebe-ios`. Accès : **Full Access**.
3. **Create**.
4. **TestFlight** → **Internal Testing** : créer un groupe (exemple : `Famille`) et ajouter les
   testeurs qui sont membres de l'équipe.
5. Pour des personnes hors de l'équipe (amies) : **External Testing** → créer un groupe et ajouter
   leurs adresses e-mail. Le premier build externe passe par une courte revue Apple (Beta App Review).

## Étape 4 – Capacités dans Xcode

Dans `ios/App/App.xcodeproj`, target **App** → onglet **Signing & Capabilities** :

1. **Team** : l'équipe du compte. **Bundle Identifier** : celui de l'étape 1.
2. `+ Capability` → **Push Notifications**.
3. `+ Capability` → **Background Modes** → cocher **Remote notifications**.
4. Xcode crée `App/App.entitlements` avec la clé `aps-environment`. Committer ce fichier
   et le `project.pbxproj` modifié sur la branche `ios-app`.

À savoir :
- Un build lancé depuis Xcode sur un iPhone branché utilise l'environnement APNs **sandbox**.
- Les builds **TestFlight** et **App Store** utilisent l'environnement **production**.
  C'est celui à configurer côté serveur pour les testeuses.

## Étape 5 – Ranger les secrets dans Supabase

Site : https://supabase.com/dashboard → projet `blmnzsfrfosagmvoprbd` →
**Edge Functions** → **Secrets** (ou **Project Settings → Edge Functions**).

Le titulaire du compte ajoute lui-même ces secrets :

| Nom | Valeur | Secret ? |
|---|---|---|
| `APNS_KEY_P8` | Contenu complet du fichier .p8, lignes `BEGIN` / `END PRIVATE KEY` comprises | **Oui** |
| `APNS_KEY_ID` | Key ID (10 caractères) | Non |
| `APNS_TEAM_ID` | Team ID (10 caractères) | Non |
| `APNS_BUNDLE_ID` | Bundle ID de l'étape 1 | Non |
| `APNS_ENV` | `production` pour TestFlight et App Store, `sandbox` pour les tests depuis Xcode | Non |

Ne jamais mettre ces valeurs dans le code, dans `config.toml` ni dans un fichier du dépôt.

## Étape 6 – Vérifications finales

- [ ] L'App ID existe avec **Push Notifications** coché.
- [ ] Une clé APNs existe et son Key ID est noté. Le .p8 est rangé en lieu sûr, hors du dépôt.
- [ ] La fiche existe dans App Store Connect avec le bon Bundle ID, et un groupe TestFlight est créé.
- [ ] Xcode affiche les capacités **Push Notifications** et **Background Modes › Remote notifications**,
      sans erreur de signature.
- [ ] Les 5 secrets `APNS_*` apparaissent dans Supabase (les valeurs sont masquées).
- [ ] `git status` ne montre aucun fichier `.p8`.

## Suite (côté code, hors de ce document)

Une fois ces réglages faits, il reste à :
1. ajouter `@capacitor/push-notifications` dans l'appli, demander l'autorisation et enregistrer
   le token APNs de l'appareil dans `push_subscriptions` ;
2. faire envoyer les alertes APNs par l'Edge Function `send-notifications` (HTTP/2 vers
   `api.push.apple.com`, ou `api.sandbox.push.apple.com` en sandbox, avec un JWT ES256 signé par la
   clé .p8, et l'en-tête `apns-topic` égal au Bundle ID).
