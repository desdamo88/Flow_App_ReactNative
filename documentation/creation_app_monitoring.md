# Guide Technique - Création des Applications de Monitoring
## InteractStudio / CreaFlow Media Server

Ce document contient toutes les informations techniques nécessaires pour créer les applications de monitoring et contrôle à distance (Electron Desktop + React Native Mobile).

---

## 📐 Architecture Globale

```
┌──────────────────────────────────────┐
│   MÉDIA SERVER (InteractStudio)      │
│   (192.168.x.x)                      │
│                                      │
│   ├─ API REST (Express)              │ ← Port 3100
│   ├─ WebSocket Server                │ ← Port 3100
│   ├─ Gestion des Écrans              │
│   ├─ Diffusion des Scènes            │
│   └─ Base de Données                 │
└────────────┬─────────────────────────┘
             │
             │ HTTP + WebSocket (API Key)
             │
      ┌──────┴───────┐
      │              │
┌─────▼──────┐  ┌───▼─────────┐
│  Electron  │  │ React Native│
│  (Desktop) │  │   (Mobile)  │
│            │  │             │
│  CLIENTS   │  │  CLIENTS    │
└────────────┘  └─────────────┘
```

**Points clés :**
- Le média server **InteractStudio/CreaFlow** expose une API REST + WebSocket
- Les apps **Electron** et **React Native** sont de simples **clients**
- Elles ont les **mêmes fonctionnalités** : monitoring + contrôle
- Pas de suppression de scènes/écrans (lecture + contrôle uniquement)

---

## 🔌 API REST - Spécifications Complètes

### Base URL
```
http://{server-ip}:3100
```

### Authentification

**Header requis** (toutes les routes sauf `/health` et `/auth`) :
```
X-API-Key: <votre-api-key>
```

### Endpoints disponibles

#### **1. Authentication (`/auth`)**

##### GET `/auth/api-key`
Récupérer l'API Key actuelle (accès local uniquement)

**Response 200:**
```json
{
  "apiKey": "a1b2c3d4-e5f6-g7h8-i9j0-k1l2m3n4o5p6",
  "name": "Default API Key",
  "createdAt": "2025-01-18T10:30:00Z",
  "isActive": true
}
```

##### POST `/auth/api-key/generate`
Générer une nouvelle API Key (révoque l'ancienne)

**Request:**
```json
{
  "name": "My Control App"
}
```

**Response 200:**
```json
{
  "apiKey": "new-generated-uuid",
  "createdAt": "2025-01-18T10:30:00Z"
}
```

##### POST `/auth/api-key/revoke`
Révoquer l'API Key actuelle

**Response 200:**
```json
{
  "success": true,
  "message": "API key revoked successfully"
}
```

---

#### **2. Server Info (`/server`)**

##### GET `/server/info`
Informations sur le média server

**Response 200:**
```json
{
  "id": "interactstudio-server",
  "name": "InteractStudio / CreaFlow",
  "version": "1.0.0",
  "status": "online",
  "uptime": 86400,
  "systemInfo": {
    "platform": "darwin",
    "arch": "x64",
    "hostname": "media-server",
    "memoryUsage": 62.8,
    "cpuUsage": 0.5,
    "nodeVersion": "v18.20.8",
    "electronVersion": "28.1.0"
  },
  "activeProject": {
    "id": "project-uuid",
    "name": "My Event",
    "path": "/path/to/project",
    "scenesCount": 25
  }
}
```

##### GET `/server/stats`
Statistiques en temps réel

**Response 200:**
```json
{
  "totalScreens": 8,
  "connectedScreens": 7,
  "scenesCount": 25,
  "globalStatus": "ok"
}
```

---

#### **3. Screens/Displays (`/screens`)**

##### GET `/screens`
Liste tous les écrans/displays configurés

**Query params:**
- `status` : `connected` | `disconnected` (optionnel)

**Response 200:**
```json
{
  "displays": [
    {
      "id": "display-1",
      "screenId": "screen-0",
      "name": "Display 1",
      "enabled": true,
      "resolution": {
        "width": 1920,
        "height": 1080
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "currentScene": {
        "id": "scene-uuid",
        "name": "Intro Video",
        "duration": null
      },
      "windowStatus": "closed",
      "lastUpdate": "2025-01-18T10:30:00Z"
    }
  ],
  "total": 8,
  "activeCount": 7
}
```

##### GET `/screens/:id`
Détails d'un écran spécifique

**Response 200:**
```json
{
  "id": "display-1",
  "screenId": "screen-0",
  "name": "Display 1",
  "enabled": true,
  "resolution": {
    "width": 1920,
    "height": 1080
  },
  "position": {
    "x": 0,
    "y": 0
  },
  "currentScene": {
    "id": "scene-uuid",
    "name": "Intro Video",
    "elementsCount": 5
  },
  "windowStatus": "closed",
  "specs": {
    "resolution": "1920x1080",
    "aspectRatio": "16:9",
    "refreshRate": 60,
    "connectionType": "HDMI",
    "orientation": 0
  }
}
```

---

#### **4. Control (`/control`)**

##### POST `/control/screen/:id/load-scene`
Charger une scène sur un écran

**Request:**
```json
{
  "sceneId": "scene-uuid",
  "autoplay": true
}
```

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "load-scene",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/open`
Ouvrir la fenêtre d'affichage pour un écran

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "open",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/close`
Fermer la fenêtre d'affichage pour un écran

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "close",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/play`
Lancer la lecture de la scène

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "play",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/pause`
Mettre en pause la lecture

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "pause",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/stop`
Arrêter complètement la lecture

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "stop",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/next`
Passer à la scène suivante dans la playlist

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "next",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/previous`
Revenir à la scène précédente dans la playlist

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "previous",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

##### POST `/control/screen/:id/volume`
Régler le volume audio de l'écran

**Request:**
```json
{
  "volume": 75
}
```

**Response 200:**
```json
{
  "success": true,
  "screenId": "display-1",
  "action": "volume",
  "timestamp": "2025-01-18T10:30:00Z",
  "data": { "volume": 75 }
}
```

**Response 400 (volume invalide):**
```json
{
  "error": "Volume must be between 0 and 100",
  "code": "INVALID_VOLUME",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

---

#### **5. Scenes (`/scenes`)**

##### GET `/scenes`
Liste toutes les scènes du projet actif

**Query params:**
- `search` : Recherche par nom (optionnel)

**Response 200:**
```json
{
  "scenes": [
    {
      "id": "scene-uuid",
      "name": "Intro Video",
      "order": 0,
      "elementsCount": 5,
      "type": "composition",
      "resolution": "1920x1080",
      "createdAt": "2025-01-18T10:30:00Z"
    }
  ],
  "total": 25
}
```

##### GET `/scenes/:id`
Détails d'une scène spécifique

**Response 200:**
```json
{
  "id": "scene-uuid",
  "name": "Intro Video",
  "order": 0,
  "type": "composition",
  "resolution": "1920x1080",
  "elements": [
    {
      "id": "element-uuid",
      "type": "video",
      "name": "Background",
      "visible": true,
      "position": { "x": 0, "y": 0 },
      "size": { "width": 1920, "height": 1080 },
      "src": "media://path/to/video.mp4"
    }
  ],
  "createdAt": "2025-01-18T10:30:00Z"
}
```

---

## 🔄 WebSocket - Spécifications

### Connexion

**URL:**
```
ws://{server-ip}:3100?apiKey=<your-api-key>
```

**Authentification:** via query parameter `apiKey`

### Messages Client → Serveur

#### Subscribe aux événements
```json
{
  "action": "subscribe",
  "channels": ["screens", "errors", "server"]
}
```

**Channels disponibles:**
- `screens` : Tous les événements liés aux écrans
- `server` : Événements serveur
- `errors` : Erreurs
- `screen:{id}` : Événements d'un écran spécifique

#### Unsubscribe
```json
{
  "action": "unsubscribe",
  "channels": ["screen:display-1"]
}
```

#### Ping (keepalive)
```json
{
  "action": "ping"
}
```

**Response:**
```json
{
  "action": "pong",
  "timestamp": "2025-01-18T10:30:00Z"
}
```

### Messages Serveur → Client

#### Format général
```json
{
  "event": "event-type",
  "data": { /* event data */ },
  "timestamp": "2025-01-18T10:30:00Z"
}
```

#### Types d'événements

**`server:status`** - Changement de statut du serveur
```json
{
  "event": "server:status",
  "data": {
    "status": "connected",
    "timestamp": "2025-01-18T10:30:00Z"
  }
}
```

**`screen:status`** - Changement de statut d'un écran
```json
{
  "event": "screen:status",
  "data": {
    "screenId": "display-1",
    "serverId": "server-uuid",
    "status": "connected",
    "timestamp": "2025-01-18T10:30:00Z"
  }
}
```

**`screen:playback`** - Changement de lecture
```json
{
  "event": "screen:playback",
  "data": {
    "screenId": "display-1",
    "playbackStatus": "playing",
    "currentScene": {
      "id": "scene-uuid",
      "name": "Scene Name",
      "position": 45,
      "duration": 120
    }
  }
}
```

**`scene:changed`** - Scène modifiée
```json
{
  "event": "scene:changed",
  "data": {
    "sceneId": "scene-uuid",
    "action": "updated"
  }
}
```

**`display:opened`** / **`display:closed`** - Fenêtre ouverte/fermée
```json
{
  "event": "display:opened",
  "data": {
    "screenId": "display-1"
  }
}
```

---

## 💻 Client API TypeScript (Partagé)

### Service API complet

```typescript
import axios, { AxiosInstance } from 'axios';

export interface ServerConfig {
  serverUrl: string;
  wsUrl: string;
  apiKey: string;
}

export class MediaServerAPI {
  private http: AxiosInstance;
  private wsUrl: string;
  private apiKey: string;
  private ws: WebSocket | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private messageHandlers: ((data: any) => void)[] = [];

  constructor(config: ServerConfig) {
    this.wsUrl = config.wsUrl;
    this.apiKey = config.apiKey;

    this.http = axios.create({
      baseURL: config.serverUrl,
      timeout: 5000,
      headers: {
        'X-API-Key': config.apiKey,
        'Content-Type': 'application/json'
      }
    });
  }

  // ========================================
  // HTTP REQUESTS
  // ========================================

  private async request(method: string, endpoint: string, data?: any) {
    const response = await this.http.request({
      method,
      url: endpoint,
      data
    });
    return response.data;
  }

  // Server
  async getServerInfo() {
    return this.request('GET', '/server/info');
  }

  async getServerStats() {
    return this.request('GET', '/server/stats');
  }

  // Screens
  async getScreens(status?: 'connected' | 'disconnected') {
    const params = status ? `?status=${status}` : '';
    return this.request('GET', `/screens${params}`);
  }

  async getScreen(id: string) {
    return this.request('GET', `/screens/${id}`);
  }

  // Scenes
  async getScenes(search?: string) {
    const params = search ? `?search=${search}` : '';
    return this.request('GET', `/scenes${params}`);
  }

  async getScene(id: string) {
    return this.request('GET', `/scenes/${id}`);
  }

  // Control
  async loadScene(screenId: string, sceneId: string, autoplay = true) {
    return this.request('POST', `/control/screen/${screenId}/load-scene`, {
      sceneId,
      autoplay
    });
  }

  async openScreen(screenId: string) {
    return this.request('POST', `/control/screen/${screenId}/open`);
  }

  async closeScreen(screenId: string) {
    return this.request('POST', `/control/screen/${screenId}/close`);
  }

  async playScreen(screenId: string) {
    return this.request('POST', `/control/screen/${screenId}/play`);
  }

  async pauseScreen(screenId: string) {
    return this.request('POST', `/control/screen/${screenId}/pause`);
  }

  async stopScreen(screenId: string) {
    return this.request('POST', `/control/screen/${screenId}/stop`);
  }

  async nextScene(screenId: string) {
    return this.request('POST', `/control/screen/${screenId}/next`);
  }

  async previousScene(screenId: string) {
    return this.request('POST', `/control/screen/${screenId}/previous`);
  }

  async setVolume(screenId: string, volume: number) {
    return this.request('POST', `/control/screen/${screenId}/volume`, { volume });
  }

  // ========================================
  // WEBSOCKET
  // ========================================

  connectWebSocket(onMessage: (data: any) => void) {
    this.messageHandlers.push(onMessage);

    this.ws = new WebSocket(`${this.wsUrl}?apiKey=${this.apiKey}`);

    this.ws.onopen = () => {
      console.log('[WebSocket] Connected');
      this.reconnectTimeout && clearTimeout(this.reconnectTimeout);

      // Auto-subscribe to common channels
      this.subscribe(['screens', 'server', 'errors']);
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.messageHandlers.forEach(handler => handler(message));
      } catch (error) {
        console.error('[WebSocket] Failed to parse message:', error);
      }
    };

    this.ws.onclose = () => {
      console.log('[WebSocket] Disconnected, reconnecting in 5s...');
      this.reconnectTimeout = setTimeout(() => {
        this.connectWebSocket(onMessage);
      }, 5000);
    };

    this.ws.onerror = (error) => {
      console.error('[WebSocket] Error:', error);
    };
  }

  disconnectWebSocket() {
    this.reconnectTimeout && clearTimeout(this.reconnectTimeout);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.messageHandlers = [];
  }

  subscribe(channels: string[]) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        action: 'subscribe',
        channels
      }));
    }
  }

  unsubscribe(channels: string[]) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        action: 'unsubscribe',
        channels
      }));
    }
  }
}
```

---

## 📱 Application Electron (Desktop)

### Structure du projet

```
monitoring-app-electron/
├── package.json
├── tsconfig.json
├── src/
│   ├── main/
│   │   └── index.ts              # Main process
│   ├── renderer/
│   │   ├── App.tsx               # Root component
│   │   ├── index.tsx             # Entry point
│   │   ├── pages/
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── ScreensPage.tsx
│   │   │   ├── ScenesPage.tsx
│   │   │   ├── ControlPage.tsx
│   │   │   └── SettingsPage.tsx
│   │   ├── components/
│   │   │   ├── ScreenCard.tsx
│   │   │   ├── SceneCard.tsx
│   │   │   ├── StatusIndicator.tsx
│   │   │   └── Layout.tsx
│   │   ├── hooks/
│   │   │   └── useMediaServer.ts
│   │   └── services/
│   │       └── mediaServerAPI.ts  # API client
│   └── types/
│       └── index.ts               # Shared types
└── ...
```

### Hook React pour l'API

```typescript
// src/renderer/hooks/useMediaServer.ts
import { useEffect, useState } from 'react';
import { MediaServerAPI, ServerConfig } from '../services/mediaServerAPI';

export function useMediaServer(config: ServerConfig) {
  const [api] = useState(() => new MediaServerAPI(config));
  const [screens, setScreens] = useState<any[]>([]);
  const [scenes, setScenes] = useState<any[]>([]);
  const [serverInfo, setServerInfo] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Charger les données initiales
    const fetchData = async () => {
      try {
        const [info, screensData, scenesData] = await Promise.all([
          api.getServerInfo(),
          api.getScreens(),
          api.getScenes()
        ]);

        setServerInfo(info);
        setScreens(screensData.displays || []);
        setScenes(scenesData.scenes || []);
        setIsConnected(true);
        setError(null);
      } catch (err: any) {
        setError(err.message);
        setIsConnected(false);
      }
    };

    fetchData();

    // Connexion WebSocket
    api.connectWebSocket((message) => {
      console.log('[WebSocket Event]', message);

      // Mettre à jour les données selon les événements
      if (message.event === 'screen:status' || message.event === 'screen:playback') {
        fetchData(); // Reload screens
      }
      if (message.event === 'scene:changed') {
        fetchData(); // Reload scenes
      }
    });

    return () => {
      api.disconnectWebSocket();
    };
  }, [api]);

  return {
    api,
    screens,
    scenes,
    serverInfo,
    isConnected,
    error
  };
}
```

### Page Dashboard exemple

```typescript
// src/renderer/pages/DashboardPage.tsx
import React from 'react';
import { useMediaServer } from '../hooks/useMediaServer';

export function DashboardPage() {
  const { serverInfo, screens, scenes, isConnected, error } = useMediaServer({
    serverUrl: 'http://192.168.1.100:3100',
    wsUrl: 'ws://192.168.1.100:3100',
    apiKey: 'your-api-key'
  });

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!isConnected || !serverInfo) {
    return <div>Connecting...</div>;
  }

  const connectedScreens = screens.filter(s => s.windowStatus === 'open').length;

  return (
    <div className="dashboard">
      <h1>Media Server Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Server Status</h3>
          <p className="status-ok">{serverInfo.status}</p>
        </div>

        <div className="stat-card">
          <h3>Screens</h3>
          <p>{connectedScreens} / {screens.length}</p>
        </div>

        <div className="stat-card">
          <h3>Scenes</h3>
          <p>{scenes.length}</p>
        </div>

        <div className="stat-card">
          <h3>Uptime</h3>
          <p>{Math.floor(serverInfo.uptime / 3600)}h</p>
        </div>
      </div>

      <div className="screens-section">
        <h2>Screens</h2>
        <div className="screens-grid">
          {screens.map(screen => (
            <ScreenCard key={screen.id} screen={screen} />
          ))}
        </div>
      </div>
    </div>
  );
}
```

### Stockage de la configuration

```typescript
// src/renderer/utils/config.ts
import Store from 'electron-store';

interface AppConfig {
  serverUrl: string;
  wsUrl: string;
  apiKey: string;
}

const store = new Store<AppConfig>();

export const loadConfig = (): AppConfig | null => {
  return store.get('serverConfig');
};

export const saveConfig = (config: AppConfig): void => {
  store.set('serverConfig', config);
};
```

---

## 📱 Application React Native (Mobile)

### Structure du projet

```
monitoring-app-mobile/
├── package.json
├── tsconfig.json
├── App.tsx
├── src/
│   ├── screens/
│   │   ├── DashboardScreen.tsx
│   │   ├── ScreensScreen.tsx
│   │   ├── ScenesScreen.tsx
│   │   ├── ControlScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── components/
│   │   ├── ScreenCard.tsx
│   │   ├── SceneCard.tsx
│   │   └── StatusIndicator.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── hooks/
│   │   └── useMediaServer.ts
│   ├── services/
│   │   └── mediaServerAPI.ts      # Same as Electron
│   └── types/
│       └── index.ts
└── ...
```

### Stockage de la configuration (React Native)

```typescript
// src/utils/config.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ServerConfig {
  serverUrl: string;
  wsUrl: string;
  apiKey: string;
}

export const loadConfig = async (): Promise<ServerConfig | null> => {
  try {
    const config = await AsyncStorage.getItem('serverConfig');
    return config ? JSON.parse(config) : null;
  } catch (error) {
    console.error('Failed to load config:', error);
    return null;
  }
};

export const saveConfig = async (config: ServerConfig): Promise<void> => {
  try {
    await AsyncStorage.setItem('serverConfig', JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save config:', error);
  }
};
```


```typescript
// src/screens/SettingsScreen.tsx
import React, { useState } from 'react';
import { View, TextInput, Button } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { saveConfig } from '../utils/config';

export function SettingsScreen() {
  const [serverUrl, setServerUrl] = useState('http://192.168.1.100:3100');
  const [apiKey, setApiKey] = useState('');
  const [scanning, setScanning] = useState(false);

  const handleScan = ({ data }: { data: string }) => {
    try {
      const config = JSON.parse(data);
      setServerUrl(config.serverUrl);
      setApiKey(config.apiKey);
      setScanning(false);
    } catch (error) {
      console.error('Invalid QR code');
    }
  };

  const handleSave = async () => {
    await saveConfig({
      serverUrl,
      wsUrl: serverUrl.replace('http', 'ws'),
      apiKey
    });
    // Navigate back or show success
  };

  if (scanning) {
    return (
      <BarCodeScanner
        onBarCodeScanned={handleScan}
        style={{ flex: 1 }}
      />
    );
  }

  return (
    <View>
      <TextInput
        value={serverUrl}
        onChangeText={setServerUrl}
        placeholder="Server URL"
      />
      <TextInput
        value={apiKey}
        onChangeText={setApiKey}
        placeholder="API Key"
        secureTextEntry
      />
      <Button title="Scan QR Code" onPress={() => setScanning(true)} />
      <Button title="Save" onPress={handleSave} />
    </View>
  );
}
```

---

## 🔧 Configuration Initiale des Apps

### 1. Première configuration (page Settings)

L'utilisateur doit configurer :
- **Server URL** : `http://192.168.x.x:3100`
- **WebSocket URL** : `ws://192.168.x.x:3100`
- **API Key** : À obtenir du serveur


Format du QR Code :
```json
{
  "serverUrl": "http://192.168.1.100:3100",
  "wsUrl": "ws://192.168.1.100:3100",
  "apiKey": "generated-api-key"
}
```

**Génération côté serveur (optionnel)** :
```typescript
import QRCode from 'qrcode';

const config = {
  serverUrl: 'http://192.168.1.100:3100',
  wsUrl: 'ws://192.168.1.100:3100',
  apiKey: apiKeyService.getCurrentKey()
};

const qrCode = await QRCode.toDataURL(JSON.stringify(config));
// Afficher le QR Code dans l'UI
```

---

## 📋 Checklist pour créer les apps


- [ ] Créer le projet  React + TypeScript
- [ ] Installer :, `react`, `axios`, `electron-store`
- [ ] Copier le service `mediaServerAPI.ts`
- [ ] Créer le hook `useMediaServer.ts`
- [ ] Créer les pages : Dashboard, Screens, Scenes, Control, Settings
- [ ] Implémenter le stockage de config avec `electron-store`
- [ ] Tester la connexion HTTP et WebSocket

### App React Native

- [ ] Créer le projet React Native + TypeScript
- [ ] Installer : `react-native`, `axios`, `@react-native-async-storage/async-storage`
- [ ] Installer pour QR Code : `expo-barcode-scanner` ou `react-native-camera`
- [ ] Copier le service `mediaServerAPI.ts`
- [ ] Créer le hook `useMediaServer.ts`
- [ ] Créer les screens : Dashboard, Screens, Scenes, Control, Settings
- [ ] Implémenter le stockage de config avec `AsyncStorage`
- [ ] Implémenter le scan QR Code
- [ ] Tester la connexion HTTP et WebSocket

---

## ⚠️ Points d'attention

### Gestion des erreurs

```typescript
try {
  const screens = await api.getScreens();
} catch (error: any) {
  if (error.response?.status === 401) {
    // API Key invalide
    console.error('Invalid API Key');
  } else if (error.code === 'ECONNREFUSED') {
    // Serveur inaccessible
    console.error('Cannot connect to server');
  } else {
    console.error('Unknown error:', error);
  }
}
```

### WebSocket reconnexion

- Reconnexion automatique après 5 secondes
- Keepalive ping toutes les 30 secondes (optionnel)
- Re-subscribe aux channels après reconnexion

### Mode hors-ligne

- Afficher un indicateur de connexion
- Désactiver les contrôles si déconnecté
- Mettre en cache les dernières données reçues

### Performance

- Debouncer les rafraîchissements (max 1/seconde)
- Lazy loading pour les listes longues
- Pagination si > 50 items

---

## 📚 Ressources

- **Swagger UI** : http://localhost:3100/api-docs
- **Documentation technique** : `src/main/api/README.md`
- **Types TypeScript** : `src/main/api/types/index.ts`

---

**Prêt à créer les applications de monitoring !** 🚀
