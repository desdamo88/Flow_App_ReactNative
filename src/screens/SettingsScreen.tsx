/**
 * Écran Settings
 * Gestion des serveurs, backups et paramètres de l'application
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../contexts/AppContext';
import { MediaServer, BackupMetadata } from '../types';
import { StorageService } from '../services/StorageService';

type SettingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Settings'>;

interface Props {
  navigation: SettingsScreenNavigationProp;
}

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { servers, activeServer, layout, gridConfig, addServer, removeServer, setActiveServer, api, updateLayout, updateGridConfig } = useApp();
  const { width } = useWindowDimensions();

  // Détecter le type de device et définir le nombre de colonnes automatiquement
  const getDeviceColumns = () => {
    // iPad ou tablette: largeur >= 768px → 8 colonnes
    // Smartphone: largeur < 768px → 4 colonnes
    return width >= 768 ? 8 : 4;
  };

  const getDeviceName = () => {
    return width >= 768 ? 'iPad/Tablet' : 'Smartphone';
  };

  const deviceColumns = getDeviceColumns();
  const deviceName = getDeviceName();

  // States
  const [showAddServer, setShowAddServer] = useState(false);
  const [showChangePin, setShowChangePin] = useState(false);
  const [showBackups, setShowBackups] = useState(false);
  const [showGridConfig, setShowGridConfig] = useState(false);

  // Backups
  const [backups, setBackups] = useState<BackupMetadata[]>([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Form states
  const [serverName, setServerName] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isAddingServer, setIsAddingServer] = useState(false);

  // Grid config states (stored as strings to allow empty fields during editing)
  const [tempColumns, setTempColumns] = useState(gridConfig.columns.toString());
  const [tempRows, setTempRows] = useState(gridConfig.rows.toString());
  const [tempGap, setTempGap] = useState(gridConfig.gap.toString());
  const [tempMinCellHeight, setTempMinCellHeight] = useState(gridConfig.minCellHeight.toString());

  // Charger les backups au montage
  useEffect(() => {
    if (showBackups && api) {
      loadBackups();
    }
  }, [showBackups, api]);

  // Initialiser les valeurs temporaires de la grille quand le modal s'ouvre
  useEffect(() => {
    if (showGridConfig) {
      setTempColumns(deviceColumns.toString()); // Utiliser les colonnes du device
      setTempRows(gridConfig.rows.toString());
      setTempGap(gridConfig.gap.toString());
      setTempMinCellHeight(gridConfig.minCellHeight.toString());
    }
  }, [showGridConfig, deviceColumns]);

  // Debug: Log form values when modal opens
  useEffect(() => {
    if (showAddServer) {
      console.log('🔓 [SettingsScreen] Add Server modal opened');
      console.log('[SettingsScreen] Current form values:', {
        serverName,
        serverUrl,
        apiKey: apiKey ? '***' : 'empty',
      });
    }
  }, [showAddServer]);

  // Debug: Log when form values change
  useEffect(() => {
    console.log('🔄 [SettingsScreen] serverName state changed to:', serverName);
  }, [serverName]);

  useEffect(() => {
    console.log('🔄 [SettingsScreen] serverUrl state changed to:', serverUrl);
  }, [serverUrl]);

  useEffect(() => {
    console.log('🔄 [SettingsScreen] apiKey state changed to:', apiKey ? `${apiKey.length} chars` : 'empty');
  }, [apiKey]);

  // ========================================
  // SERVEURS
  // ========================================

  const handleAddServer = async () => {
    console.log('=== [SettingsScreen] handleAddServer called ===');
    console.log('[SettingsScreen] Form values:', { serverName, serverUrl, apiKey: apiKey ? '***' : '' });

    if (!serverName.trim() || !serverUrl.trim() || !apiKey.trim()) {
      console.log('[SettingsScreen] Validation failed: missing fields');
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!serverUrl.startsWith('http://') && !serverUrl.startsWith('https://')) {
      console.log('[SettingsScreen] Validation failed: invalid URL format');
      Alert.alert('Error', 'URL must start with http:// or https://');
      return;
    }

    const newServer: MediaServer = {
      id: `server-${Date.now()}`,
      name: serverName.trim(),
      url: serverUrl.trim(),
      wsUrl: serverUrl.trim().replace('http', 'ws'),
      apiKey: apiKey.trim(),
      isActive: servers.length === 0,
    };

    console.log('[SettingsScreen] New server object created:', {
      id: newServer.id,
      name: newServer.name,
      url: newServer.url,
      wsUrl: newServer.wsUrl,
      isActive: newServer.isActive,
    });

    try {
      console.log('[SettingsScreen] Setting loading state to true');
      setIsAddingServer(true);
      console.log('[SettingsScreen] Calling addServer from context...');

      await addServer(newServer);

      console.log('[SettingsScreen] addServer completed successfully');

      // Message différent selon si c'est le premier serveur ou non
      const isFirstServer = servers.length === 0;
      const message = isFirstServer
        ? 'Server added and connected successfully!'
        : 'Server added successfully! Go to the server list to activate it.';

      console.log('[SettingsScreen] Showing success alert:', message);
      Alert.alert('Success', message);
      setShowAddServer(false);
      resetForm();
    } catch (err: any) {
      console.error('[SettingsScreen] ❌ ERROR adding server:', err);
      console.error('[SettingsScreen] Error stack:', err.stack);
      Alert.alert(
        'Error',
        `Failed to add server: ${err.message || 'Unknown error'}\n\nPlease check:\n- Server URL is correct\n- API key is valid\n- Server is accessible`
      );
    } finally {
      console.log('[SettingsScreen] Setting loading state to false');
      setIsAddingServer(false);
      console.log('=== [SettingsScreen] handleAddServer finished ===');
    }
  };


  const handleRemoveServer = (serverId: string, serverName: string) => {
    Alert.alert(
      'Remove Server',
      `Are you sure you want to remove "${serverName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeServer(serverId);
              Alert.alert('Success', 'Server removed');
            } catch (err: any) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  const handleChangePin = async () => {
    if (newPin.length !== 4 || confirmPin.length !== 4) {
      Alert.alert('Error', 'PIN must be 4 digits');
      return;
    }

    if (newPin !== confirmPin) {
      Alert.alert('Error', 'PINs do not match');
      return;
    }

    try {
      await StorageService.savePin(newPin);
      Alert.alert('Success', 'PIN changed successfully');
      setShowChangePin(false);
      setNewPin('');
      setConfirmPin('');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleSaveGridConfig = async () => {
    console.log('📐 [SettingsScreen] Saving grid config');

    // Utiliser les colonnes du device (auto-détection)
    const columns = deviceColumns;

    // Parse string values to numbers
    const rows = parseInt(tempRows, 10);
    const gap = parseInt(tempGap, 10);
    const minCellHeight = parseInt(tempMinCellHeight, 10);

    // Validation (plus besoin de valider columns car c'est auto)

    if (isNaN(rows) || rows < 1 || rows > 20) {
      Alert.alert('Error', 'Rows must be between 1 and 20');
      return;
    }

    if (isNaN(gap) || gap < 0 || gap > 50) {
      Alert.alert('Error', 'Gap must be between 0 and 50');
      return;
    }

    if (isNaN(minCellHeight) || minCellHeight < 40 || minCellHeight > 200) {
      Alert.alert('Error', 'Min cell height must be between 40 and 200');
      return;
    }

    try {
      const newGridConfig = {
        columns,
        rows,
        gap,
        minCellHeight,
      };

      await updateGridConfig(newGridConfig);
      Alert.alert('Success', 'Grid configuration saved successfully');
      setShowGridConfig(false);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const resetForm = () => {
    setServerName('');
    setServerUrl('');
    setApiKey('');
    setIsAddingServer(false);
  };

  // ========================================
  // BACKUPS
  // ========================================

  const loadBackups = async () => {
    if (!api) {
      Alert.alert('Error', 'Not connected to server');
      return;
    }

    try {
      setIsLoadingBackups(true);
      const response = await api.getBackups();
      setBackups(response.backups);
    } catch (err: any) {
      Alert.alert('Error', `Failed to load backups: ${err.message}`);
    } finally {
      setIsLoadingBackups(false);
    }
  };

  const handleSaveBackup = async () => {
    if (!api) {
      Alert.alert('Error', 'Not connected to server');
      return;
    }

    try {
      // Créer le nom du backup avec la date
      const now = new Date();
      const backupName = `Backup ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;

      // Récupérer la config actuelle
      const config = await StorageService.loadConfig();

      // Envoyer au serveur
      setIsLoadingBackups(true);
      const response = await api.createBackup(backupName, config);

      Alert.alert('Success', 'Settings saved to server successfully');

      // Recharger la liste des backups
      await loadBackups();
    } catch (err: any) {
      Alert.alert('Error', `Failed to save backup: ${err.message}`);
    } finally {
      setIsLoadingBackups(false);
    }
  };

  const handleRestoreBackup = (backup: BackupMetadata) => {
    Alert.alert(
      'Restore Backup',
      `Do you want to restore settings from "${backup.name}"?\n\nThis will replace your current configuration.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'default',
          onPress: async () => {
            try {
              if (!api) {
                Alert.alert('Error', 'Not connected to server');
                return;
              }

              setIsLoadingBackups(true);

              // Récupérer le backup complet
              const fullBackup = await api.getBackup(backup.id);

              // Sauvegarder localement
              await StorageService.saveConfig(fullBackup.data);

              // Mettre à jour le layout dans le contexte
              if (updateLayout) {
                await updateLayout(fullBackup.data.layout);
              }

              Alert.alert(
                'Success',
                'Settings restored successfully. Please restart the app to apply all changes.',
                [
                  {
                    text: 'OK',
                    onPress: () => setShowBackups(false),
                  },
                ]
              );
            } catch (err: any) {
              Alert.alert('Error', `Failed to restore backup: ${err.message}`);
            } finally {
              setIsLoadingBackups(false);
            }
          },
        },
      ]
    );
  };

  const handleDeleteBackup = (backup: BackupMetadata) => {
    Alert.alert(
      'Delete Backup',
      `Are you sure you want to delete "${backup.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (!api) {
                Alert.alert('Error', 'Not connected to server');
                return;
              }

              await api.deleteBackup(backup.id);
              Alert.alert('Success', 'Backup deleted');
              await loadBackups();
            } catch (err: any) {
              Alert.alert('Error', `Failed to delete backup: ${err.message}`);
            }
          },
        },
      ]
    );
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadBackups();
    setIsRefreshing(false);
  };

  // ========================================
  // RENDER
  // ========================================

  const renderServer = (server: MediaServer) => (
    <View key={server.id} style={styles.serverItem}>
      <View style={styles.serverInfo}>
        <Text style={styles.serverName}>{server.name}</Text>
        <Text style={styles.serverUrl}>{server.url}</Text>
        {server.isActive && (
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>Active</Text>
          </View>
        )}
      </View>
      <View style={styles.serverActions}>
        {!server.isActive && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setActiveServer(server.id)}
          >
            <Text style={styles.actionButtonText}>Set Active</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.removeButton]}
          onPress={() => handleRemoveServer(server.id, server.name)}
        >
          <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBackupItem = (backup: BackupMetadata) => (
    <View key={backup.id} style={styles.backupItem}>
      <View style={styles.backupInfo}>
        <Text style={styles.backupName}>{backup.name}</Text>
        <Text style={styles.backupDate}>
          {new Date(backup.createdAt).toLocaleString()}
        </Text>
        <Text style={styles.backupDetails}>
          {backup.serversCount} server(s) • {backup.layoutElementsCount} element(s)
        </Text>
      </View>
      <View style={styles.backupActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleRestoreBackup(backup)}
        >
          <Text style={styles.actionButtonText}>Restore</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.removeButton]}
          onPress={() => handleDeleteBackup(backup)}
        >
          <Text style={styles.removeButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Section Serveurs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Media Servers</Text>
          {servers.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No servers configured</Text>
              <Text style={styles.emptySubtext}>Add your first server to get started</Text>
            </View>
          ) : (
            servers.map(renderServer)
          )}
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddServer(true)}
          >
            <Text style={styles.addButtonText}>+ Add Server</Text>
          </TouchableOpacity>
        </View>

        {/* Section Backups */}
        {activeServer && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Backups (Server Sync)</Text>
            <Text style={styles.sectionSubtitle}>
              Save and restore your settings from the media server
            </Text>

            <TouchableOpacity
              style={[styles.addButton, styles.saveButton]}
              onPress={handleSaveBackup}
              disabled={isLoadingBackups}
            >
              <Feather
                name={isLoadingBackups ? "loader" : "cloud-upload"}
                size={18}
                color="#fff"
                style={styles.buttonIcon}
              />
              <Text style={styles.addButtonText}>
                {isLoadingBackups ? 'Saving...' : 'Save to Server'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.addButton, styles.loadButton]}
              onPress={() => setShowBackups(true)}
            >
              <Feather name="cloud-download" size={18} color="#fff" style={styles.buttonIcon} />
              <Text style={styles.addButtonText}>Restore from Server</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Section Grille */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grid Layout</Text>
          <Text style={styles.sectionSubtitle}>
            Configure the grid for button placement in the editor
          </Text>

          <View style={styles.gridInfoCard}>
            <View style={styles.gridInfoRow}>
              <Text style={styles.gridInfoLabel}>Columns:</Text>
              <Text style={styles.gridInfoValue}>{gridConfig.columns}</Text>
            </View>
            <View style={styles.gridInfoRow}>
              <Text style={styles.gridInfoLabel}>Rows:</Text>
              <Text style={styles.gridInfoValue}>{gridConfig.rows}</Text>
            </View>
            <View style={styles.gridInfoRow}>
              <Text style={styles.gridInfoLabel}>Gap:</Text>
              <Text style={styles.gridInfoValue}>{gridConfig.gap}px</Text>
            </View>
            <View style={styles.gridInfoRow}>
              <Text style={styles.gridInfoLabel}>Min Cell Height:</Text>
              <Text style={styles.gridInfoValue}>{gridConfig.minCellHeight}px</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowGridConfig(true)}
          >
            <Feather name="grid" size={18} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.addButtonText}>Configure Grid</Text>
          </TouchableOpacity>
        </View>

        {/* Section Sécurité */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowChangePin(true)}
          >
            <Text style={styles.settingLabel}>Change Editor PIN</Text>
            <Text style={styles.settingValue}>••••</Text>
          </TouchableOpacity>
        </View>

        {/* Section À propos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>App Version</Text>
            <Text style={styles.settingValue}>1.0.0</Text>
          </View>
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Servers Configured</Text>
            <Text style={styles.settingValue}>{servers.length}</Text>
          </View>
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Layout Elements</Text>
            <Text style={styles.settingValue}>{layout.length}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Modal Ajouter un serveur */}
      <Modal
        visible={showAddServer}
        animationType="slide"
        onRequestClose={() => setShowAddServer(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Server</Text>
            <TouchableOpacity onPress={() => setShowAddServer(false)}>
              <Feather name="x" size={28} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.inputLabel}>Server Name</Text>
            <TextInput
              style={styles.input}
              value={serverName}
              onChangeText={(text) => {
                console.log('📝 [SettingsScreen] Server Name changed:', text);
                setServerName(text);
              }}
              placeholder="My Media Server"
              autoCapitalize="words"
            />

            <Text style={styles.inputLabel}>Server URL</Text>
            <TextInput
              style={styles.input}
              value={serverUrl}
              onChangeText={(text) => {
                console.log('📝 [SettingsScreen] Server URL changed:', text);
                setServerUrl(text);
              }}
              placeholder="http://192.168.1.100:3100"
              autoCapitalize="none"
              keyboardType="url"
            />

            <Text style={styles.inputLabel}>API Key</Text>
            <TextInput
              style={styles.input}
              value={apiKey}
              onChangeText={(text) => {
                console.log('📝 [SettingsScreen] API Key changed:', text.length, 'chars');
                setApiKey(text);
              }}
              placeholder="Enter API key"
              autoCapitalize="none"
              secureTextEntry
            />

            <Text style={styles.helperText}>
              You can find the API key in your media server settings
            </Text>

            <TouchableOpacity
              style={[styles.primaryButton, isAddingServer && styles.primaryButtonDisabled]}
              onPress={() => {
                console.log('🔘 [SettingsScreen] Add Server button CLICKED');
                handleAddServer();
              }}
              disabled={isAddingServer}
            >
              {isAddingServer ? (
                <View style={styles.buttonContentRow}>
                  <ActivityIndicator size="small" color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.primaryButtonText}>Adding Server...</Text>
                </View>
              ) : (
                <Text style={styles.primaryButtonText}>Add Server</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Modal Changer le PIN */}
      <Modal
        visible={showChangePin}
        animationType="slide"
        transparent
        onRequestClose={() => setShowChangePin(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pinModalContent}>
            <Text style={styles.modalTitle}>Change PIN</Text>

            <Text style={styles.inputLabel}>New PIN (4 digits)</Text>
            <TextInput
              style={styles.input}
              value={newPin}
              onChangeText={setNewPin}
              placeholder="1234"
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
            />

            <Text style={styles.inputLabel}>Confirm PIN</Text>
            <TextInput
              style={styles.input}
              value={confirmPin}
              onChangeText={setConfirmPin}
              placeholder="1234"
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleChangePin}
            >
              <Text style={styles.primaryButtonText}>Save PIN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => {
                setShowChangePin(false);
                setNewPin('');
                setConfirmPin('');
              }}
            >
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal Configuration Grille */}
      <Modal
        visible={showGridConfig}
        animationType="slide"
        transparent
        onRequestClose={() => setShowGridConfig(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pinModalContent}>
            <Text style={styles.modalTitle}>Configure Grid</Text>
            <Text style={styles.helperText}>
              Set the grid size for button placement. Elements cannot exceed these values.
            </Text>

            <View style={styles.deviceInfoBox}>
              <Feather name="smartphone" size={20} color="#007AFF" />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.deviceInfoTitle}>Device: {deviceName}</Text>
                <Text style={styles.deviceInfoText}>Columns auto-detected: {deviceColumns}</Text>
              </View>
            </View>

            <Text style={styles.inputLabel}>Columns (Auto-detected)</Text>
            <View style={[styles.input, styles.disabledInput]}>
              <Text style={styles.disabledInputText}>{deviceColumns} columns ({deviceName})</Text>
            </View>

            <Text style={styles.inputLabel}>Rows (1-20)</Text>
            <TextInput
              style={styles.input}
              value={tempRows}
              onChangeText={(text) => {
                // Allow empty or valid number
                if (text === '') {
                  setTempRows('');
                } else {
                  const num = parseInt(text, 10);
                  if (!isNaN(num)) {
                    setTempRows(text);
                  }
                }
              }}
              placeholder="10"
              keyboardType="number-pad"
            />

            <Text style={styles.inputLabel}>Gap (0-50px)</Text>
            <TextInput
              style={styles.input}
              value={tempGap}
              onChangeText={(text) => {
                // Allow empty or valid number
                if (text === '') {
                  setTempGap('');
                } else {
                  const num = parseInt(text, 10);
                  if (!isNaN(num)) {
                    setTempGap(text);
                  }
                }
              }}
              placeholder="10"
              keyboardType="number-pad"
            />

            <Text style={styles.inputLabel}>Min Cell Height (40-200px)</Text>
            <TextInput
              style={styles.input}
              value={tempMinCellHeight}
              onChangeText={(text) => {
                // Allow empty or valid number
                if (text === '') {
                  setTempMinCellHeight('');
                } else {
                  const num = parseInt(text, 10);
                  if (!isNaN(num)) {
                    setTempMinCellHeight(text);
                  }
                }
              }}
              placeholder="80"
              keyboardType="number-pad"
            />

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleSaveGridConfig}
            >
              <Text style={styles.primaryButtonText}>Save Grid Config</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setShowGridConfig(false)}
            >
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal Liste des Backups */}
      <Modal
        visible={showBackups}
        animationType="slide"
        onRequestClose={() => setShowBackups(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Restore from Server</Text>
            <TouchableOpacity onPress={() => setShowBackups(false)}>
              <Feather name="x" size={28} color="#666" />
            </TouchableOpacity>
          </View>

          {isLoadingBackups ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading backups...</Text>
            </View>
          ) : (
            <ScrollView
              style={styles.modalContent}
              refreshControl={
                <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
              }
            >
              {backups.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>No backups found</Text>
                  <Text style={styles.emptySubtext}>
                    Save your settings first to create a backup
                  </Text>
                </View>
              ) : (
                backups.map(renderBackupItem)
              )}
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 10,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  emptyState: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  serverItem: {
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 10,
  },
  serverInfo: {
    marginBottom: 10,
  },
  serverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  serverUrl: {
    fontSize: 14,
    color: '#666',
  },
  activeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  activeBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  serverActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 6,
    marginLeft: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  removeButton: {
    backgroundColor: '#F44336',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  addButton: {
    marginTop: 10,
    paddingVertical: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  buttonIcon: {
    marginRight: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2196F3',
    marginTop: 0,
    marginBottom: 10,
  },
  loadButton: {
    backgroundColor: '#FF9800',
    marginTop: 0,
  },
  backupItem: {
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 10,
  },
  backupInfo: {
    marginBottom: 10,
  },
  backupName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  backupDate: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  backupDetails: {
    fontSize: 12,
    color: '#999',
  },
  backupActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  settingValue: {
    fontSize: 16,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    fontSize: 28,
    color: '#666',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
  },
  helperText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryButtonDisabled: {
    backgroundColor: '#999',
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  secondaryButton: {
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pinModalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  gridInfoCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  gridInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  gridInfoLabel: {
    fontSize: 15,
    color: '#666',
  },
  gridInfoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  deviceInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  deviceInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 4,
  },
  deviceInfoText: {
    fontSize: 14,
    color: '#1565C0',
  },
  disabledInput: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
    justifyContent: 'center',
  },
  disabledInputText: {
    fontSize: 16,
    color: '#666',
  },
});

export default SettingsScreen;
