# Flow App - Version Web

Guide pour lancer l'application dans le navigateur avec React Native Web.

## 🚀 Lancement

### Démarrer l'app web

```bash
npm start
```

Puis appuyez sur **`w`** pour ouvrir dans le navigateur

**OU directement :**

```bash
npm run web
```

L'application s'ouvrira automatiquement dans votre navigateur par défaut à l'adresse `http://localhost:8081`

## ⚠️ Limitations importantes

### Fonctionnalités non disponibles sur web :

1. **WebSocket natif**
   - Les WebSockets ne fonctionnent pas exactement de la même façon
   - La connexion temps réel au média server peut avoir des problèmes
   - **Solution** : Tester principalement l'UI, les WebSockets fonctionneront sur mobile

2. **AsyncStorage**
   - Sur web, utilise localStorage
   - Peut avoir des limitations de taille
   - Les données sont stockées dans le navigateur

3. **Vibration**
   - `Vibration.vibrate()` dans PinLockScreen ne fonctionnera pas
   - Pas d'équivalent web standard

4. **Certains composants React Native**
   - Certains composants peuvent avoir un rendu différent
   - Les modals peuvent se comporter différemment

### Ce qui fonctionne parfaitement :

✅ **Navigation** - React Navigation
✅ **UI/UX** - Tous les styles et layouts
✅ **Formulaires** - TextInput, Buttons, etc.
✅ **API HTTP** - Axios, requêtes REST
✅ **State Management** - Context API
✅ **Stockage local** - Via localStorage (équivalent AsyncStorage)

## 🎯 Utilisation recommandée

### Pour le développement :

**Web (navigateur) :**
- ✅ Tester l'UI et les layouts
- ✅ Vérifier la navigation
- ✅ Tester les formulaires
- ✅ Développer les écrans Settings/Editor
- ✅ Tester les requêtes API (si le serveur est accessible)

**Mobile (iOS/Android) :**
- ✅ Tester les WebSockets
- ✅ Tester le stockage persistant
- ✅ Tester les vibrations et autres APIs natives
- ✅ Tests finaux avant production

## 🔧 Configuration

Aucune configuration spécifique n'est requise. Expo gère automatiquement :
- Le bundling web avec Metro
- La transpilation React Native → React DOM
- Le polyfill des APIs manquantes

## 📱 Responsive Design

L'app est conçue pour les tablettes et smartphones. Sur web :
- Redimensionnez la fenêtre du navigateur pour tester différentes tailles
- Utilisez les DevTools (F12) pour simuler un appareil mobile
- Recommandé : Tester en mode "Responsive" avec les dimensions d'une tablette (768x1024)

## 🐛 Debug

### Ouvrir les DevTools

**Chrome/Edge :**
- `Cmd + Option + I` (Mac)
- `Ctrl + Shift + I` (Windows/Linux)

**Console Logs :**
Tous les `console.log` apparaîtront dans la console du navigateur.

### Erreurs communes

**1. WebSocket connection failed**
```
[WebSocket] Connection failed: Error: ...
```
**Solution :** Normal sur web si le serveur n'est pas accessible. L'app fonctionnera quand même pour tester l'UI.

**2. AsyncStorage warnings**
```
AsyncStorage has been extracted from react-native core...
```
**Solution :** Ignorez ces warnings, nous utilisons déjà `@react-native-async-storage/async-storage`.

**3. Network error**
```
Cannot connect to server
```
**Solution :** Le média server doit être accessible depuis votre réseau. Vérifiez l'URL et que le serveur est démarré.

## 🎨 Hot Reload

Le hot reload fonctionne automatiquement :
- Modifiez un fichier `.tsx`
- Sauvegardez
- Le navigateur se rafraîchit automatiquement

## 📦 Build de production (web)

Pour créer une version web optimisée :

```bash
npx expo export:web
```

Les fichiers seront générés dans `/web-build/`

Vous pouvez ensuite les déployer sur :
- Vercel
- Netlify
- GitHub Pages
- Votre propre serveur web

## 💡 Conseils

1. **Utilisez le web pour le développement rapide de l'UI**
   - Pas besoin de simulateur iOS/Android
   - Rechargement instantané
   - DevTools puissants

2. **Testez sur mobile pour les fonctionnalités natives**
   - WebSockets
   - Stockage
   - APIs spécifiques (caméra pour QR Code, etc.)

3. **Dimensions recommandées pour tester :**
   - Smartphone : 375x812 (iPhone)
   - Tablette : 768x1024 (iPad)

## 🚦 Workflow recommandé

```
1. Développer l'UI → WEB (navigateur)
   ↓
2. Tester la navigation → WEB
   ↓
3. Intégrer les APIs → WEB (si serveur accessible)
   ↓
4. Tests finaux → MOBILE (iOS/Android)
   ↓
5. Build de production → MOBILE
```

---

**Bon développement ! 🚀**

Pour toute question, consultez la [documentation Expo Web](https://docs.expo.dev/workflow/web/)
