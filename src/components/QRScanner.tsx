/**
 * Composant Scanner QR Code
 * Permet de scanner un QR code pour configurer rapidement un serveur
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { BarCodeScanner, BarCodeScannerResult } from 'expo-barcode-scanner';
import { Feather } from '@expo/vector-icons';

interface ServerConfig {
  name: string;
  url: string;
  apiKey?: string;
}

interface Props {
  visible: boolean;
  onScan: (config: ServerConfig) => void;
  onCancel: () => void;
}

const QRScanner: React.FC<Props> = ({ visible, onScan, onCancel }) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (visible) {
      requestCameraPermission();
      setScanned(false);
    }
  }, [visible]);

  const requestCameraPermission = async () => {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Not Available on Web',
        'QR code scanning is only available on mobile devices (iOS/Android).'
      );
      setHasPermission(false);
      return;
    }

    try {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');

      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Please grant camera permission to scan QR codes.'
        );
      }
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      Alert.alert('Error', 'Failed to request camera permission');
      setHasPermission(false);
    }
  };

  const handleBarCodeScanned = ({ type, data }: BarCodeScannerResult) => {
    if (scanned) return;

    setScanned(true);

    try {
      // Tenter de parser le JSON du QR code
      const config = JSON.parse(data) as ServerConfig;

      // Valider la configuration
      if (!config.name || !config.url) {
        Alert.alert(
          'Invalid QR Code',
          'The QR code does not contain valid server configuration. Please ensure the QR code includes "name" and "url" fields.'
        );
        setScanned(false);
        return;
      }

      // Valider l'URL
      if (!config.url.startsWith('http://') && !config.url.startsWith('https://')) {
        Alert.alert(
          'Invalid URL',
          'The server URL must start with http:// or https://'
        );
        setScanned(false);
        return;
      }

      // QR code valide, appeler le callback
      onScan(config);
    } catch (error) {
      Alert.alert(
        'Invalid QR Code',
        'The QR code format is invalid. Expected JSON format with server configuration.'
      );
      setScanned(false);
    }
  };

  if (!visible) return null;

  if (Platform.OS === 'web') {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
              <Feather name="x" size={28} color="#666" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>QR Scanner</Text>
            <View style={{ width: 28 }} />
          </View>
          <View style={styles.centerContent}>
            <Feather name="smartphone" size={64} color="#999" />
            <Text style={styles.notAvailableTitle}>Not Available on Web</Text>
            <Text style={styles.notAvailableText}>
              QR code scanning is only available on mobile devices (iOS/Android).
              {'\n\n'}
              Please use the manual configuration option instead.
            </Text>
          </View>
        </View>
      </Modal>
    );
  }

  if (hasPermission === null) {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
              <Feather name="x" size={28} color="#666" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>QR Scanner</Text>
            <View style={{ width: 28 }} />
          </View>
          <View style={styles.centerContent}>
            <Text style={styles.loadingText}>Requesting camera permission...</Text>
          </View>
        </View>
      </Modal>
    );
  }

  if (hasPermission === false) {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
              <Feather name="x" size={28} color="#666" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>QR Scanner</Text>
            <View style={{ width: 28 }} />
          </View>
          <View style={styles.centerContent}>
            <Feather name="camera-off" size={64} color="#F44336" />
            <Text style={styles.permissionDeniedTitle}>Camera Access Denied</Text>
            <Text style={styles.permissionDeniedText}>
              Please grant camera permission in your device settings to use the QR scanner.
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={requestCameraPermission}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onCancel}>
            <Feather name="x" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: '#fff' }]}>Scan QR Code</Text>
          <View style={{ width: 28 }} />
        </View>

        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={styles.overlay}>
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>
              Point your camera at the server QR code
            </Text>
          </View>

          <View style={styles.scannerFrame}>
            <View style={[styles.corner, styles.cornerTopLeft]} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
          </View>

          <View style={styles.bottomContainer}>
            <Text style={styles.helpText}>
              The QR code should contain server configuration in JSON format
            </Text>
            {scanned && (
              <TouchableOpacity
                style={styles.scanAgainButton}
                onPress={() => setScanned(false)}
              >
                <Feather name="refresh-cw" size={18} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.scanAgainButtonText}>Scan Again</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    paddingTop: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  instructionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '500',
  },
  scannerFrame: {
    alignSelf: 'center',
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#4CAF50',
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingBottom: 50,
    alignItems: 'center',
  },
  helpText: {
    fontSize: 13,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 20,
  },
  scanAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  scanAgainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  notAvailableTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  notAvailableText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  permissionDeniedTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F44336',
    marginTop: 20,
    marginBottom: 10,
  },
  permissionDeniedText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default QRScanner;
