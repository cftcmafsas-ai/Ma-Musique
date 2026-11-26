# Mon Espace Musique

Site HTML de musique : bibliothèque, playlists, lecteur audio personnel et recherche musicale YouTube/Jamendo.

## Version de test « lecteur-application »

Cette branche prépare l'installation en application web progressive (PWA) :

- manifeste `manifest.webmanifest` et icône `app-icon.svg`;
- installation depuis les navigateurs compatibles, et instructions d'ajout à l'écran d'accueil sur iPhone/iPad ;
- service worker avec mise en cache de l'interface pour une ouverture hors connexion ;
- commandes du lecteur audio : précédent/suivant, aléatoire, répétition, minuteur, volume, position et sauts de 10 secondes ;
- commandes multimédias système via Media Session lorsque le navigateur les prend en charge.

## Limites à vérifier sur appareils réels

- Les fichiers audio personnels ajoutés depuis le sélecteur restent en mémoire dans l'onglet : ils ne sont pas sauvegardés durablement par la PWA et ne sont pas disponibles hors connexion après fermeture complète.
- Le cache hors connexion couvre l'interface de l'application, pas le catalogue distant ni les flux audio externes.
- La lecture en arrière-plan dépend du navigateur, du système, de la source audio et des règles de la plateforme. Les vidéos YouTube intégrées ne bénéficient pas des mêmes garanties qu'un flux audio direct.
- L'installation iOS se fait depuis Safari via Partager > Sur l'écran d'accueil. Une vérification sur iPhone/iPad reste nécessaire.

Le déploiement Cloudflare et les tests Android/iOS doivent être effectués avant toute publication. Cette branche n'est pas la version officielle.
