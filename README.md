# Flow App - Media Server Control

Application React Native pour contrôler un média server (InteractStudio/CreaFlow) depuis iOS, Android et tablettes.

## 📱 Fonctionnalités

- **Homepage personnalisable** : Interface de contrôle avec boutons et séparateurs customisables
- **Multi-serveurs** : Support de plusieurs média servers avec switch rapide
- **Éditeur verrouillé** : Interface d'édition protégée par code PIN à 4 chiffres
- **Temps réel** : Synchronisation WebSocket pour les mises à jour en direct
- **Cross-platform** : Compatible iPhone, Android et tablettes

## 🏗️ Architecture

```
Flow_App_ReactNative/
├── src/
│   ├── screens/          # Écrans de l'application
│   │   ├── HomeScreen.tsx
│   │   ├── EditorScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── PinLockScreen.tsx
│   ├── components/       # Composants réutilisables
│   ├── contexts/         # Contextes React
│   │   └── AppContext.tsx
│   ├── services/         # Services (API, Storage)
│   │   ├── MediaServerAPI.ts
│   │   └── StorageService.ts
│   ├── navigation/       # Configuration navigation
│   │   └── AppNavigator.tsx
│   ├── types/           # Types TypeScript
│   │   └── index.ts
│   └── utils/           # Utilitaires
├── documentation/       # Documentation technique
└── App.tsx             # Point d'entrée
```

## 🚀 Installation

### Prérequis

- Node.js (v18+)
- npm ou yarn
- Expo CLI
- Pour iOS : Xcode et simulateur iOS
- Pour Android : Android Studio et émulateur

### Installation des dépendances

```bash
npm install
```

### Lancer l'application

```bash
# Développement avec Expo
npm start

# iOS
npm run ios

# Android
npm run android

# Web (pour tests)
npm run web
```

## 📋 Configuration Initiale

### 1. Première utilisation

Au premier lancement, l'application affichera un écran vide. Suivez ces étapes :

1. **Appuyez sur l'icône ⚙️** (Settings) en haut à droite
2. **Ajoutez votre premier serveur** :
   - Nom : "Mon Serveur"
   - URL : `http://192.168.x.x:3100`
   - API Key : (obtenue depuis votre média server)
3. Le serveur sera automatiquement activé

### 2. Créer votre layout

1. **Appuyez sur l'icône ✏️** (Editor) en haut à droite
2. **Entrez le PIN** (par défaut : `1234`)
3. **Ajoutez des éléments** :
   - **Séparateur** : Pour organiser les boutons en zones (ex: "ZONE 1")
   - **Bouton** : Pour contrôler un écran (play, pause, charger scène, etc.)
4. **Organisez** : Utilisez les flèches ↑↓ pour réorganiser
5. **Retournez à l'accueil** : Votre layout est sauvegardé automatiquement

## 🎮 Utilisation

### Page d'accueil (Home)

- **Sélecteur de serveur** (si plusieurs configurés) : En haut de l'écran
- **Indicateur de connexion** : Point vert = connecté, rouge = déconnecté
- **Boutons de contrôle** : Appuyez pour exécuter l'action configurée
- **Menu** : Icône ⚙️ pour les settings, ✏️ pour l'éditeur

### Éditeur (Editor)

**Protégé par PIN** - Code à 4 chiffres

- **Ajouter** : Bouton "+ Add Element"
  - Séparateur : Zone de titre pour organiser
  - Bouton : Action de contrôle
- **Éditer** : Icône ✏️ sur chaque élément
- **Réorganiser** : Flèches ↑↓
- **Supprimer** : Icône 🗑️

### Settings

- **Serveurs** :
  - Ajouter/Supprimer des serveurs
  - Changer le serveur actif
  - Modifier les configurations
- **Sécurité** :
  - Changer le code PIN de l'éditeur
- **À propos** :
  - Version de l'app
  - Nombre de serveurs

## 🔐 Sécurité

### Code PIN

- **Par défaut** : `1234`
- **Modification** : Settings > Security > Change Editor PIN
- **Protection** : L'éditeur ne peut être ouvert qu'avec le bon PIN
- **Format** : 4 chiffres uniquement

## 🔌 API du Média Server

### Endpoints utilisés

- `GET /server/info` - Informations du serveur
- `GET /server/stats` - Statistiques
- `GET /screens` - Liste des écrans
- `GET /scenes` - Liste des scènes
- `POST /control/screen/:id/play` - Lancer la lecture
- `POST /control/screen/:id/pause` - Pause
- `POST /control/screen/:id/stop` - Stop
- `POST /control/screen/:id/load-scene` - Charger une scène
- `POST /control/screen/:id/volume` - Régler le volume
- etc.

### WebSocket

- **Connexion** : `ws://server-url:3100?apiKey=xxx`
- **Événements** :
  - `screen:status` - Changement de statut d'un écran
  - `screen:playback` - Changement de lecture
  - `scene:changed` - Scène modifiée
  - `display:opened/closed` - Fenêtre ouverte/fermée

## 📦 Dépendances Principales

- **React Native** - Framework mobile
- **Expo** - Toolchain de développement
- **React Navigation** - Navigation entre écrans
- **Axios** - Client HTTP
- **AsyncStorage** - Stockage local
- **TypeScript** - Typage statique

## 🐛 Dépannage

### Problèmes de connexion

1. Vérifiez que le média server est démarré
2. Vérifiez l'URL (doit commencer par `http://`)
3. Vérifiez que vous êtes sur le même réseau
4. Testez l'URL dans un navigateur : `http://server-url:3100/server/info`

### PIN oublié

Le PIN est stocké localement. Pour le réinitialiser :
1. Allez dans Settings
2. Supprimez toutes les données (si option disponible)
3. Le PIN reviendra à `1234`

### Layout corrompu

Si le layout ne s'affiche pas correctement :
1. Allez dans l'éditeur
2. Supprimez les éléments problématiques
3. Recréez votre layout

## 🔧 Développement

### Ajouter de nouvelles actions

1. Ajoutez le type dans `src/types/index.ts` :
```typescript
export type ActionType = 'play' | 'pause' | 'my-action';
```

2. Implémentez dans `src/services/MediaServerAPI.ts` :
```typescript
async myAction(screenId: string): Promise<ControlResponse> {
  return this.request('POST', `/control/screen/${screenId}/my-action`);
}
```

3. Ajoutez le cas dans `AppContext.tsx` :
```typescript
case 'my-action':
  await api.myAction(screenId);
  break;
```

### Modifier les couleurs

Les couleurs sont stockées dans chaque élément du layout. Pour des thèmes globaux, créez un fichier `src/utils/theme.ts`.

## 📄 Licence

Projet privé - Tous droits réservés

## 👨‍💻 Auteur

Développé pour le contrôle de média servers InteractStudio/CreaFlow

---

Pour plus d'informations techniques, consultez `/documentation/creation_app_monitoring.md`
