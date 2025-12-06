/**
 * Écran de verrouillage par PIN
 * Protège l'accès à l'éditeur
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Vibration,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { StorageService } from '../services/StorageService';

type PinLockScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PinLock'>;
type PinLockScreenRouteProp = RouteProp<RootStackParamList, 'PinLock'>;

interface Props {
  navigation: PinLockScreenNavigationProp;
  route: PinLockScreenRouteProp;
}

const PinLockScreen: React.FC<Props> = ({ navigation, route }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const { targetScreen } = route.params;

  const handleNumberPress = (number: string) => {
    if (pin.length < 4) {
      const newPin = pin + number;
      setPin(newPin);
      setError('');

      // Vérifier automatiquement quand on a 4 chiffres
      if (newPin.length === 4) {
        setTimeout(() => verifyPin(newPin), 100);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const verifyPin = async (pinToVerify: string) => {
    try {
      const isValid = await StorageService.verifyPin(pinToVerify);

      if (isValid) {
        // PIN correct, naviguer vers l'écran cible
        navigation.replace(targetScreen);
      } else {
        // PIN incorrect
        Vibration.vibrate(500);
        setError('Incorrect PIN');
        setPin('');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to verify PIN');
      setPin('');
    }
  };

  const renderPinDots = () => {
    return (
      <View style={styles.pinDotsContainer}>
        {[0, 1, 2, 3].map((index) => (
          <View
            key={index}
            style={[
              styles.pinDot,
              pin.length > index && styles.pinDotFilled,
              error && styles.pinDotError,
            ]}
          />
        ))}
      </View>
    );
  };

  const renderNumberButton = (number: string) => (
    <TouchableOpacity
      key={number}
      style={styles.numberButton}
      onPress={() => handleNumberPress(number)}
    >
      <Text style={styles.numberButtonText}>{number}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Enter PIN</Text>
        <Text style={styles.subtitle}>4-digit PIN required to access Editor</Text>

        {renderPinDots()}

        {error && <Text style={styles.errorText}>{error}</Text>}

        <View style={styles.keypad}>
          <View style={styles.keypadRow}>
            {['1', '2', '3'].map(renderNumberButton)}
          </View>
          <View style={styles.keypadRow}>
            {['4', '5', '6'].map(renderNumberButton)}
          </View>
          <View style={styles.keypadRow}>
            {['7', '8', '9'].map(renderNumberButton)}
          </View>
          <View style={styles.keypadRow}>
            <View style={styles.numberButton} />
            {renderNumberButton('0')}
            <TouchableOpacity
              style={styles.numberButton}
              onPress={handleDelete}
              disabled={pin.length === 0}
            >
              <Text style={styles.deleteButtonText}>⌫</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 40,
  },
  pinDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ccc',
    marginHorizontal: 10,
  },
  pinDotFilled: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  pinDotError: {
    backgroundColor: '#F44336',
    borderColor: '#F44336',
  },
  errorText: {
    color: '#F44336',
    fontSize: 14,
    marginBottom: 20,
  },
  keypad: {
    width: '100%',
    maxWidth: 300,
    marginTop: 20,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  numberButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberButtonText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#333',
  },
  deleteButtonText: {
    fontSize: 28,
    color: '#666',
  },
  cancelButton: {
    marginTop: 30,
    paddingVertical: 12,
    paddingHorizontal: 30,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default PinLockScreen;
