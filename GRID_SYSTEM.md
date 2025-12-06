# 🎯 Système de Grille - Grid Layout System

## 📋 Vue d'ensemble

Le système de grille permet de positionner et dimensionner les éléments du layout (boutons et séparateurs) de manière flexible et responsive selon la taille de l'appareil.

---

## 🏗️ Architecture

### Types définis

```typescript
// Position sur la grille
interface GridPosition {
  column: number;      // Position de départ en colonne (1-based)
  row: number;         // Position de départ en ligne (1-based)
  columnSpan: number;  // Nombre de colonnes occupées
  rowSpan: number;     // Nombre de lignes occupées
}

// Configuration de la grille
interface GridConfig {
  columns: number;       // Nombre de colonnes (ex: 4 pour tablette, 2 pour mobile)
  gap: number;           // Espacement entre les cases en pixels
  minCellHeight: number; // Hauteur minimale d'une case en pixels
}

// Intégré dans BaseLayoutElement
interface BaseLayoutElement {
  id: string;
  type: LayoutElementType;
  order: number;
  grid?: GridPosition;  // Optionnel pour compatibilité
}
```

**Localisation**: `src/types/index.ts` (lignes 96-113)

---

## 📱 Configuration Responsive

La grille s'adapte automatiquement à la taille de l'écran :

| Largeur d'écran | Colonnes | Gap | Hauteur min |
|----------------|----------|-----|-------------|
| ≥ 1024px (Tablette paysage) | 4 | 15px | 80px |
| ≥ 768px (Tablette portrait) | 3 | 12px | 80px |
| ≥ 480px (Grand smartphone) | 2 | 10px | 70px |
| < 480px (Petit smartphone) | 2 | 8px | 60px |

**Implémentation**: `src/components/GridLayout.tsx` (lignes 26-40)

---

## 🎨 Composant GridLayout

### Utilisation

```typescript
import GridLayout from '../components/GridLayout';

<GridLayout
  layout={layout}              // Tableau d'éléments à afficher
  gridConfig={customConfig}    // Optionnel: config personnalisée
  onButtonPress={handlePress}  // Callback pour les clics sur boutons
  renderMode="view"            // 'view' ou 'edit'
/>
```

### Props

- **layout**: `LayoutElement[]` - Les éléments à afficher
- **gridConfig**: `GridConfig` (optionnel) - Config personnalisée, sinon utilise la config responsive
- **onButtonPress**: `(button: ButtonElement) => void` (optionnel) - Callback lors du clic
- **renderMode**: `'view' | 'edit'` - Mode affichage (view) ou édition (edit, désactive les clics)

### Fonctionnalités

#### 1. Auto-placement

Si un élément n'a pas de `grid` défini, le système le place automatiquement :

- **Séparateurs** : Prennent toute la largeur (columnSpan = nombre de colonnes)
- **Boutons** : Occupent 1 colonne par défaut
- Avancement automatique dans la grille
- Passage à la ligne suivante quand la largeur est dépassée

**Code**: `src/components/GridLayout.tsx` (lignes 44-91)

#### 2. Rendu responsive

- Calcule la largeur en pourcentage pour chaque élément
- Applique les hauteurs selon le `rowSpan`
- Gère les espacements (gap)

**Code**: `src/components/GridLayout.tsx` (lignes 102-172)

---

## ✏️ Édition dans l'interface

### EditElementModal - Contrôles de grille

Lors de l'édition d'un élément, l'utilisateur peut définir :

**Width (columns)** : 1, 2, 3, ou 4 colonnes
**Height (rows)** : 1, 2, ou 3 lignes

#### Interface utilisateur

```
Grid Size
Define how many grid cells this element occupies

Width (columns)    Height (rows)
[1] [2] [3] [4]    [1] [2] [3]
```

- Boutons cliquables avec indicateur visuel pour la valeur active
- Par défaut :
  - Séparateurs : `columnSpan = 4` (pleine largeur)
  - Boutons : `columnSpan = 1`, `rowSpan = 1`

**Implémentation**: `src/components/EditElementModal.tsx` (lignes 80-287, 602-646)

---

## 🔧 Intégration

### HomeScreen

Le HomeScreen utilise GridLayout pour afficher le layout :

```typescript
<ScrollView style={styles.content}>
  <GridLayout
    layout={layout.sort((a, b) => a.order - b.order)}
    onButtonPress={handleButtonPress}
    renderMode="view"
  />
</ScrollView>
```

**Fichier**: `src/screens/HomeScreen.tsx` (lignes 169-175)

### EditorScreen

L'EditorScreen n'utilise PAS GridLayout car il affiche une liste d'éléments avec des contrôles d'édition (déplacer, éditer, supprimer, dupliquer). Ce n'est pas un affichage en grille mais une interface de gestion.

---

## 📐 Exemples de configuration

### Exemple 1 : Bouton simple (1x1)

```typescript
{
  id: 'btn-1',
  type: 'button',
  label: 'Play',
  color: '#4CAF50',
  grid: {
    column: 1,
    row: 1,
    columnSpan: 1,
    rowSpan: 1,
  },
  action: { type: 'play', screenId: 'screen-1', sceneId: 'scene-1' },
}
```

### Exemple 2 : Bouton large (2x1)

```typescript
{
  id: 'btn-2',
  type: 'button',
  label: 'Stop All',
  color: '#F44336',
  grid: {
    column: 1,
    row: 2,
    columnSpan: 2,  // Prend 2 colonnes
    rowSpan: 1,
  },
  action: { type: 'stop', screenId: 'screen-1' },
}
```

### Exemple 3 : Séparateur pleine largeur

```typescript
{
  id: 'sep-1',
  type: 'separator',
  label: 'Media Controls',
  color: '#E0E0E0',
  grid: {
    column: 1,
    row: 1,
    columnSpan: 4,  // Pleine largeur sur tablette
    rowSpan: 1,
  },
}
```

### Exemple 4 : Bouton grand (2x2)

```typescript
{
  id: 'btn-3',
  type: 'button',
  label: 'Emergency Stop',
  color: '#D32F2F',
  grid: {
    column: 1,
    row: 3,
    columnSpan: 2,
    rowSpan: 2,  // Prend 2 lignes de hauteur
  },
  action: { type: 'stop', screenId: 'all' },
}
```

---

## 🎯 Layout automatique vs manuel

### Auto-placement (recommandé pour débuter)

Créez des éléments sans définir `grid`, le système les placera automatiquement :

```typescript
const newButton: ButtonElement = {
  id: `btn-${Date.now()}`,
  type: 'button',
  label: 'New Button',
  // Pas de grid défini
};
```

Le système placera automatiquement le bouton dans la première case disponible.

### Placement manuel

Définissez précisément la position :

```typescript
const newButton: ButtonElement = {
  id: 'btn-custom',
  type: 'button',
  label: 'Custom Position',
  grid: {
    column: 3,     // Colonne 3
    row: 2,        // Ligne 2
    columnSpan: 2, // Prend 2 colonnes
    rowSpan: 1,
  },
};
```

---

## 🔍 Comportement spécifique

### Séparateurs

- Par défaut, prennent **toute la largeur** (`columnSpan` = nombre de colonnes de la grille)
- Passent toujours à la ligne suivante après eux
- Utilisés pour créer des sections dans le layout

### Boutons

- Par défaut, occupent **1 colonne** (`columnSpan = 1`)
- Peuvent être redimensionnés de 1x1 à 4x3
- S'alignent dans la grille de gauche à droite

### Ordre et placement

- L'ordre (`order`) est maintenu même avec l'auto-placement
- Les éléments sont triés par `order` avant d'être placés
- Le système remplit la grille ligne par ligne

---

## 📊 Rendu final

Le composant GridLayout génère une structure HTML/React Native comme ceci :

```
<View style={container}>
  <View style={gridRow}>  // Ligne 1
    <View style={elementContainer, width: 50%}>
      <TouchableOpacity>Button 1</TouchableOpacity>
    </View>
    <View style={elementContainer, width: 50%}>
      <TouchableOpacity>Button 2</TouchableOpacity>
    </View>
  </View>
  <View style={gridRow}>  // Ligne 2
    <View style={elementContainer, width: 100%}>
      <View>Separator</View>
    </View>
  </View>
  ...
</View>
```

---

## ✅ Avantages du système

1. **Responsive** : S'adapte automatiquement à la taille de l'écran
2. **Flexible** : Auto-placement ou positionnement manuel
3. **Intuitif** : Interface d'édition simple avec sélecteurs visuels
4. **Compatible** : Le champ `grid` est optionnel, rétro-compatible
5. **Performant** : Calculs optimisés, rendu efficace

---

## 🚀 Utilisation dans l'app

### Pour l'utilisateur final

1. Ouvrir l'éditeur (PIN: 1234)
2. Ajouter un élément (bouton ou séparateur)
3. Cliquer sur l'icône d'édition (crayon)
4. Dans "Grid Size", choisir :
   - **Width** : combien de colonnes l'élément occupe
   - **Height** : combien de lignes l'élément occupe
5. Sauvegarder

Le layout s'affiche automatiquement avec la grille sur la page d'accueil.

### Pour le développeur

- **Lire** : `src/types/index.ts` pour les types
- **Affichage** : `src/components/GridLayout.tsx` pour le rendu
- **Édition** : `src/components/EditElementModal.tsx` pour les contrôles
- **Usage** : `src/screens/HomeScreen.tsx` pour l'intégration

---

## 🐛 Débogage

### Console logs utiles

```typescript
console.log('[GridLayout] Rendering with config:', gridConfig);
console.log('[GridLayout] Placed layout:', placedLayout);
console.log('[GridLayout] Max row:', maxRow);
```

### Problèmes courants

**Élément ne s'affiche pas** :
- Vérifier que `columnSpan` et `rowSpan` sont ≥ 1
- Vérifier que l'élément a un `id` unique

**Mauvais alignement** :
- Vérifier la largeur de l'écran (responsive)
- Vérifier les valeurs de `gap` et `minCellHeight`

**Auto-placement incorrect** :
- Les éléments sont triés par `order` avant placement
- Les séparateurs prennent toujours toute la largeur

---

## 📝 Notes techniques

### Indexation

- **1-based** : Les positions `column` et `row` commencent à 1 (pas 0)
- Suit la convention des grilles CSS Grid

### Calculs de largeur

```typescript
const columnWidth = 100 / gridConfig.columns;
const elementWidth = columnWidth * grid.columnSpan;
```

Largeur en **pourcentage** pour un comportement responsive.

### Calculs de hauteur

```typescript
const elementHeight = gridConfig.minCellHeight * grid.rowSpan;
```

Hauteur en **pixels** selon le nombre de lignes occupées.

---

## 🎉 Résumé

Le système de grille est maintenant **entièrement fonctionnel** :

- ✅ Types définis dans `src/types/index.ts`
- ✅ Composant GridLayout créé et opérationnel
- ✅ Interface d'édition avec contrôles de taille
- ✅ Intégration dans HomeScreen
- ✅ Auto-placement intelligent
- ✅ Configuration responsive
- ✅ Rétro-compatible avec les layouts existants

**L'utilisateur peut maintenant créer des layouts complexes et personnalisés avec un contrôle total sur la taille et la position de chaque élément !**
