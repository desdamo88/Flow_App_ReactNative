/**
 * Contexte global de l'application Flow App
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  MediaServer,
  LayoutElement,
  GridConfig,
  ServerInfo,
  Display,
  Scene,
  WebSocketMessage,
} from '../types';
import { StorageService } from '../services/StorageService';
import { MediaServerAPI, MediaServerConfig } from '../services/MediaServerAPI';

interface AppContextValue {
  // État
  servers: MediaServer[];
  activeServer: MediaServer | null;
  layout: LayoutElement[];
  gridConfig: GridConfig;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;

  // Données du serveur
  serverInfo: ServerInfo | null;
  displays: Display[];
  scenes: Scene[];

  // API client
  api: MediaServerAPI | null;

  // Méthodes - Serveurs
  addServer: (server: MediaServer) => Promise<void>;
  removeServer: (serverId: string) => Promise<void>;
  updateServer: (serverId: string, updates: Partial<MediaServer>) => Promise<void>;
  setActiveServer: (serverId: string) => Promise<void>;

  // Méthodes - Layout
  updateLayout: (layout: LayoutElement[]) => Promise<void>;
  addLayoutElement: (element: LayoutElement) => Promise<void>;
  removeLayoutElement: (elementId: string) => Promise<void>;
  updateLayoutElement: (elementId: string, updates: Partial<LayoutElement>) => Promise<void>;
  reorderLayout: (layout: LayoutElement[]) => Promise<void>;

  // Méthodes - Grid Config
  updateGridConfig: (gridConfig: GridConfig) => Promise<void>;

  // Méthodes - Données
  refreshData: () => Promise<void>;
  executeAction: (screenId: string, action: string, params?: any) => Promise<void>;

  // Méthodes - Utilitaires
  clearError: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [servers, setServers] = useState<MediaServer[]>([]);
  const [activeServer, setActiveServerState] = useState<MediaServer | null>(null);
  const [layout, setLayout] = useState<LayoutElement[]>([]);
  const [gridConfig, setGridConfig] = useState<GridConfig>({
    columns: 6,
    rows: 10,
    gap: 10,
    minCellHeight: 80,
  });
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);
  const [displays, setDisplays] = useState<Display[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);

  const [api, setApi] = useState<MediaServerAPI | null>(null);

  // ========================================
  // INITIALISATION
  // ========================================

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setIsLoading(true);
      const config = await StorageService.loadConfig();

      setServers(config.servers);
      setLayout(config.layout);
      if (config.gridConfig) {
        setGridConfig(config.gridConfig);
      }

      const active = config.servers.find((s) => s.isActive) || null;
      setActiveServerState(active);

      if (active) {
        await connectToServer(active);
      }
    } catch (err: any) {
      console.error('[AppContext] Initialization failed:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // CONNEXION AU SERVEUR
  // ========================================

  const connectToServer = async (server: MediaServer) => {
    try {
      console.log('[AppContext] Connecting to server:', server.name, server.url);

      // Déconnecter l'ancien API si existant
      if (api) {
        api.disconnectWebSocket();
      }

      // Créer une nouvelle instance de l'API
      const config: MediaServerConfig = {
        serverUrl: server.url,
        wsUrl: server.wsUrl,
        apiKey: server.apiKey,
      };

      const newApi = new MediaServerAPI(config);
      setApi(newApi);

      // Charger les données initiales avec un timeout
      console.log('[AppContext] Fetching server data...');
      await fetchServerData(newApi);

      // Connecter le WebSocket
      console.log('[AppContext] Connecting WebSocket...');
      newApi.connectWebSocket(handleWebSocketMessage);

      setIsConnected(true);
      setError(null);

      console.log('[AppContext] Successfully connected to server:', server.name);
    } catch (err: any) {
      console.error('[AppContext] Connection failed:', err);
      const errorMessage = err.message || 'Failed to connect to server';
      setError(errorMessage);
      setIsConnected(false);
      throw new Error(errorMessage);
    }
  };

  const fetchServerData = async (apiInstance: MediaServerAPI) => {
    try {
      const [info, displaysData, scenesData] = await Promise.all([
        apiInstance.getServerInfo(),
        apiInstance.getScreens(),
        apiInstance.getScenes(),
      ]);

      setServerInfo(info);
      setDisplays(displaysData.displays || []);
      setScenes(scenesData.scenes || []);
    } catch (err: any) {
      console.error('[AppContext] Failed to fetch server data:', err);
      throw err;
    }
  };

  // ========================================
  // WEBSOCKET
  // ========================================

  const handleWebSocketMessage = (message: WebSocketMessage) => {
    console.log('[AppContext] WebSocket message:', message.event);

    switch (message.event) {
      case 'screen:status':
      case 'screen:playback':
      case 'display:opened':
      case 'display:closed':
        // Rafraîchir les displays
        if (api) {
          api.getScreens().then((data) => setDisplays(data.displays || []));
        }
        break;

      case 'scene:changed':
        // Rafraîchir les scènes
        if (api) {
          api.getScenes().then((data) => setScenes(data.scenes || []));
        }
        break;

      case 'server:status':
        // Mettre à jour le statut de connexion
        setIsConnected(message.data.status === 'connected');
        break;
    }
  };

  // ========================================
  // MÉTHODES - SERVEURS
  // ========================================

  const addServer = async (server: MediaServer) => {
    try {
      console.log('[AppContext] Adding server to storage:', server.name);
      await StorageService.addServer(server);

      console.log('[AppContext] Loading updated server list');
      const updatedServers = await StorageService.loadServers();
      setServers(updatedServers);

      // Si c'est le premier serveur, le connecter automatiquement
      if (updatedServers.length === 1) {
        console.log('[AppContext] First server added, connecting...');
        await setActiveServer(server.id);
      }

      console.log('[AppContext] Server added successfully:', server.name);
    } catch (err: any) {
      console.error('[AppContext] Failed to add server:', err);
      const errorMessage = err.message || 'Failed to add server';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const removeServer = async (serverId: string) => {
    try {
      await StorageService.removeServer(serverId);
      const updatedServers = await StorageService.loadServers();
      setServers(updatedServers);

      // Si on supprime le serveur actif
      if (activeServer?.id === serverId) {
        if (api) {
          api.disconnectWebSocket();
        }
        setApi(null);
        setIsConnected(false);
        setServerInfo(null);
        setDisplays([]);
        setScenes([]);

        const newActive = updatedServers.find((s) => s.isActive);
        setActiveServerState(newActive || null);

        if (newActive) {
          await connectToServer(newActive);
        }
      }
    } catch (err: any) {
      console.error('[AppContext] Failed to remove server:', err);
      setError(err.message);
      throw err;
    }
  };

  const updateServer = async (serverId: string, updates: Partial<MediaServer>) => {
    try {
      await StorageService.updateServer(serverId, updates);
      const updatedServers = await StorageService.loadServers();
      setServers(updatedServers);

      // Si on met à jour le serveur actif, reconnecter
      if (activeServer?.id === serverId) {
        const updated = updatedServers.find((s) => s.id === serverId);
        if (updated) {
          setActiveServerState(updated);
          await connectToServer(updated);
        }
      }
    } catch (err: any) {
      console.error('[AppContext] Failed to update server:', err);
      setError(err.message);
      throw err;
    }
  };

  const setActiveServer = async (serverId: string) => {
    try {
      await StorageService.setActiveServer(serverId);
      const updatedServers = await StorageService.loadServers();
      setServers(updatedServers);

      const newActive = updatedServers.find((s) => s.id === serverId);
      if (newActive) {
        setActiveServerState(newActive);
        await connectToServer(newActive);
      }
    } catch (err: any) {
      console.error('[AppContext] Failed to set active server:', err);
      setError(err.message);
      throw err;
    }
  };

  // ========================================
  // MÉTHODES - LAYOUT
  // ========================================

  const updateLayout = async (newLayout: LayoutElement[]) => {
    try {
      await StorageService.saveLayout(newLayout);
      setLayout(newLayout);
    } catch (err: any) {
      console.error('[AppContext] Failed to update layout:', err);
      setError(err.message);
      throw err;
    }
  };

  const addLayoutElement = async (element: LayoutElement) => {
    try {
      await StorageService.addLayoutElement(element);
      const updatedLayout = await StorageService.loadLayout();
      setLayout(updatedLayout);
    } catch (err: any) {
      console.error('[AppContext] Failed to add layout element:', err);
      setError(err.message);
      throw err;
    }
  };

  const removeLayoutElement = async (elementId: string) => {
    try {
      await StorageService.removeLayoutElement(elementId);
      const updatedLayout = await StorageService.loadLayout();
      setLayout(updatedLayout);
    } catch (err: any) {
      console.error('[AppContext] Failed to remove layout element:', err);
      setError(err.message);
      throw err;
    }
  };

  const updateLayoutElement = async (elementId: string, updates: Partial<LayoutElement>) => {
    try {
      await StorageService.updateLayoutElement(elementId, updates);
      const updatedLayout = await StorageService.loadLayout();
      setLayout(updatedLayout);
    } catch (err: any) {
      console.error('[AppContext] Failed to update layout element:', err);
      setError(err.message);
      throw err;
    }
  };

  const reorderLayout = async (newLayout: LayoutElement[]) => {
    try {
      await StorageService.reorderLayout(newLayout);
      setLayout(newLayout);
    } catch (err: any) {
      console.error('[AppContext] Failed to reorder layout:', err);
      setError(err.message);
      throw err;
    }
  };

  // ========================================
  // MÉTHODES - GRID CONFIG
  // ========================================

  const updateGridConfig = async (newGridConfig: GridConfig) => {
    try {
      console.log('[AppContext] Updating grid config:', newGridConfig);
      await StorageService.saveGridConfig(newGridConfig);
      setGridConfig(newGridConfig);
      console.log('[AppContext] Grid config updated successfully');
    } catch (err: any) {
      console.error('[AppContext] Failed to update grid config:', err);
      setError(err.message);
      throw err;
    }
  };

  // ========================================
  // MÉTHODES - ACTIONS
  // ========================================

  const refreshData = async () => {
    if (!api) {
      console.warn('[AppContext] No API instance available');
      return;
    }

    try {
      await fetchServerData(api);
    } catch (err: any) {
      console.error('[AppContext] Failed to refresh data:', err);
      setError(err.message);
    }
  };

  const executeAction = async (screenId: string, action: string, params?: any) => {
    if (!api) {
      throw new Error('Not connected to server');
    }

    try {
      switch (action) {
        case 'load-scene':
          await api.loadScene(screenId, params.sceneId, params.autoplay);
          break;
        case 'open':
          await api.openScreen(screenId);
          break;
        case 'close':
          await api.closeScreen(screenId);
          break;
        case 'play':
          await api.playScreen(screenId);
          break;
        case 'pause':
          await api.pauseScreen(screenId);
          break;
        case 'stop':
          await api.stopScreen(screenId);
          break;
        case 'next':
          await api.nextScene(screenId);
          break;
        case 'previous':
          await api.previousScene(screenId);
          break;
        case 'volume':
          await api.setVolume(screenId, params.volume);
          break;
        default:
          throw new Error(`Unknown action: ${action}`);
      }

      console.log('[AppContext] Action executed:', action);
    } catch (err: any) {
      console.error('[AppContext] Failed to execute action:', err);
      setError(err.message);
      throw err;
    }
  };

  // ========================================
  // MÉTHODES - UTILITAIRES
  // ========================================

  const clearError = () => {
    setError(null);
  };

  // ========================================
  // CLEANUP
  // ========================================

  useEffect(() => {
    return () => {
      if (api) {
        api.disconnectWebSocket();
      }
    };
  }, [api]);

  // ========================================
  // CONTEXT VALUE
  // ========================================

  const value: AppContextValue = {
    servers,
    activeServer,
    layout,
    gridConfig,
    isConnected,
    isLoading,
    error,
    serverInfo,
    displays,
    scenes,
    api,
    addServer,
    removeServer,
    updateServer,
    setActiveServer,
    updateLayout,
    addLayoutElement,
    removeLayoutElement,
    updateLayoutElement,
    reorderLayout,
    updateGridConfig,
    refreshData,
    executeAction,
    clearError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// ========================================
// HOOK PERSONNALISÉ
// ========================================

export const useApp = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
