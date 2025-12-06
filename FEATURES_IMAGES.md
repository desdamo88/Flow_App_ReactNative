# Gestion des Images - Documentation

## 📸 Upload et Stockage d'Images

### Fonctionnalités

L'application Flow Control permet maintenant de gérer des images directement dans l'app:

#### 1. **Ajout d'Images**
- Bouton "Add Image" dans l'éditeur
- Sélection depuis la galerie photo
- Support des formats: PNG, JPEG, GIF, WebP
- Ou saisie manuelle d'une URL

#### 2. **Stockage Local**
- Les images sont converties en **base64** et stockées dans la configuration
- Taille maximale: **5 MB par image**
- Les images restent dans l'app même hors ligne

#### 3. **Configuration**
- **Alt Text**: Description de l'image (optionnel)
- **Fit Mode**:
  - Cover (couvre tout l'espace)
  - Contain (contenu visible entièrement)
  - Fill (remplit sans ratio)
  - Stretch (étire)
- **Background Color**: Couleur de fond
- **Grid Size**: Position et taille sur la grille
- **Alignment**: Alignement horizontal et vertical

## 📦 Export/Import avec ZIP

### Export

Lorsque vous exportez votre configuration:

#### Sans Images
- Fichier: `flow-layout-TIMESTAMP.json`
- Format: JSON simple
- Taille: Quelques Ko

#### Avec Images
- Fichier: `flow-layout-TIMESTAMP.zip`
- Structure du ZIP:
  ```
  flow-layout-TIMESTAMP.zip
  ├── layout.json          # Configuration avec références
  └── images/
      ├── image_1.png
      ├── image_2.png
      └── ...
  ```

### Import

L'app détecte automatiquement le format:

#### Fichier JSON
- Import direct de la configuration
- Fonctionne pour les layouts sans images

#### Fichier ZIP
- Extraction automatique du ZIP
- Lecture du `layout.json`
- Chargement des images depuis le dossier `images/`
- Conversion des images en base64
- Remplacement des références par les images

### Structure du ZIP

```json
{
  "version": "1.0",
  "exportedAt": "2025-01-15T10:30:00.000Z",
  "layout": [
    {
      "id": "img-123",
      "type": "image",
      "source": "ref:image_1.png",  // ← Référence à l'image
      "alt": "Logo Flow",
      "fit": "contain",
      "backgroundColor": "#FFFFFF",
      // ...
    }
  ]
}
```

Les références `ref:image_1.png` sont automatiquement remplacées par les données base64 lors de l'import.

## 🔧 Utilisation

### Ajouter une Image

1. Aller dans l'**Éditeur**
2. Cliquer sur **+ Add Element**
3. Sélectionner **Add Image**
4. Cliquer sur l'icône ✏️ pour éditer
5. Cliquer sur **Pick Image from Gallery**
6. Sélectionner une image
7. Configurer les paramètres
8. Sauvegarder

### Exporter avec Images

1. Aller dans l'**Éditeur**
2. Menu ⋮ → **Export Layout**
3. Si des images sont présentes → **ZIP automatique**
4. Partager/Sauvegarder le fichier

### Importer avec Images

1. Aller dans l'**Éditeur**
2. Menu ⋮ → **Import Layout**
3. Sélectionner un fichier `.json` ou `.zip`
4. L'app détecte automatiquement le format
5. Les images sont chargées et converties

## ⚠️ Limitations

- **Taille max par image**: 5 MB
- **Formats supportés**: PNG, JPEG, GIF, WebP
- **Stockage**: Les images sont en base64 (augmente la taille de ~33%)
- **Performance**: Trop d'images peut ralentir l'app

## 💡 Conseils

1. **Optimiser les images** avant import (compression, redimensionnement)
2. Utiliser des **formats compressés** (JPEG pour photos, PNG pour logos)
3. Limiter le nombre d'images pour de meilleures performances
4. Sauvegarder régulièrement votre configuration

## 🔐 Sécurité

- Les images ne sont jamais envoyées au serveur
- Stockage 100% local dans AsyncStorage
- Export/Import sécurisé via le système de fichiers natif

## 📱 Permissions Requises

- **iOS/Android**: Accès à la galerie photo
- Demande automatique lors du premier usage
- Permission configurable dans les paramètres système
