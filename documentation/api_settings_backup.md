# Routes API - Sauvegarde des Settings (App Configuration)

Documentation des routes API à implémenter dans le média server pour la sauvegarde et la récupération des configurations de l'application Flow App.

---

## 📋 Vue d'ensemble

Ces routes permettent de :
- Sauvegarder la configuration complète de l'app sur le serveur
- Récupérer une configuration sauvegardée
- Lister toutes les sauvegardes disponibles
- Supprimer des sauvegardes

**Base URL** : `http://{server-ip}:3100`

**Authentification** : Toutes les routes nécessitent le header `X-API-Key`

---

## 🔌 Endpoints

### 1. GET `/settings/backups`

Liste toutes les sauvegardes de configuration disponibles.

**Request:**
```
GET /settings/backups
Headers:
  X-API-Key: <api-key>
```

**Response 200:**
```json
{
  "backups": [
    {
      "id": "backup-1737288600000",
      "name": "Backup 19/01/2025 10:30",
      "createdAt": "2025-01-19T10:30:00Z",
      "size": 2048,
      "serversCount": 2,
      "layoutElementsCount": 15
    },
    {
      "id": "backup-1737202200000",
      "name": "Backup 18/01/2025 16:30",
      "createdAt": "2025-01-18T16:30:00Z",
      "size": 1856,
      "serversCount": 1,
      "layoutElementsCount": 12
    }
  ],
  "total": 2
}
```

**Response 401:**
```json
{
  "error": "Invalid API Key",
  "code": "UNAUTHORIZED",
  "timestamp": "2025-01-19T10:30:00Z"
}
```

---

### 2. GET `/settings/backups/:id`

Récupère une sauvegarde spécifique par son ID.

**Request:**
```
GET /settings/backups/backup-1737288600000
Headers:
  X-API-Key: <api-key>
```

**Response 200:**
```json
{
  "id": "backup-1737288600000",
  "name": "Backup 19/01/2025 10:30",
  "createdAt": "2025-01-19T10:30:00Z",
  "data": {
    "servers": [
      {
        "id": "server-1",
        "name": "Serveur Principal",
        "url": "http://192.168.1.100:3100",
        "wsUrl": "ws://192.168.1.100:3100",
        "apiKey": "xxxxx",
        "isActive": true,
        "lastConnected": "2025-01-19T10:25:00Z"
      }
    ],
    "layout": [
      {
        "id": "sep-1",
        "type": "separator",
        "label": "ZONE 1",
        "color": "#E0E0E0",
        "textColor": "#000000",
        "order": 0
      },
      {
        "id": "btn-1",
        "type": "button",
        "label": "START SCENE 1",
        "color": "#4CAF50",
        "textColor": "#FFFFFF",
        "action": {
          "type": "load-scene",
          "screenId": "display-1",
          "sceneId": "scene-uuid-1",
          "autoplay": true
        },
        "size": "medium",
        "order": 1
      }
    ],
    "editorPin": "1234",
    "theme": "light",
    "version": "1.0.0"
  }
}
```

**Response 404:**
```json
{
  "error": "Backup not found",
  "code": "BACKUP_NOT_FOUND",
  "timestamp": "2025-01-19T10:30:00Z"
}
```

---

### 3. POST `/settings/backups`

Crée une nouvelle sauvegarde de configuration.

**Request:**
```
POST /settings/backups
Headers:
  X-API-Key: <api-key>
  Content-Type: application/json

Body:
{
  "name": "Backup 19/01/2025 10:30",
  "data": {
    "servers": [...],
    "layout": [...],
    "editorPin": "1234",
    "theme": "light",
    "version": "1.0.0"
  }
}
```

**Champs requis:**
- `name` (string) : Nom de la sauvegarde (max 100 caractères)
- `data` (object) : Configuration complète de l'app
  - `servers` (array) : Liste des serveurs configurés
  - `layout` (array) : Layout de la page d'accueil
  - `editorPin` (string) : Code PIN de l'éditeur
  - `theme` (string) : Thème de l'app ('light' | 'dark')
  - `version` (string) : Version de l'app

**Response 201:**
```json
{
  "success": true,
  "backup": {
    "id": "backup-1737288600000",
    "name": "Backup 19/01/2025 10:30",
    "createdAt": "2025-01-19T10:30:00Z",
    "size": 2048,
    "serversCount": 2,
    "layoutElementsCount": 15
  },
  "message": "Backup created successfully"
}
```

**Response 400:**
```json
{
  "error": "Invalid backup data",
  "code": "INVALID_DATA",
  "details": [
    "Field 'name' is required",
    "Field 'data.servers' must be an array"
  ],
  "timestamp": "2025-01-19T10:30:00Z"
}
```

---

### 4. DELETE `/settings/backups/:id`

Supprime une sauvegarde spécifique.

**Request:**
```
DELETE /settings/backups/backup-1737288600000
Headers:
  X-API-Key: <api-key>
```

**Response 200:**
```json
{
  "success": true,
  "message": "Backup deleted successfully",
  "deletedId": "backup-1737288600000",
  "timestamp": "2025-01-19T10:30:00Z"
}
```

**Response 404:**
```json
{
  "error": "Backup not found",
  "code": "BACKUP_NOT_FOUND",
  "timestamp": "2025-01-19T10:30:00Z"
}
```

---

## 💾 Stockage côté serveur

### Recommandations

**Option 1 : Fichiers JSON**
```
/path/to/server/data/backups/
├── backup-1737288600000.json
├── backup-1737202200000.json
└── ...
```

**Option 2 : Base de données**
```sql
CREATE TABLE app_backups (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL,
  data JSON NOT NULL,
  size INTEGER,
  servers_count INTEGER,
  layout_elements_count INTEGER
);
```

### Limite de stockage

- **Nombre max de backups** : 50 par serveur (configurable)
- **Taille max par backup** : 5 MB
- **Rotation automatique** : Supprimer les plus anciennes si limite atteinte

---

## 🔒 Sécurité

### Validation des données

Côté serveur, valider :
1. **Structure du JSON** :
   - `data.servers` est un array
   - `data.layout` est un array
   - `data.editorPin` est une string de 4 caractères
   - `data.theme` est 'light' ou 'dark'
   - `data.version` est une string

2. **Contenu** :
   - Les URLs des serveurs sont valides
   - Les API Keys sont des strings non vides
   - Les éléments de layout ont les champs requis

3. **Sécurité** :
   - Ne pas exposer les API Keys dans les logs
   - Limiter la taille des backups
   - Rate limiting sur les créations (max 10/heure)

### Gestion des API Keys

**Important** : Les API Keys sont sauvegardées dans les backups. Options :
1. **Chiffrer les backups** (recommandé)
2. **Masquer les API Keys** lors de la récupération (remplacer par `***`)
3. **Demander confirmation** avant de restaurer un backup avec des API Keys

---

## 📝 Exemple d'implémentation (Node.js/Express)

```javascript
const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

const BACKUPS_DIR = path.join(__dirname, '../data/backups');
const MAX_BACKUPS = 50;

// GET /settings/backups - Liste toutes les sauvegardes
router.get('/backups', async (req, res) => {
  try {
    const files = await fs.readdir(BACKUPS_DIR);
    const backups = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(BACKUPS_DIR, file);
        const content = await fs.readFile(filePath, 'utf8');
        const backup = JSON.parse(content);

        backups.push({
          id: backup.id,
          name: backup.name,
          createdAt: backup.createdAt,
          size: Buffer.byteLength(content, 'utf8'),
          serversCount: backup.data.servers.length,
          layoutElementsCount: backup.data.layout.length,
        });
      }
    }

    backups.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      backups,
      total: backups.length,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to list backups',
      code: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString(),
    });
  }
});

// GET /settings/backups/:id - Récupère une sauvegarde
router.get('/backups/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const filePath = path.join(BACKUPS_DIR, `${id}.json`);

    const content = await fs.readFile(filePath, 'utf8');
    const backup = JSON.parse(content);

    res.json(backup);
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.status(404).json({
        error: 'Backup not found',
        code: 'BACKUP_NOT_FOUND',
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(500).json({
        error: 'Failed to retrieve backup',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString(),
      });
    }
  }
});

// POST /settings/backups - Crée une sauvegarde
router.post('/backups', async (req, res) => {
  try {
    const { name, data } = req.body;

    // Validation
    if (!name || !data) {
      return res.status(400).json({
        error: 'Missing required fields',
        code: 'INVALID_DATA',
        timestamp: new Date().toISOString(),
      });
    }

    const id = `backup-${Date.now()}`;
    const backup = {
      id,
      name,
      createdAt: new Date().toISOString(),
      data,
    };

    // Vérifier le nombre de backups
    const files = await fs.readdir(BACKUPS_DIR);
    if (files.length >= MAX_BACKUPS) {
      // Supprimer le plus ancien
      // ... (implémenter la logique)
    }

    // Sauvegarder
    const filePath = path.join(BACKUPS_DIR, `${id}.json`);
    await fs.writeFile(filePath, JSON.stringify(backup, null, 2), 'utf8');

    res.status(201).json({
      success: true,
      backup: {
        id,
        name,
        createdAt: backup.createdAt,
        size: Buffer.byteLength(JSON.stringify(backup), 'utf8'),
        serversCount: data.servers.length,
        layoutElementsCount: data.layout.length,
      },
      message: 'Backup created successfully',
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create backup',
      code: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString(),
    });
  }
});

// DELETE /settings/backups/:id - Supprime une sauvegarde
router.delete('/backups/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const filePath = path.join(BACKUPS_DIR, `${id}.json`);

    await fs.unlink(filePath);

    res.json({
      success: true,
      message: 'Backup deleted successfully',
      deletedId: id,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.status(404).json({
        error: 'Backup not found',
        code: 'BACKUP_NOT_FOUND',
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(500).json({
        error: 'Failed to delete backup',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString(),
      });
    }
  }
});

module.exports = router;
```

---

## ✅ Checklist d'implémentation

### Côté serveur :
- [ ] Créer le dossier `/data/backups`
- [ ] Implémenter `GET /settings/backups`
- [ ] Implémenter `GET /settings/backups/:id`
- [ ] Implémenter `POST /settings/backups`
- [ ] Implémenter `DELETE /settings/backups/:id`
- [ ] Ajouter la validation des données
- [ ] Implémenter la limite de backups
- [ ] Tester avec Postman/curl
- [ ] Ajouter au Swagger/OpenAPI

### Côté app :
- [ ] Ajouter les types TypeScript
- [ ] Implémenter les méthodes dans MediaServerAPI
- [ ] Créer l'UI dans SettingsScreen
- [ ] Tester la sauvegarde
- [ ] Tester l'import
- [ ] Tester la suppression

---

**Note** : Cette documentation est prête à être utilisée pour implémenter les routes dans le projet du média server.
