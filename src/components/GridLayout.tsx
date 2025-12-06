/**
 * Composant GridLayout
 * Affiche les éléments dans une grille flexible
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions, Image } from 'react-native';
import { LayoutElement, ButtonElement, SeparatorElement, ImageElement, GridConfig } from '../types';

interface Props {
  layout: LayoutElement[];
  gridConfig?: GridConfig;
  onButtonPress?: (button: ButtonElement) => void;
  renderMode?: 'view' | 'edit'; // Mode affichage ou édition
}

const GridLayout: React.FC<Props> = ({
  layout,
  gridConfig: customGridConfig,
  onButtonPress,
  renderMode = 'view',
}) => {
  const { width } = useWindowDimensions();

  // Configuration de grille par défaut selon la taille de l'écran
  const getDefaultGridConfig = (): GridConfig => {
    if (width >= 768) {
      // iPad / Tablette : 8 colonnes
      return { columns: 8, rows: 10, gap: 12, minCellHeight: 80 };
    } else {
      // Smartphone : 4 colonnes
      return { columns: 4, rows: 10, gap: 10, minCellHeight: 70 };
    }
  };

  const gridConfig = customGridConfig || getDefaultGridConfig();

  // Auto-placement des éléments qui n'ont pas de position de grille définie
  const getAutoPlacedLayout = (): LayoutElement[] => {
    let currentRow = 1;
    let currentColumn = 1;

    return layout.map((element) => {
      if (element.grid) {
        // Si l'élément a déjà une position, la garder
        return element;
      }

      // Sinon, placer automatiquement
      const columnSpan = element.type === 'separator' ? gridConfig.columns : 1;
      const rowSpan = 1;

      // Si on dépasse la largeur, passer à la ligne suivante
      if (currentColumn + columnSpan - 1 > gridConfig.columns) {
        currentRow++;
        currentColumn = 1;
      }

      const positioned = {
        ...element,
        grid: {
          column: currentColumn,
          row: currentRow,
          columnSpan,
          rowSpan,
        },
      };

      // Mettre à jour la position pour le prochain élément
      if (element.type === 'separator') {
        // Les séparateurs prennent toute la largeur, on passe à la ligne suivante
        currentRow++;
        currentColumn = 1;
      } else {
        // Les boutons avancent dans la grille
        currentColumn += columnSpan;
        if (currentColumn > gridConfig.columns) {
          currentRow++;
          currentColumn = 1;
        }
      }

      return positioned;
    });
  };

  const placedLayout = getAutoPlacedLayout();

  // Calculer le nombre total de lignes nécessaires
  const maxRow = Math.max(
    ...placedLayout.map((el) => (el.grid?.row || 0) + (el.grid?.rowSpan || 1) - 1),
    1
  );

  // Créer la structure de la grille
  const renderGrid = () => {
    const rows: LayoutElement[][] = [];

    // Initialiser les lignes
    for (let i = 0; i < maxRow; i++) {
      rows.push([]);
    }

    // Placer les éléments dans les lignes
    placedLayout.forEach((element) => {
      const grid = element.grid!;
      rows[grid.row - 1].push(element);
    });

    return rows.map((rowElements, rowIndex) => (
      <View key={`row-${rowIndex}`} style={styles.gridRow}>
        {rowElements.map((element) => renderElement(element))}
      </View>
    ));
  };

  const renderElement = (element: LayoutElement) => {
    const grid = element.grid!;

    // Limiter le columnSpan au maximum de colonnes disponibles
    const clampedColumnSpan = Math.min(grid.columnSpan, gridConfig.columns);

    const columnWidth = 100 / gridConfig.columns;
    const elementWidth = columnWidth * clampedColumnSpan;

    // Container principal avec la largeur en %
    const elementContainerStyle = {
      width: `${elementWidth}%`,
    };

    // Wrapper interne pour le gap (margin à l'intérieur du container)
    const elementWrapperStyle = {
      margin: gridConfig.gap / 2,
      minHeight: gridConfig.minCellHeight * grid.rowSpan,
      flex: 1,
    };

    if (element.type === 'separator') {
      const isEmptySeparator = !element.label || element.label.trim() === '';
      return (
        <View key={element.id} style={elementContainerStyle}>
          <View style={elementWrapperStyle}>
            <View style={[
              styles.separator,
              { backgroundColor: isEmptySeparator ? 'transparent' : element.color },
              isEmptySeparator && styles.emptySeparator,
            ]}>
              {!isEmptySeparator && (
                <Text
                  style={[
                    styles.separatorText,
                    { color: element.textColor || '#000' },
                    element.textAlign && { textAlign: element.textAlign },
                  ]}
                >
                  {element.label}
                </Text>
              )}
            </View>
          </View>
        </View>
      );
    } else if (element.type === 'image') {
      const image = element as ImageElement;
      return (
        <View key={element.id} style={elementContainerStyle}>
          <View style={elementWrapperStyle}>
            <View
              style={[
                styles.imageContainer,
                { backgroundColor: image.backgroundColor || '#fff' },
              ]}
            >
              {image.source ? (
                <Image
                  source={{ uri: image.source }}
                  style={styles.image}
                  resizeMode={image.fit || 'contain'}
                  accessibilityLabel={image.alt}
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderText}>No image</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      );
    } else {
      const button = element as ButtonElement;
      const textAlignStyle = button.textAlign
        ? { textAlign: button.textAlign }
        : {};
      const verticalAlignStyle = button.verticalAlign
        ? button.verticalAlign === 'top'
          ? { justifyContent: 'flex-start' }
          : button.verticalAlign === 'bottom'
          ? { justifyContent: 'flex-end' }
          : { justifyContent: 'center' }
        : { justifyContent: 'center' };

      return (
        <View key={element.id} style={elementContainerStyle}>
          <View style={elementWrapperStyle}>
            <TouchableOpacity
              style={[
                styles.button,
                { backgroundColor: button.color },
                button.size === 'large' && styles.buttonLarge,
                button.size === 'small' && styles.buttonSmall,
                verticalAlignStyle,
              ]}
              onPress={() => onButtonPress?.(button)}
              disabled={renderMode === 'edit'}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: button.textColor || '#fff' },
                  textAlignStyle,
                ]}
              >
                {button.label}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      {renderGrid()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  separator: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: 'center',
  },
  separatorText: {
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  emptySeparator: {
    paddingVertical: 6,
    minHeight: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLarge: {
    paddingVertical: 20,
  },
  buttonSmall: {
    paddingVertical: 10,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  imageContainer: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    width: '100%',
  },
  imagePlaceholderText: {
    fontSize: 12,
    color: '#999',
  },
});

export default GridLayout;
