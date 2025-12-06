# 📝 Guide d'utilisation de l'éditeur

Ce guide explique comment utiliser l'éditeur pour créer et configurer votre layout de contrôle.

---

## 🚀 Accès à l'éditeur

1. Depuis l'écran d'accueil, appuyez sur l'icône **Edit** (crayon) dans le header
2. Entrez votre code PIN (par défaut: `1234`)
3. Vous arrivez dans l'éditeur

---

## ⚠️ Prérequis important

**Avant de commencer à créer votre layout, vous DEVEZ :**

1. **Configurer au moins un serveur média** dans Settings
   - Appuyez sur Settings depuis l'écran d'accueil
   - Ajoutez votre serveur InteractStudio/CreaFlow
   - Le serveur doit être **actif** et **connecté** (point vert)

2. **Le serveur doit avoir au moins un écran configuré**
   - Les boutons contrôlent des écrans (displays)
   - Sans écran configuré, vous ne pourrez pas ajouter de boutons

---

## ➕ Ajouter des éléments

### Ajouter un séparateur

Les séparateurs permettent d'organiser visuellement votre layout en sections.

1. Appuyez sur **"+ Add Element"** en bas de l'écran
2. Choisissez **"Add Separator"**
3. Un nouveau séparateur est ajouté avec le label "New Zone"
4. Appuyez sur l'icône **Edit** (crayon) pour le personnaliser :
   - Changez le label (ex: "Playback", "Volume", "Scenes")
   - Choisissez la couleur de fond
   - Choisissez la couleur du texte

### Ajouter un bouton

Les boutons exécutent des actions sur vos écrans.

1. Appuyez sur **"+ Add Element"**
2. Choisissez **"Add Button"**
3. Un nouveau bouton est créé avec une action par défaut (Stop)
4. **IMPORTANT**: Éditez immédiatement le bouton pour configurer son action

---

## ✏️ Éditer un bouton

Pour configurer un bouton, appuyez sur l'icône **Edit** (crayon bleue).

### Options disponibles :

#### 1. Label
Le texte affiché sur le bouton (ex: "Play Scene 1", "Stop", "Black Screen")

#### 2. Couleurs
- **Background Color**: Couleur de fond du bouton (14 couleurs disponibles)
- **Text Color**: Couleur du texte

#### 3. Taille
- **Small**: Petit bouton
- **Medium**: Taille normale (recommandé)
- **Large**: Grand bouton (pour actions principales)

#### 4. Type d'action

##### 🎬 **Play Scene**
Charge et joue une scène sur un écran
- Sélectionnez l'**écran cible**
- Sélectionnez la **scène** à jouer
- **Autoplay**: Lance automatiquement la lecture (ON recommandé)

##### ⏸️ **Pause**
Met en pause la lecture en cours
- Sélectionnez l'**écran cible**

##### ⏹️ **Stop**
Arrête la lecture en cours
- Sélectionnez l'**écran cible**

##### ⬛ **Black Screen**
Affiche un écran noir
- Sélectionnez l'**écran cible**

##### 🧹 **Clear**
Vide l'écran (retire tout contenu)
- Sélectionnez l'**écran cible**

##### 🔊 **Set Volume**
Définit le volume de l'écran
- Sélectionnez l'**écran cible**
- Entrez le volume (0-100)
- 0 = Muet, 100 = Volume maximum

---

## 🔄 Réorganiser les éléments

Chaque élément dispose de boutons de contrôle :

- **↑** : Monter l'élément
- **↓** : Descendre l'élément
- **📋** (vert) : Dupliquer l'élément
- **✏️** (bleu) : Éditer l'élément
- **🗑️** (rouge) : Supprimer l'élément

---

## 📋 Utiliser les templates

Les templates vous permettent de démarrer rapidement avec un layout prédéfini.

### Accès aux templates

1. Dans l'éditeur, appuyez sur le bouton **⋮** (3 points) en haut à droite
2. Choisissez **"Load Template"**

### Templates disponibles

#### 🎯 Minimal
- 2 boutons : Play et Stop
- Parfait pour un contrôle simple

#### 📦 Basic
- 1 séparateur "Control"
- 3 boutons : Play, Stop, Black
- Bon point de départ pour la plupart des usages

#### 🎛️ Advanced
- 2 séparateurs : "Playback" et "Volume"
- 8 boutons au total :
  - Playback : Play, Pause, Stop
  - Volume : 100%, 50%, Mute
- Layout complet pour contrôle avancé

### ⚠️ Important

- Les templates **remplacent** votre layout actuel
- Les boutons sont pré-configurés avec le **premier écran disponible**
- Vous devrez ensuite **éditer chaque bouton** pour :
  - Assigner la bonne scène (pour les boutons Play)
  - Ajuster les couleurs et labels
  - Personnaliser selon vos besoins

---

## 💾 Export / Import

### Exporter votre layout

1. Appuyez sur **⋮** (3 points)
2. Choisissez **"Export Layout"**
3. Le fichier JSON est téléchargé/partagé
4. Vous pouvez le sauvegarder ou le partager avec d'autres utilisateurs

### Importer un layout

1. Appuyez sur **⋮**
2. Choisissez **"Import Layout"**
3. Sélectionnez un fichier JSON de layout
4. Le layout est chargé et remplace le layout actuel

---

## 🗑️ Effacer tout

Pour recommencer de zéro :

1. Appuyez sur **⋮**
2. Choisissez **"Clear All Elements"**
3. Confirmez la suppression
4. Tous les éléments sont supprimés

---

## 💡 Workflow recommandé

### Pour un nouveau layout :

1. **Configurez votre serveur** dans Settings
2. **Chargez un template** pour démarrer rapidement
3. **Éditez chaque bouton** pour assigner les bonnes actions :
   - Choisissez le bon écran cible
   - Choisissez la bonne scène (pour Play)
   - Ajustez les labels et couleurs
4. **Ajoutez des séparateurs** pour organiser visuellement
5. **Réorganisez** avec les flèches ↑↓
6. **Testez** depuis l'écran d'accueil
7. **Exportez** votre layout pour le sauvegarder

### Pour modifier un layout existant :

1. **Dupliquez** les boutons similaires (icône 📋)
2. **Éditez** uniquement ce qui doit changer
3. **Réorganisez** si nécessaire
4. **Exportez** la nouvelle version

---

## 🔍 Résolution de problèmes

### "No Screens Available"

**Problème** : Vous essayez d'ajouter un bouton mais aucun écran n'est disponible.

**Solution** :
1. Vérifiez que votre serveur est connecté (Settings)
2. Vérifiez que votre serveur InteractStudio a au moins un écran configuré
3. Si le serveur est connecté mais aucun écran n'apparaît, rafraîchissez en sortant/rentrant dans l'app

### Les templates ne se chargent pas

**Problème** : Message "No Screens Available" lors du chargement d'un template.

**Solution** :
- Les templates nécessitent au moins un écran configuré
- Configurez d'abord votre serveur avec des écrans
- Les templates utilisent automatiquement le premier écran disponible

### Les actions ne fonctionnent pas

**Problème** : Les boutons ne contrôlent pas les écrans.

**Solution** :
1. Vérifiez la connexion au serveur (point vert sur l'écran d'accueil)
2. Vérifiez que l'écran cible existe toujours dans votre serveur
3. Vérifiez que la scène existe (pour les actions Play)
4. Éditez le bouton et re-sélectionnez l'écran/scène

### Impossible de supprimer un élément

**Problème** : Le bouton de suppression ne fonctionne pas.

**Solution** :
- Appuyez bien sur l'icône 🗑️ (poubelle rouge)
- Confirmez la suppression dans la popup
- Si le problème persiste, utilisez "Clear All" et recréez votre layout

---

## 📱 Conseils pratiques

1. **Organisez par sections** : Utilisez des séparateurs pour regrouper les actions similaires (Playback, Scenes, Volume)

2. **Utilisez des couleurs cohérentes** :
   - Vert pour Play/Start
   - Rouge pour Stop/Clear
   - Orange pour Pause
   - Gris pour Volume
   - Noir pour Black Screen

3. **Labels clairs** : Utilisez des labels courts et explicites (max 2-3 mots)

4. **Testez régulièrement** : Sortez de l'éditeur et testez vos boutons depuis l'écran d'accueil

5. **Exportez souvent** : Sauvegardez votre layout après chaque modification importante

6. **Dupliquez** : Pour créer des boutons similaires, dupliquez plutôt que recréer de zéro

---

## 🎯 Exemples de layouts

### Layout simple (événement live)
```
[Separator] PLAYBACK
[Button] Start Show (Play - Scene: Intro)
[Button] Stop
[Button] Black Screen

[Separator] VOLUME
[Button] Full Volume (100%)
[Button] Half Volume (50%)
[Button] Mute (0%)
```

### Layout avancé (spectacle)
```
[Separator] SCENES
[Button] Intro (Play - Scene: Intro)
[Button] Act 1 (Play - Scene: Act1)
[Button] Act 2 (Play - Scene: Act2)
[Button] Finale (Play - Scene: Finale)

[Separator] CONTROL
[Button] Pause
[Button] Stop
[Button] Black

[Separator] VOLUME
[Button] 100%
[Button] 75%
[Button] 50%
[Button] Mute
```

---

**Pour toute question, consultez la documentation API dans `documentation/creation_app_monitoring.md`**
