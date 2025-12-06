# Changelog - Session du 6 Décembre 2025

## 🎨 SplashScreen

### Nouveau
- **SplashScreen professionnel** avec fond bleu (#007AFF)
- **Logo SVG Flow** animé avec vagues fluides
- **Texte "FLOW Control"** avec animations
- **Transition automatique** après 2.5s
- Intégration dans `App.tsx`

**Fichiers:**
- `src/screens/SplashScreen.tsx` (nouveau)
- `App.tsx` (modifié)

---

## 🖼️ Gestion des Images

### Upload et Stockage
- ✅ Picker d'images depuis la galerie
- ✅ Conversion automatique en base64
- ✅ Stockage local dans la configuration
- ✅ Support PNG, JPEG, GIF, WebP
- ✅ Limite de 5 MB par image
- ✅ Alternative: saisie d'URL manuelle

### Configuration
- Mode d'ajustement (Cover, Contain, Fill, Stretch)
- Texte alternatif (Alt)
- Couleur de fond personnalisable
- Position et taille sur la grille
- Alignement horizontal et vertical

**Fichiers:**
- `src/components/EditElementModal.tsx` (modifié)
- `src/components/GridLayout.tsx` (modifié)
- `src/screens/EditorScreen.tsx` (modifié)

---

## 📦 Export/Import avec ZIP

### Export Intelligent
- **Détection automatique** des images base64
- Sans images → Export JSON simple
- Avec images → Export ZIP automatique
  - `layout.json` avec références
  - Dossier `images/` avec les fichiers
- Message indiquant le nombre d'images exportées

### Import Intelligent
- **Détection automatique** du format (JSON ou ZIP)
- JSON → Import direct
- ZIP → Extraction et résolution des références
- Conversion des images en base64
- Message indiquant le nombre d'images importées

**Structure du ZIP:**
```
flow-layout-TIMESTAMP.zip
├── layout.json
└── images/
    ├── image_1.png
    ├── image_2.png
    └── ...
```

**Fichiers:**
- `src/utils/layoutImportExport.ts` (modifié)
- `package.json` (ajout de jszip)

---

## 🔧 Corrections

### Champs de Configuration de la Grille
**Problème:** Impossible d'effacer les champs pour entrer une nouvelle valeur

**Solution:**
- États stockés comme **strings** au lieu de numbers
- Conversion en numbers uniquement lors de la validation
- Permet d'effacer complètement le champ

**Fichiers:**
- `src/screens/SettingsScreen.tsx` (modifié)

---

## ⚙️ Sélection du Serveur

### Amélioration de l'UX
- **Section "Media Server"** en haut de la config des boutons
- Sélection du serveur **avant** l'action
- Affichage de tous les serveurs configurés
- Avertissement si aucun serveur configuré
- Les écrans/scènes correspondent au serveur sélectionné

**Fichiers:**
- `src/components/EditElementModal.tsx` (modifié)
- `src/screens/EditorScreen.tsx` (modifié)

---

## 🎯 Séparateurs Vides

### Espacement Flexible
- Les séparateurs peuvent avoir un **label vide**
- Crée un espace transparent entre éléments
- Affichage spécial dans l'éditeur (bordure pointillée)
- Permet de créer de vraies marges visuelles

**Fichiers:**
- `src/components/EditElementModal.tsx` (modifié)
- `src/components/GridLayout.tsx` (modifié)
- `src/screens/EditorScreen.tsx` (modifié)

---

## 📦 Dépendances Ajoutées

```json
{
  "expo-image-picker": "~16.0.5",
  "jszip": "^3.10.1"
}
```

Installation:
```bash
npm install
```

---

## 📁 Fichiers Modifiés

### Nouveaux
- `src/screens/SplashScreen.tsx`
- `FEATURES_IMAGES.md`
- `CHANGELOG_SESSION.md`

### Modifiés
- `App.tsx`
- `package.json`
- `src/components/EditElementModal.tsx`
- `src/components/GridLayout.tsx`
- `src/screens/EditorScreen.tsx`
- `src/screens/SettingsScreen.tsx`
- `src/utils/layoutImportExport.ts`
- `src/types/index.ts` (validation)

---

## 🎯 Points Clés

1. **Images**: Upload depuis galerie, stockage base64, max 5MB
2. **ZIP**: Export/Import automatique avec images
3. **Splashscreen**: Animation professionnelle au démarrage
4. **Serveur**: Sélection avant configuration de l'action
5. **Séparateurs**: Option vide pour espacement
6. **Grille**: Correction des champs éditables

---

## 🚀 Prochaines Étapes Suggérées

- [ ] Compression d'images automatique
- [ ] Cache des images pour meilleures performances
- [ ] Prévisualisation des images avant upload
- [ ] Galerie d'images intégrée
- [ ] Gestion de multiples serveurs simultanés
- [ ] Export vers le cloud (optionnel)

---

## 📝 Notes Techniques

### Stockage Base64
Les images sont converties en base64 pour:
- ✅ Stockage local simple
- ✅ Pas de gestion de fichiers complexe
- ✅ Export/Import facile
- ⚠️ Augmente la taille (~33%)
- ⚠️ Impact sur les performances si trop d'images

### ZIP vs JSON
- **JSON**: Layouts sans images (léger, ~2-10 KB)
- **ZIP**: Layouts avec images (plus lourd, selon images)
- Détection automatique à l'export et l'import

### Permissions
- iOS/Android: Demande accès galerie au premier usage
- Web: Pas de permission nécessaire (file picker natif)
