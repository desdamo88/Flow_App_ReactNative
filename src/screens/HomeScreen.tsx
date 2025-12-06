/**
 * Écran principal - HomePage
 * Affiche le layout personnalisé avec les boutons et séparateurs
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../contexts/AppContext';
import { ButtonElement } from '../types';
import GridLayout from '../components/GridLayout';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const {
    layout,
    activeServer,
    isConnected,
    isLoading,
    error,
    executeAction,
    servers,
    setActiveServer,
  } = useApp();

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={styles.headerButton}
          >
            <Feather name="settings" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('PinLock', { targetScreen: 'Editor' })}
            style={styles.headerButton}
          >
            <Feather name="edit-3" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation]);

  const handleButtonPress = async (button: ButtonElement) => {
    if (!isConnected) {
      Alert.alert('Not Connected', 'Please connect to a server first');
      return;
    }

    try {
      await executeAction(button.action.screenId, button.action.type, {
        sceneId: button.action.sceneId,
        volume: button.action.volume,
        autoplay: button.action.autoplay,
      });

      Alert.alert('Success', `Action "${button.label}" executed`);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const renderServerSelector = () => {
    if (servers.length <= 1) return null;

    return (
      <View style={styles.serverSelector}>
        <Text style={styles.serverSelectorLabel}>Server:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {servers.map((server) => (
            <TouchableOpacity
              key={server.id}
              style={[
                styles.serverButton,
                server.isActive && styles.serverButtonActive,
              ]}
              onPress={() => setActiveServer(server.id)}
            >
              <Text
                style={[
                  styles.serverButtonText,
                  server.isActive && styles.serverButtonTextActive,
                ]}
              >
                {server.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!activeServer) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No server configured</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.primaryButtonText}>Go to Settings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (layout.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No controls configured</Text>
        <Text style={styles.emptySubtext}>
          Tap the edit button (✏️) to create your layout
        </Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('PinLock', { targetScreen: 'Editor' })}
        >
          <Text style={styles.primaryButtonText}>Open Editor</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderServerSelector()}

      <View style={styles.statusBar}>
        <View style={[styles.statusDot, { backgroundColor: isConnected ? '#4CAF50' : '#F44336' }]} />
        <Text style={styles.statusText}>
          {isConnected ? `Connected to ${activeServer.name}` : 'Disconnected'}
        </Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <ScrollView style={styles.content}>
        <GridLayout
          layout={layout.sort((a, b) => a.order - b.order)}
          onButtonPress={handleButtonPress}
          renderMode="view"
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  headerButtons: {
    flexDirection: 'row',
    marginRight: 10,
  },
  headerButton: {
    marginLeft: 15,
  },
  headerButtonText: {
    fontSize: 24,
  },
  serverSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  serverSelectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 10,
    color: '#333',
  },
  serverButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginRight: 10,
  },
  serverButtonActive: {
    backgroundColor: '#007AFF',
  },
  serverButtonText: {
    fontSize: 14,
    color: '#333',
  },
  serverButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  errorBanner: {
    backgroundColor: '#FFEBEE',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EF5350',
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HomeScreen;
