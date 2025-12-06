/**
 * Service API pour communiquer avec le Media Server
 */

import axios, { AxiosInstance } from 'axios';
import {
  MediaServer,
  ServerInfo,
  ServerStats,
  Display,
  Scene,
  ControlResponse,
  WebSocketMessage,
  BackupsListResponse,
  Backup,
  CreateBackupRequest,
  CreateBackupResponse,
  DeleteBackupResponse,
  AppConfig,
} from '../types';

export interface MediaServerConfig {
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
  private messageHandlers: ((data: WebSocketMessage) => void)[] = [];
  private isConnecting: boolean = false;

  constructor(config: MediaServerConfig) {
    console.log('[MediaServerAPI] 🔧 Creating new API instance');
    console.log('[MediaServerAPI] Config:', {
      serverUrl: config.serverUrl,
      wsUrl: config.wsUrl,
      apiKey: config.apiKey ? '***' : 'missing',
    });

    this.wsUrl = config.wsUrl;
    this.apiKey = config.apiKey;

    this.http = axios.create({
      baseURL: config.serverUrl,
      timeout: 10000,
      headers: {
        'X-API-Key': config.apiKey,
        'Content-Type': 'application/json',
      },
    });

    console.log('[MediaServerAPI] ✅ Axios instance created with baseURL:', config.serverUrl);

    // Intercepteur pour gérer les erreurs
    this.http.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('[MediaServerAPI] Request error:', error.message);
        return Promise.reject(error);
      }
    );
  }

  // ========================================
  // MÉTHODES HTTP
  // ========================================

  private async request<T>(method: string, endpoint: string, data?: any): Promise<T> {
    console.log(`[MediaServerAPI] 🔄 HTTP ${method} ${endpoint}`, data ? 'with data' : '');
    try {
      const response = await this.http.request<T>({
        method,
        url: endpoint,
        data,
      });
      console.log(`[MediaServerAPI] ✅ HTTP ${method} ${endpoint} - Success (${response.status})`);
      return response.data;
    } catch (error: any) {
      console.error(`[MediaServerAPI] ❌ HTTP ${method} ${endpoint} - Error:`, error.message);
      console.error('[MediaServerAPI] Error details:', {
        code: error.code,
        status: error.response?.status,
        message: error.message,
      });
      if (error.response?.status === 401) {
        throw new Error('Invalid API Key');
      } else if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new Error('Cannot connect to server');
      }
      throw error;
    }
  }

  // ========================================
  // SERVER INFO
  // ========================================

  async getServerInfo(): Promise<ServerInfo> {
    console.log('[MediaServerAPI] 🌐 getServerInfo: Fetching server info...');
    const result = await this.request<ServerInfo>('GET', '/server/info');
    console.log('[MediaServerAPI] ✅ getServerInfo: Success');
    return result;
  }

  async getServerStats(): Promise<ServerStats> {
    console.log('[MediaServerAPI] 📊 getServerStats: Fetching server stats...');
    const result = await this.request<ServerStats>('GET', '/server/stats');
    console.log('[MediaServerAPI] ✅ getServerStats: Success');
    return result;
  }

  // ========================================
  // SCREENS / DISPLAYS
  // ========================================

  async getScreens(status?: 'connected' | 'disconnected'): Promise<{ displays: Display[]; total: number; activeCount: number }> {
    console.log('[MediaServerAPI] 🖥️  getScreens: Fetching screens...');
    const params = status ? `?status=${status}` : '';
    const result = await this.request('GET', `/screens${params}`);
    console.log('[MediaServerAPI] ✅ getScreens: Got', result.displays?.length || 0, 'displays');
    return result;
  }

  async getScreen(id: string): Promise<Display> {
    console.log('[MediaServerAPI] 🖥️  getScreen: Fetching screen', id);
    const result = await this.request<Display>('GET', `/screens/${id}`);
    console.log('[MediaServerAPI] ✅ getScreen: Success');
    return result;
  }

  // ========================================
  // SCENES
  // ========================================

  async getScenes(search?: string): Promise<{ scenes: Scene[]; total: number }> {
    console.log('[MediaServerAPI] 🎬 getScenes: Fetching scenes...');
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    const result = await this.request('GET', `/scenes${params}`);
    console.log('[MediaServerAPI] ✅ getScenes: Got', result.scenes?.length || 0, 'scenes');
    return result;
  }

  async getScene(id: string): Promise<Scene> {
    return this.request<Scene>('GET', `/scenes/${id}`);
  }

  // ========================================
  // CONTROL
  // ========================================

  async loadScene(screenId: string, sceneId: string, autoplay = true): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/load-scene`, {
      sceneId,
      autoplay,
    });
  }

  async openScreen(screenId: string): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/open`);
  }

  async closeScreen(screenId: string): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/close`);
  }

  async playScreen(screenId: string): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/play`);
  }

  async pauseScreen(screenId: string): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/pause`);
  }

  async stopScreen(screenId: string): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/stop`);
  }

  async nextScene(screenId: string): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/next`);
  }

  async previousScene(screenId: string): Promise<ControlResponse> {
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/previous`);
  }

  async setVolume(screenId: string, volume: number): Promise<ControlResponse> {
    if (volume < 0 || volume > 100) {
      throw new Error('Volume must be between 0 and 100');
    }
    return this.request<ControlResponse>('POST', `/control/screen/${screenId}/volume`, { volume });
  }

  // ========================================
  // BACKUPS / SAUVEGARDES
  // ========================================

  /**
   * Liste toutes les sauvegardes disponibles sur le serveur
   */
  async getBackups(): Promise<BackupsListResponse> {
    return this.request<BackupsListResponse>('GET', '/settings/backups');
  }

  /**
   * Récupère une sauvegarde spécifique par son ID
   */
  async getBackup(backupId: string): Promise<Backup> {
    return this.request<Backup>('GET', `/settings/backups/${backupId}`);
  }

  /**
   * Crée une nouvelle sauvegarde sur le serveur
   */
  async createBackup(name: string, data: AppConfig): Promise<CreateBackupResponse> {
    const request: CreateBackupRequest = {
      name,
      data,
    };
    return this.request<CreateBackupResponse>('POST', '/settings/backups', request);
  }

  /**
   * Supprime une sauvegarde du serveur
   */
  async deleteBackup(backupId: string): Promise<DeleteBackupResponse> {
    return this.request<DeleteBackupResponse>('DELETE', `/settings/backups/${backupId}`);
  }

  // ========================================
  // WEBSOCKET
  // ========================================

  connectWebSocket(onMessage: (data: WebSocketMessage) => void): void {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      console.log('[WebSocket] Already connected or connecting');
      return;
    }

    this.isConnecting = true;
    this.messageHandlers.push(onMessage);

    try {
      this.ws = new WebSocket(`${this.wsUrl}?apiKey=${this.apiKey}`);

      this.ws.onopen = () => {
        console.log('[WebSocket] Connected');
        this.isConnecting = false;
        if (this.reconnectTimeout) {
          clearTimeout(this.reconnectTimeout);
          this.reconnectTimeout = null;
        }

        // Auto-subscribe aux channels communs
        this.subscribe(['screens', 'server', 'errors']);
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.messageHandlers.forEach((handler) => handler(message));
        } catch (error) {
          console.error('[WebSocket] Failed to parse message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('[WebSocket] Disconnected');
        this.isConnecting = false;
        this.ws = null;

        // Reconnexion automatique après 5 secondes
        this.reconnectTimeout = setTimeout(() => {
          console.log('[WebSocket] Attempting to reconnect...');
          this.connectWebSocket(onMessage);
        }, 5000);
      };

      this.ws.onerror = (error) => {
        console.error('[WebSocket] Error:', error);
        this.isConnecting = false;
      };
    } catch (error) {
      console.error('[WebSocket] Connection failed:', error);
      this.isConnecting = false;
    }
  }

  disconnectWebSocket(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.messageHandlers = [];
    this.isConnecting = false;
    console.log('[WebSocket] Disconnected');
  }

  subscribe(channels: string[]): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          action: 'subscribe',
          channels,
        })
      );
      console.log('[WebSocket] Subscribed to:', channels);
    } else {
      console.warn('[WebSocket] Cannot subscribe - not connected');
    }
  }

  unsubscribe(channels: string[]): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          action: 'unsubscribe',
          channels,
        })
      );
      console.log('[WebSocket] Unsubscribed from:', channels);
    }
  }

  // Ping pour maintenir la connexion
  ping(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          action: 'ping',
        })
      );
    }
  }

  // Vérifier si le WebSocket est connecté
  isWebSocketConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}
