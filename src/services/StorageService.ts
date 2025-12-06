/**
 * Service de stockage local pour la configuration de l'application
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppConfig, MediaServer, LayoutElement, GridConfig } from '../types';

const STORAGE_KEYS = {
  CONFIG: '@flow_app_config',
  SERVERS: '@flow_app_servers',
  LAYOUT: '@flow_app_layout',
  GRID_CONFIG: '@flow_app_grid_config',
  PIN: '@flow_app_pin',
  THEME: '@flow_app_theme',
};

const DEFAULT_PIN = '1234';
const APP_VERSION = '1.0.0';

// Configuration de grille par défaut (adaptée pour iPad)
const DEFAULT_GRID_CONFIG: GridConfig = {
  columns: 6,
  rows: 10,
  gap: 10,
  minCellHeight: 80,
};

export class StorageService {
  // ========================================
  // CONFIGURATION COMPLÈTE
  // ========================================

  static async loadConfig(): Promise<AppConfig> {
    try {
      const [servers, layout, gridConfig, pin, theme] = await Promise.all([
        this.loadServers(),
        this.loadLayout(),
        this.loadGridConfig(),
        this.loadPin(),
        this.loadTheme(),
      ]);

      return {
        servers,
        layout,
        gridConfig,
        editorPin: pin,
        theme,
        version: APP_VERSION,
      };
    } catch (error) {
      console.error('[StorageService] Failed to load config:', error);
      return this.getDefaultConfig();
    }
  }

  static async saveConfig(config: AppConfig): Promise<void> {
    try {
      await Promise.all([
        this.saveServers(config.servers),
        this.saveLayout(config.layout),
        config.gridConfig && this.saveGridConfig(config.gridConfig),
        this.savePin(config.editorPin),
        config.theme && this.saveTheme(config.theme),
      ]);
      console.log('[StorageService] Config saved successfully');
    } catch (error) {
      console.error('[StorageService] Failed to save config:', error);
      throw error;
    }
  }

  static getDefaultConfig(): AppConfig {
    return {
      servers: [],
      layout: [],
      gridConfig: DEFAULT_GRID_CONFIG,
      editorPin: DEFAULT_PIN,
      theme: 'light',
      version: APP_VERSION,
    };
  }

  static async resetConfig(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
      console.log('[StorageService] Config reset successfully');
    } catch (error) {
      console.error('[StorageService] Failed to reset config:', error);
      throw error;
    }
  }

  // ========================================
  // SERVEURS
  // ========================================

  static async loadServers(): Promise<MediaServer[]> {
    try {
      console.log('[StorageService] 📖 loadServers: Reading from AsyncStorage...');
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SERVERS);
      console.log('[StorageService] loadServers: Data retrieved:', data ? `${data.length} chars` : 'null');
      if (!data) {
        console.log('[StorageService] loadServers: No data found, returning empty array');
        return [];
      }
      const parsed = JSON.parse(data);
      console.log('[StorageService] loadServers: Parsed', parsed.length, 'servers');
      return parsed;
    } catch (error) {
      console.error('[StorageService] ❌ Failed to load servers:', error);
      return [];
    }
  }

  static async saveServers(servers: MediaServer[]): Promise<void> {
    try {
      console.log('[StorageService] 💾 saveServers: Saving', servers.length, 'servers');
      const jsonString = JSON.stringify(servers);
      console.log('[StorageService] saveServers: JSON string length:', jsonString.length);
      await AsyncStorage.setItem(STORAGE_KEYS.SERVERS, jsonString);
      console.log('[StorageService] ✅ saveServers: Saved successfully');
    } catch (error) {
      console.error('[StorageService] ❌ Failed to save servers:', error);
      throw error;
    }
  }

  static async addServer(server: MediaServer): Promise<void> {
    try {
      console.log('[StorageService] 📝 addServer called for:', server.name);
      console.log('[StorageService] Loading existing servers...');
      const servers = await this.loadServers();
      console.log('[StorageService] Current servers count:', servers.length);

      // Si c'est le premier serveur, le rendre actif par défaut
      if (servers.length === 0) {
        console.log('[StorageService] First server, setting as active');
        server.isActive = true;
      }

      servers.push(server);
      console.log('[StorageService] Server added to array, new count:', servers.length);
      console.log('[StorageService] Saving servers to AsyncStorage...');
      await this.saveServers(servers);
      console.log('[StorageService] ✅ Server saved successfully:', server.name);
    } catch (error) {
      console.error('[StorageService] ❌ Failed to add server:', error);
      throw error;
    }
  }

  static async removeServer(serverId: string): Promise<void> {
    try {
      const servers = await this.loadServers();
      const filtered = servers.filter((s) => s.id !== serverId);

      // Si on supprime le serveur actif et qu'il reste des serveurs, activer le premier
      const removedServer = servers.find((s) => s.id === serverId);
      if (removedServer?.isActive && filtered.length > 0) {
        filtered[0].isActive = true;
      }

      await this.saveServers(filtered);
      console.log('[StorageService] Server removed:', serverId);
    } catch (error) {
      console.error('[StorageService] Failed to remove server:', error);
      throw error;
    }
  }

  static async updateServer(serverId: string, updates: Partial<MediaServer>): Promise<void> {
    try {
      const servers = await this.loadServers();
      const index = servers.findIndex((s) => s.id === serverId);

      if (index === -1) {
        throw new Error('Server not found');
      }

      servers[index] = { ...servers[index], ...updates };
      await this.saveServers(servers);
      console.log('[StorageService] Server updated:', serverId);
    } catch (error) {
      console.error('[StorageService] Failed to update server:', error);
      throw error;
    }
  }

  static async setActiveServer(serverId: string): Promise<void> {
    try {
      const servers = await this.loadServers();

      // Désactiver tous les serveurs
      servers.forEach((s) => (s.isActive = false));

      // Activer le serveur demandé
      const server = servers.find((s) => s.id === serverId);
      if (server) {
        server.isActive = true;
        server.lastConnected = new Date().toISOString();
      }

      await this.saveServers(servers);
      console.log('[StorageService] Active server set:', serverId);
    } catch (error) {
      console.error('[StorageService] Failed to set active server:', error);
      throw error;
    }
  }

  static async getActiveServer(): Promise<MediaServer | null> {
    try {
      const servers = await this.loadServers();
      return servers.find((s) => s.isActive) || null;
    } catch (error) {
      console.error('[StorageService] Failed to get active server:', error);
      return null;
    }
  }

  // ========================================
  // LAYOUT
  // ========================================

  static async loadLayout(): Promise<LayoutElement[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.LAYOUT);
      if (!data) return [];
      return JSON.parse(data);
    } catch (error) {
      console.error('[StorageService] Failed to load layout:', error);
      return [];
    }
  }

  static async saveLayout(layout: LayoutElement[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAYOUT, JSON.stringify(layout));
      console.log('[StorageService] Layout saved');
    } catch (error) {
      console.error('[StorageService] Failed to save layout:', error);
      throw error;
    }
  }

  static async addLayoutElement(element: LayoutElement): Promise<void> {
    try {
      const layout = await this.loadLayout();
      layout.push(element);
      await this.saveLayout(layout);
      console.log('[StorageService] Layout element added');
    } catch (error) {
      console.error('[StorageService] Failed to add layout element:', error);
      throw error;
    }
  }

  static async removeLayoutElement(elementId: string): Promise<void> {
    try {
      const layout = await this.loadLayout();
      const filtered = layout.filter((e) => e.id !== elementId);
      await this.saveLayout(filtered);
      console.log('[StorageService] Layout element removed');
    } catch (error) {
      console.error('[StorageService] Failed to remove layout element:', error);
      throw error;
    }
  }

  static async updateLayoutElement(elementId: string, updates: Partial<LayoutElement>): Promise<void> {
    try {
      const layout = await this.loadLayout();
      const index = layout.findIndex((e) => e.id === elementId);

      if (index === -1) {
        throw new Error('Layout element not found');
      }

      layout[index] = { ...layout[index], ...updates } as LayoutElement;
      await this.saveLayout(layout);
      console.log('[StorageService] Layout element updated');
    } catch (error) {
      console.error('[StorageService] Failed to update layout element:', error);
      throw error;
    }
  }

  static async reorderLayout(layout: LayoutElement[]): Promise<void> {
    try {
      // Réassigner les ordres
      const reordered = layout.map((element, index) => ({
        ...element,
        order: index,
      }));

      await this.saveLayout(reordered);
      console.log('[StorageService] Layout reordered');
    } catch (error) {
      console.error('[StorageService] Failed to reorder layout:', error);
      throw error;
    }
  }

  // ========================================
  // CONFIGURATION DE GRILLE
  // ========================================

  static async loadGridConfig(): Promise<GridConfig> {
    try {
      console.log('[StorageService] 📐 loadGridConfig: Reading from AsyncStorage...');
      const data = await AsyncStorage.getItem(STORAGE_KEYS.GRID_CONFIG);
      if (!data) {
        console.log('[StorageService] loadGridConfig: No data found, returning default');
        return DEFAULT_GRID_CONFIG;
      }
      const parsed = JSON.parse(data);
      console.log('[StorageService] loadGridConfig: Loaded', parsed);
      return parsed;
    } catch (error) {
      console.error('[StorageService] ❌ Failed to load grid config:', error);
      return DEFAULT_GRID_CONFIG;
    }
  }

  static async saveGridConfig(gridConfig: GridConfig): Promise<void> {
    try {
      console.log('[StorageService] 💾 saveGridConfig: Saving', gridConfig);
      await AsyncStorage.setItem(STORAGE_KEYS.GRID_CONFIG, JSON.stringify(gridConfig));
      console.log('[StorageService] ✅ saveGridConfig: Saved successfully');
    } catch (error) {
      console.error('[StorageService] ❌ Failed to save grid config:', error);
      throw error;
    }
  }

  // ========================================
  // PIN DE L'ÉDITEUR
  // ========================================

  static async loadPin(): Promise<string> {
    try {
      const pin = await AsyncStorage.getItem(STORAGE_KEYS.PIN);
      return pin || DEFAULT_PIN;
    } catch (error) {
      console.error('[StorageService] Failed to load PIN:', error);
      return DEFAULT_PIN;
    }
  }

  static async savePin(pin: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PIN, pin);
      console.log('[StorageService] PIN saved');
    } catch (error) {
      console.error('[StorageService] Failed to save PIN:', error);
      throw error;
    }
  }

  static async verifyPin(pin: string): Promise<boolean> {
    try {
      const savedPin = await this.loadPin();
      return pin === savedPin;
    } catch (error) {
      console.error('[StorageService] Failed to verify PIN:', error);
      return false;
    }
  }

  // ========================================
  // THÈME
  // ========================================

  static async loadTheme(): Promise<'light' | 'dark'> {
    try {
      const theme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      return (theme as 'light' | 'dark') || 'light';
    } catch (error) {
      console.error('[StorageService] Failed to load theme:', error);
      return 'light';
    }
  }

  static async saveTheme(theme: 'light' | 'dark'): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
      console.log('[StorageService] Theme saved:', theme);
    } catch (error) {
      console.error('[StorageService] Failed to save theme:', error);
      throw error;
    }
  }

  // ========================================
  // UTILITAIRES
  // ========================================

  static async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log('[StorageService] All data cleared');
    } catch (error) {
      console.error('[StorageService] Failed to clear data:', error);
      throw error;
    }
  }

  static async getStorageSize(): Promise<string> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const items = await AsyncStorage.multiGet(keys);
      const totalSize = items.reduce((acc, [_, value]) => {
        return acc + (value ? value.length : 0);
      }, 0);

      const sizeKB = (totalSize / 1024).toFixed(2);
      return `${sizeKB} KB`;
    } catch (error) {
      console.error('[StorageService] Failed to get storage size:', error);
      return '0 KB';
    }
  }
}
