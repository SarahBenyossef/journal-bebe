# Journal bébé – projet iPhone (Xcode)

Branche `ios-app` : la branche `main` reste l’appli web en ligne (GitHub Pages) et n’est pas modifiée.

Appli web (index.html) emballée avec Capacitor 8 dans un projet Xcode natif.
Dépendances via Swift Package Manager : aucun CocoaPods à installer.

## Publier sur TestFlight
1. Ouvrir `ios/App/App.xcodeproj` dans Xcode (16 ou plus récent). Xcode télécharge
   tout seul le paquet Capacitor (File > Packages > Resolve si besoin).
2. Target **App** > Signing & Capabilities : choisir ton Team et changer le
   Bundle Identifier (`com.journalbebe.app` par défaut, à remplacer par le tien).
3. Product > Archive, puis Distribute App > TestFlight & App Store.
4. Dans App Store Connect > TestFlight : ajouter Sarah, son mari et les testeuses.

Nom affiché : « Bebe ». Icône 1024 px fournie. iOS 15 minimum.
Textes d'autorisation micro / reconnaissance vocale déjà dans Info.plist.
ITSAppUsesNonExemptEncryption = NO (pas de questionnaire export à chaque build).

## Mettre à jour l'appli
Le code vit sur https://github.com/SarahBenyossef/journal-bebe (fichier index.html).
- Remplacer `www/index.html` par la dernière version du dépôt GitHub ;
- `npm install` puis `npx cap sync ios` (Node 22 ou plus), ou copier `www/index.html` dans `ios/App/App/public/` ;
- Augmenter le numéro de build, puis Archive.


## À savoir
- Les notifications de l'appli web (Web Push) ne marchent pas dans une appli
  native. Pour les avoir, il faudra ajouter les notifications APNs
  (@capacitor/push-notifications + une clé APNs du compte développeur).
- Les données sont stockées dans l'appli (séparées de la version web).
  Les familles synchronisées retrouvent tout en rejoignant leur famille ;
  sinon : Exporter dans la version web, puis Importer dans l'appli.

## Notifications push
Voir `doc/push-apple-setup.md` (configuration Apple Developer, App Store Connect, Xcode et secrets Supabase).
