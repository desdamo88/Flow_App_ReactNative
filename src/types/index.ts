/**
 * Types pour l'application Flow App
 */

// ============================================
// SERVEUR
// ============================================

export interface MediaServer {
  id: string;
  name: string;
  url: string;
  wsUrl: string;
  apiKey: string;
  isActive: boolean;
  lastConnected?: string;
}

export interface ServerInfo {
  id: string;
  name: string;
  version: string;
  status: 'online' | 'offline';
  uptime: number;
  systemInfo: {
    platform: string;
    arch: string;
    hostname: string;
    memoryUsage: number;
    cpuUsage: number;
    nodeVersion: string;
    electronVersion: string;
  };
  activeProject: {
    id: string;
    name: string;
    path: string;
    scenesCount: number;
  };
}

export interface ServerStats {
  totalScreens: number;
  connectedScreens: number;
  scenesCount: number;
  globalStatus: 'ok' | 'warning' | 'error';
}

// ============================================
// ÉCRANS / DISPLAYS
// ============================================

export interface Display {
  id: string;
  screenId: string;
  name: string;
  enabled: boolean;
  resolution: {
    width: number;
    height: number;
  };
  position: {
    x: number;
    y: number;
  };
  currentScene?: {
    id: string;
    name: string;
    duration: number | null;
  };
  windowStatus: 'open' | 'closed';
  lastUpdate: string;
}

// ============================================
// SCÈNES
// ============================================

export interface Scene {
  id: string;
  name: string;
  order: number;
  elementsCount?: number;
  type: string;
  resolution?: string;
  createdAt: string;
}

// ============================================
// LAYOUT & ÉLÉMENTS UI
// ============================================

export type LayoutElementType = 'button' | 'separator' | 'image';

// Alignement
export type HorizontalAlignment = 'left' | 'center' | 'right';
export type VerticalAlignment = 'top' | 'center' | 'bottom';

// Configuration de grille globale
export interface GridConfig {
  columns: number; // Nombre de colonnes (ex: 6 pour iPad, 4 pour tablette, 2 pour mobile)
  rows: number; // Nombre de lignes (ex: 10 pour iPad)
  gap: number; // Espacement entre les cases en pixels
  minCellHeight: number; // Hauteur minimale d'une case en pixels
}

export interface GridPosition {
  column: number; // Position de départ en colonne (1-based)
  row: number; // Position de départ en ligne (1-based)
  columnSpan: number; // Nombre de colonnes occupées (1 = 1 case)
  rowSpan: number; // Nombre de lignes occupées (1 = 1 case)
}

export interface BaseLayoutElement {
  id: string;
  type: LayoutElementType;
  order: number;
  grid?: GridPosition; // Position sur la grille (optionnel pour compatibilité)
  textAlign?: HorizontalAlignment; // Alignement horizontal du texte
  verticalAlign?: VerticalAlignment; // Alignement vertical du texte
}

export interface SeparatorElement extends BaseLayoutElement {
  type: 'separator';
  label: string;
  color: string;
  textColor?: string;
}

export type ActionType =
  | 'load-scene' // Charger une scène
  | 'open'       // Ouvrir la fenêtre
  | 'close'      // Fermer la fenêtre
  | 'play'       // Lancer la lecture
  | 'pause'      // Pause
  | 'stop'       // Stop
  | 'next'       // Scène suivante
  | 'previous'   // Scène précédente
  | 'volume';    // Régler le volume

export interface ButtonAction {
  type: ActionType;
  screenId: string;
  sceneId?: string;
  volume?: number;
  autoplay?: boolean;
}

export interface ButtonElement extends BaseLayoutElement {
  type: 'button';
  label: string;
  color: string;
  textColor?: string;
  action: ButtonAction;
  size?: 'small' | 'medium' | 'large';
  icon?: string;
}

export interface ImageElement extends BaseLayoutElement {
  type: 'image';
  source: string; // URL ou chemin local (data:image/png;base64,...)
  alt?: string; // Texte alternatif
  fit?: 'cover' | 'contain' | 'fill' | 'stretch'; // Mode d'ajustement de l'image
  backgroundColor?: string; // Couleur de fond
}

export type LayoutElement = SeparatorElement | ButtonElement | ImageElement;

// ============================================
// CONFIGURATION DE L'APPLICATION
// ============================================

export interface AppConfig {
  servers: MediaServer[];
  layout: LayoutElement[];
  gridConfig?: GridConfig; // Configuration de la grille (optionnel pour compatibilité)
  editorPin: string;
  theme?: 'light' | 'dark';
  version: string;
}

// ============================================
// WEBSOCKET
// ============================================

export interface WebSocketMessage {
  event: string;
  data: any;
  timestamp: string;
}

export type WebSocketEventType =
  | 'server:status'
  | 'screen:status'
  | 'screen:playback'
  | 'scene:changed'
  | 'display:opened'
  | 'display:closed';

// ============================================
// CONTEXTE APPLICATION
// ============================================

export interface AppContextType {
  servers: MediaServer[];
  activeServer: MediaServer | null;
  layout: LayoutElement[];
  isConnected: boolean;
  addServer: (server: MediaServer) => Promise<void>;
  removeServer: (serverId: string) => Promise<void>;
  setActiveServer: (serverId: string) => Promise<void>;
  updateLayout: (layout: LayoutElement[]) => Promise<void>;
  refreshData: () => Promise<void>;
}

// ============================================
// API RESPONSES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  timestamp?: string;
}

export interface ControlResponse {
  success: boolean;
  screenId: string;
  action: string;
  timestamp: string;
  data?: any;
}

// ============================================
// BACKUPS / SAUVEGARDES
// ============================================

export interface BackupMetadata {
  id: string;
  name: string;
  createdAt: string;
  size: number;
  serversCount: number;
  layoutElementsCount: number;
}

export interface Backup {
  id: string;
  name: string;
  createdAt: string;
  data: AppConfig;
}

export interface BackupsListResponse {
  backups: BackupMetadata[];
  total: number;
}

export interface CreateBackupRequest {
  name: string;
  data: AppConfig;
}

export interface CreateBackupResponse {
  success: boolean;
  backup: BackupMetadata;
  message: string;
}

export interface DeleteBackupResponse {
  success: boolean;
  message: string;
  deletedId: string;
  timestamp: string;
}
