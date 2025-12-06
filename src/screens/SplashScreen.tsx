/**
 * SplashScreen
 * Écran de démarrage avec logo Flow
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

interface Props {
  onFinish: () => void;
}

const SplashScreen: React.FC<Props> = ({ onFinish }) => {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);

  useEffect(() => {
    // Animation d'entrée
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Transition après 2.5 secondes
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        onFinish();
      });
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo Flow SVG */}
        <View style={styles.logoContainer}>
          <Svg width="120" height="120" viewBox="0 0 500 500">
            <Path d="M43.385,45.519C42.643,45.519 41.898,45.5 41.151,45.462C17.286,44.255 -1.148,23.862 0.056,0L20.031,1.008C19.382,13.857 29.309,24.838 42.159,25.488C48.396,25.803 54.358,23.673 58.982,19.493C63.605,15.315 66.324,9.585 66.638,3.361C66.666,2.801 66.675,2.254 66.664,1.74L86.66,1.333C86.68,2.315 86.664,3.334 86.613,4.363C86.03,15.927 80.98,26.569 72.393,34.33C64.362,41.59 54.134,45.519 43.385,45.519Z" transform="matrix(4.46485,0,0,4.46485,56.5199,293.761)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M51.982,46.495C53.192,47.705 53.192,49.668 51.982,50.878L45.405,57.455C44.195,58.665 42.232,58.665 41.022,57.455L34.445,50.878C33.235,49.668 33.235,47.705 34.445,46.495L41.022,39.918C42.232,38.708 44.195,38.708 45.405,39.918L51.982,46.495Z" transform="matrix(4.46485,0,0,4.46485,56.5199,62.0056)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M19.982,57.495C21.192,58.705 21.192,60.668 19.982,61.878L13.405,68.455C12.195,69.665 10.232,69.665 9.022,68.455L2.445,61.878C1.235,60.668 1.235,58.705 2.445,57.495L9.022,50.918C10.232,49.708 12.195,49.708 13.405,50.918L19.982,57.495Z" transform="matrix(4.46485,0,0,4.46485,56.5199,22.5636)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M84.732,55.745C85.942,56.955 85.942,58.918 84.732,60.128L78.154,66.705C76.945,67.915 74.982,67.915 73.771,66.705L67.195,60.128C65.985,58.918 65.985,56.955 67.195,55.745L73.771,49.168C74.982,47.958 76.945,47.958 78.154,49.168L84.732,55.745Z" transform="matrix(4.46485,0,0,4.46485,56.5199,38.9971)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M49.747,68.832C50.579,69.662 50.579,71.011 49.747,71.841L45.233,76.357C44.402,77.188 43.053,77.188 42.223,76.357L37.706,71.841C36.876,71.011 36.876,69.662 37.706,68.832L42.223,64.316C43.053,63.484 44.402,63.484 45.233,64.316L49.747,68.832Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-131.313)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M27.777,76.383C28.608,77.214 28.608,78.562 27.777,79.392L23.261,83.909C22.431,84.739 21.082,84.739 20.252,83.909L15.737,79.392C14.905,78.562 14.905,77.214 15.737,76.383L20.252,71.868C21.082,71.037 22.431,71.037 23.261,71.868L27.777,76.383Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-198.752)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M72.234,75.183C73.065,76.013 73.065,77.361 72.234,78.191L67.719,82.708C66.887,83.538 65.54,83.538 64.709,82.708L60.193,78.191C59.363,77.361 59.363,76.013 60.193,75.183L64.709,70.667C65.54,69.836 66.887,69.836 67.719,70.667L72.234,75.183Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-188.042)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M48.994,85.992C49.655,86.651 49.655,87.721 48.994,88.381L45.409,91.968C44.749,92.628 43.678,92.628 43.019,91.968L39.432,88.381C38.773,87.721 38.773,86.651 39.432,85.992L43.019,82.406C43.678,81.745 44.749,81.745 45.409,82.406L48.994,85.992Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-281.844)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M31.547,91.989C32.207,92.649 32.207,93.719 31.547,94.379L27.961,97.965C27.302,98.625 26.232,98.625 25.572,97.965L21.987,94.379C21.325,93.719 21.325,92.649 21.987,91.989L25.572,88.403C26.232,87.743 27.302,87.743 27.961,88.403L31.547,91.989Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-335.386)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M66.851,91.037C67.51,91.696 67.51,92.766 66.851,93.426L63.265,97.012C62.605,97.671 61.535,97.671 60.875,97.012L57.288,93.426C56.629,92.766 56.629,91.696 57.288,91.037L60.875,87.45C61.535,86.79 62.605,86.79 63.265,87.45L66.851,91.037Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-326.875)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M48.754,101.301C49.244,101.789 49.244,102.583 48.754,103.071L46.098,105.728C45.61,106.218 44.816,106.218 44.327,105.728L41.67,103.071C41.182,102.583 41.182,101.789 41.67,101.301L44.327,98.643C44.816,98.154 45.61,98.154 46.098,98.643L48.754,101.301Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-415.789)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M35.827,105.744C36.317,106.233 36.317,107.026 35.827,107.515L33.17,110.173C32.682,110.661 31.889,110.661 31.4,110.173L28.743,107.515C28.253,107.026 28.253,106.233 28.743,105.744L31.4,103.088C31.889,102.599 32.682,102.599 33.17,103.088L35.827,105.744Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-455.478)" fill="#ffffff" fillRule="nonzero"/>
            <Path d="M61.986,105.039C62.474,105.527 62.474,106.32 61.986,106.809L59.328,109.466C58.839,109.954 58.047,109.954 57.558,109.466L54.901,106.809C54.412,106.32 54.412,105.527 54.901,105.039L57.558,102.381C58.047,101.893 58.839,101.893 59.328,102.381L61.986,105.039Z" transform="matrix(4.46485,0,0,4.46485,56.5199,-449.173)" fill="#ffffff" fillRule="nonzero"/>
          </Svg>
        </View>

        {/* Texte Flow Control */}
        <Text style={styles.title}>FLOW</Text>
        <Text style={styles.subtitle}>Control</Text>

        {/* Version */}
        <Text style={styles.version}>v1.0</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#007AFF', // Fond bleu
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 30,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 4,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '300',
    color: '#ffffff',
    letterSpacing: 2,
    opacity: 0.9,
  },
  version: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.6,
    marginTop: 30,
  },
});

export default SplashScreen;
