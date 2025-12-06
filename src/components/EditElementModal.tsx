/**
 * Modal d'édition d'éléments (Boutons et Séparateurs)
 * Permet de modifier tous les paramètres d'un élément du layout
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { LayoutElement, ButtonElement, SeparatorElement, ImageElement, ActionType, Display, Scene, GridConfig, HorizontalAlignment, VerticalAlignment, MediaServer } from '../types';

interface Props {
  visible: boolean;
  element: LayoutElement | null;
  gridConfig: GridConfig;
  displays: Display[];
  scenes: Scene[];
  servers: MediaServer[];
  activeServerId: string | null;
  onSave: (updatedElement: LayoutElement) => void;
  onCancel: () => void;
  onServerChange: (serverId: string) => void;
}

const PRESET_COLORS = [
  '#007AFF', // Blue
  '#4CAF50', // Green
  '#F44336', // Red
  '#FF9800', // Orange
  '#9C27B0', // Purple
  '#00BCD4', // Cyan
  '#E91E63', // Pink
  '#FFC107', // Amber
  '#607D8B', // Blue Grey
  '#795548', // Brown
  '#E0E0E0', // Light Grey
  '#333333', // Dark Grey
  '#000000', // Black
  '#FFFFFF', // White
];

const ACTION_TYPES: { value: ActionType; label: string; description: string }[] = [
  { value: 'load-scene', label: 'Load Scene', description: 'Load and play a specific scene' },
  { value: 'open', label: 'Open Window', description: 'Open the display window' },
  { value: 'close', label: 'Close Window', description: 'Close the display window' },
  { value: 'play', label: 'Play', description: 'Start playback' },
  { value: 'pause', label: 'Pause', description: 'Pause playback' },
  { value: 'stop', label: 'Stop', description: 'Stop playback completely' },
  { value: 'next', label: 'Next Scene', description: 'Jump to next scene in playlist' },
  { value: 'previous', label: 'Previous Scene', description: 'Jump to previous scene' },
  { value: 'volume', label: 'Set Volume', description: 'Adjust audio volume (0-100)' },
];

const BUTTON_SIZES: { value: 'small' | 'medium' | 'large'; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const EditElementModal: React.FC<Props> = ({
  visible,
  element,
  gridConfig,
  displays,
  scenes,
  servers,
  activeServerId,
  onSave,
  onCancel,
  onServerChange,
}) => {
  const [label, setLabel] = useState('');
  const [color, setColor] = useState('#007AFF');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [buttonSize, setButtonSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [actionType, setActionType] = useState<ActionType>('load-scene');
  const [selectedScreen, setSelectedScreen] = useState('');
  const [selectedScene, setSelectedScene] = useState('');
  const [volume, setVolume] = useState('100');
  const [autoplay, setAutoplay] = useState(true);

  // Grid properties
  const [columnSpan, setColumnSpan] = useState(1);
  const [rowSpan, setRowSpan] = useState(1);

  // Alignment properties
  const [textAlign, setTextAlign] = useState<HorizontalAlignment>('center');
  const [verticalAlign, setVerticalAlign] = useState<VerticalAlignment>('center');

  // Image properties
  const [imageSource, setImageSource] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageFit, setImageFit] = useState<'cover' | 'contain' | 'fill' | 'stretch'>('contain');
  const [imageBackgroundColor, setImageBackgroundColor] = useState('#FFFFFF');
  const [isPickingImage, setIsPickingImage] = useState(false);

  // Initialiser les valeurs quand l'élément change
  useEffect(() => {
    if (element) {
      setLabel(element.label || '');
      setColor(element.color);
      setTextColor(element.textColor || '#FFFFFF');

      // Grid properties
      setColumnSpan(element.grid?.columnSpan || (element.type === 'separator' ? gridConfig.columns : 1));
      setRowSpan(element.grid?.rowSpan || 1);

      // Alignment properties
      setTextAlign(element.textAlign || 'center');
      setVerticalAlign(element.verticalAlign || 'center');

      if (element.type === 'button') {
        const btn = element as ButtonElement;
        setButtonSize(btn.size || 'medium');
        setActionType(btn.action.type);
        setSelectedScreen(btn.action.screenId);
        setSelectedScene(btn.action.sceneId || '');
        setVolume(btn.action.volume?.toString() || '100');
        setAutoplay(btn.action.autoplay !== false);
      } else if (element.type === 'image') {
        const img = element as ImageElement;
        setImageSource(img.source || '');
        setImageAlt(img.alt || '');
        setImageFit(img.fit || 'contain');
        setImageBackgroundColor(img.backgroundColor || '#FFFFFF');
      }
    }
  }, [element, gridConfig.columns]);

  const handleSave = () => {
    if (!element) return;

    // Only require label for buttons and images, separators can be empty for spacing
    if (element.type !== 'separator' && !label.trim()) {
      Alert.alert('Error', 'Label cannot be empty');
      return;
    }

    // Validation de la grille
    if (columnSpan > gridConfig.columns) {
      Alert.alert('Error', `Column span cannot exceed grid columns (${gridConfig.columns})`);
      return;
    }

    if (rowSpan > gridConfig.rows) {
      Alert.alert('Error', `Row span cannot exceed grid rows (${gridConfig.rows})`);
      return;
    }

    if (element.type === 'button') {
      if (!selectedScreen) {
        Alert.alert('Error', 'Please select a screen');
        return;
      }

      if (actionType === 'load-scene' && !selectedScene) {
        Alert.alert('Error', 'Please select a scene for Load Scene action');
        return;
      }

      const updatedButton: ButtonElement = {
        ...element,
        label: label.trim(),
        color,
        textColor,
        textAlign,
        verticalAlign,
        size: buttonSize,
        grid: {
          column: element.grid?.column || 1,
          row: element.grid?.row || 1,
          columnSpan,
          rowSpan,
        },
        action: {
          type: actionType,
          screenId: selectedScreen,
          sceneId: actionType === 'load-scene' ? selectedScene : undefined,
          volume: actionType === 'volume' ? parseInt(volume, 10) : undefined,
          autoplay: actionType === 'load-scene' ? autoplay : undefined,
        },
      };
      onSave(updatedButton);
    } else if (element.type === 'image') {
      const updatedImage: ImageElement = {
        ...element,
        label: label.trim(),
        source: imageSource.trim(),
        alt: imageAlt.trim() || 'Image',
        fit: imageFit,
        backgroundColor: imageBackgroundColor,
        textAlign,
        verticalAlign,
        grid: {
          column: element.grid?.column || 1,
          row: element.grid?.row || 1,
          columnSpan,
          rowSpan,
        },
      };
      onSave(updatedImage);
    } else {
      const updatedSeparator: SeparatorElement = {
        ...element,
        label: label.trim(),
        color,
        textColor,
        textAlign,
        verticalAlign,
        grid: {
          column: element.grid?.column || 1,
          row: element.grid?.row || 1,
          columnSpan,
          rowSpan,
        },
      };
      onSave(updatedSeparator);
    }
  };

  const handlePickImage = async () => {
    try {
      console.log('[EditElementModal] Requesting image picker permission...');

      // Sur web, on utilise un input file standard
      if (Platform.OS === 'web') {
        return new Promise<void>((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/png,image/jpeg,image/jpg,image/gif,image/webp';
          input.onchange = async (e: any) => {
            const file = e.target.files[0];
            if (!file) {
              resolve();
              return;
            }

            setIsPickingImage(true);

            try {
              // Vérifier la taille
              if (file.size > 5 * 1024 * 1024) {
                Alert.alert(
                  'Image Too Large',
                  'The selected image is too large. Please choose a smaller image (max 5MB).'
                );
                setIsPickingImage(false);
                resolve();
                return;
              }

              // Lire le fichier en base64
              const reader = new FileReader();
              reader.onload = (event) => {
                const dataUrl = event.target?.result as string;
                console.log('[EditElementModal] Image loaded, size:', Math.round(dataUrl.length / 1024), 'KB');

                setImageSource(dataUrl);

                if (!imageAlt) {
                  setImageAlt(file.name);
                }

                Alert.alert('Success', 'Image loaded successfully');
                setIsPickingImage(false);
                resolve();
              };
              reader.onerror = () => {
                Alert.alert('Error', 'Failed to load image');
                setIsPickingImage(false);
                resolve();
              };
              reader.readAsDataURL(file);
            } catch (error) {
              console.error('[EditElementModal] Error reading file:', error);
              Alert.alert('Error', 'Failed to load image');
              setIsPickingImage(false);
              resolve();
            }
          };
          input.click();
        });
      }

      // Sur mobile, utiliser expo-image-picker
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Please grant permission to access your photos');
        return;
      }

      console.log('[EditElementModal] Opening image picker...');
      setIsPickingImage(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        console.log('[EditElementModal] Image selected:', asset.uri);

        // Lire le fichier et le convertir en base64
        const base64 = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: 'base64',
        });

        // Détecter le type MIME
        let mimeType = 'image/jpeg';
        if (asset.uri.toLowerCase().endsWith('.png')) {
          mimeType = 'image/png';
        } else if (asset.uri.toLowerCase().endsWith('.gif')) {
          mimeType = 'image/gif';
        } else if (asset.uri.toLowerCase().endsWith('.webp')) {
          mimeType = 'image/webp';
        }

        const dataUrl = `data:${mimeType};base64,${base64}`;

        console.log('[EditElementModal] Image converted to base64, size:', Math.round(dataUrl.length / 1024), 'KB');

        // Vérifier la taille (max 5MB en base64)
        if (dataUrl.length > 5 * 1024 * 1024) {
          Alert.alert(
            'Image Too Large',
            'The selected image is too large. Please choose a smaller image (max 5MB).'
          );
          setIsPickingImage(false);
          return;
        }

        setImageSource(dataUrl);

        if (!imageAlt) {
          const fileName = asset.uri.split('/').pop() || 'Image';
          setImageAlt(fileName);
        }

        Alert.alert('Success', 'Image loaded successfully');
      }
      setIsPickingImage(false);
    } catch (error) {
      console.error('[EditElementModal] Error picking image:', error);
      Alert.alert('Error', 'Failed to load image. Please try again.');
      setIsPickingImage(false);
    }
  };

  const renderColorPicker = (
    title: string,
    selectedColor: string,
    onColorSelect: (color: string) => void
  ) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.colorGrid}>
        {PRESET_COLORS.map((presetColor) => (
          <TouchableOpacity
            key={presetColor}
            style={[
              styles.colorSwatch,
              { backgroundColor: presetColor },
              selectedColor === presetColor && styles.colorSwatchSelected,
            ]}
            onPress={() => onColorSelect(presetColor)}
          >
            {selectedColor === presetColor && (
              <Feather name="check" size={20} color={presetColor === '#FFFFFF' ? '#000' : '#fff'} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (!element) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onCancel}>
            <Feather name="x" size={28} color="#666" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            Edit {element.type === 'button' ? 'Button' : element.type === 'image' ? 'Image' : 'Separator'}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Label */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Label{element.type === 'separator' ? ' (Optional - leave empty for spacing)' : ''}
            </Text>
            <TextInput
              style={styles.input}
              value={label}
              onChangeText={setLabel}
              placeholder={element.type === 'separator' ? 'Leave empty to create spacing' : 'Enter label'}
              placeholderTextColor="#999"
            />
          </View>

          {/* Background Color - Only for buttons and separators */}
          {element.type !== 'image' && renderColorPicker('Background Color', color, setColor)}

          {/* Text Color - Only for buttons and separators */}
          {element.type !== 'image' && renderColorPicker('Text Color', textColor, setTextColor)}

          {/* Grid Size */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Grid Size</Text>
            <Text style={styles.sectionSubtitle}>
              Max: {gridConfig.columns} columns × {gridConfig.rows} rows
            </Text>

            <View style={styles.gridSizeRow}>
              <View style={styles.gridSizeControl}>
                <Text style={styles.gridSizeLabel}>Width (columns)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.gridSizeButtons}>
                    {Array.from({ length: Math.min(gridConfig.columns, 8) }, (_, i) => i + 1).map((value) => (
                      <TouchableOpacity
                        key={`col-${value}`}
                        style={[
                          styles.gridSizeButton,
                          columnSpan === value && styles.gridSizeButtonActive,
                        ]}
                        onPress={() => setColumnSpan(value)}
                      >
                        <Text
                          style={[
                            styles.gridSizeButtonText,
                            columnSpan === value && styles.gridSizeButtonTextActive,
                          ]}
                        >
                          {value}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.gridSizeControl}>
                <Text style={styles.gridSizeLabel}>Height (rows)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.gridSizeButtons}>
                    {Array.from({ length: Math.min(gridConfig.rows, 6) }, (_, i) => i + 1).map((value) => (
                      <TouchableOpacity
                        key={`row-${value}`}
                        style={[
                          styles.gridSizeButton,
                          rowSpan === value && styles.gridSizeButtonActive,
                        ]}
                        onPress={() => setRowSpan(value)}
                      >
                        <Text
                          style={[
                            styles.gridSizeButtonText,
                            rowSpan === value && styles.gridSizeButtonTextActive,
                          ]}
                        >
                          {value}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </View>
          </View>

          {/* Text Alignment */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Text Alignment</Text>

            <Text style={styles.gridSizeLabel}>Horizontal</Text>
            <View style={styles.segmentedControl}>
              <TouchableOpacity
                style={[styles.segmentButton, textAlign === 'left' && styles.segmentButtonActive]}
                onPress={() => setTextAlign('left')}
              >
                <Feather name="align-left" size={18} color={textAlign === 'left' ? '#fff' : '#333'} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segmentButton, textAlign === 'center' && styles.segmentButtonActive]}
                onPress={() => setTextAlign('center')}
              >
                <Feather name="align-center" size={18} color={textAlign === 'center' ? '#fff' : '#333'} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segmentButton, textAlign === 'right' && styles.segmentButtonActive]}
                onPress={() => setTextAlign('right')}
              >
                <Feather name="align-right" size={18} color={textAlign === 'right' ? '#fff' : '#333'} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.gridSizeLabel, { marginTop: 15 }]}>Vertical</Text>
            <View style={styles.segmentedControl}>
              <TouchableOpacity
                style={[styles.segmentButton, verticalAlign === 'top' && styles.segmentButtonActive]}
                onPress={() => setVerticalAlign('top')}
              >
                <Text style={[styles.segmentButtonText, verticalAlign === 'top' && styles.segmentButtonTextActive]}>
                  Top
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segmentButton, verticalAlign === 'center' && styles.segmentButtonActive]}
                onPress={() => setVerticalAlign('center')}
              >
                <Text style={[styles.segmentButtonText, verticalAlign === 'center' && styles.segmentButtonTextActive]}>
                  Center
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segmentButton, verticalAlign === 'bottom' && styles.segmentButtonActive]}
                onPress={() => setVerticalAlign('bottom')}
              >
                <Text style={[styles.segmentButtonText, verticalAlign === 'bottom' && styles.segmentButtonTextActive]}>
                  Bottom
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Image-specific options */}
          {element.type === 'image' && (
            <>
              {/* Image Picker */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Image Source</Text>
                <Text style={styles.sectionSubtitle}>
                  Pick an image from your gallery or enter a URL
                </Text>

                <TouchableOpacity
                  style={styles.imagePickerButton}
                  onPress={handlePickImage}
                  disabled={isPickingImage}
                >
                  {isPickingImage ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <View style={{ marginRight: 10 }}>
                        <Feather name="image" size={20} color="#fff" />
                      </View>
                      <Text style={styles.imagePickerButtonText}>Pick Image from Gallery</Text>
                    </>
                  )}
                </TouchableOpacity>

                <Text style={styles.orDivider}>OR</Text>

                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={imageSource}
                  onChangeText={setImageSource}
                  placeholder="https://example.com/image.png"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                />

                {imageSource && (
                  <View style={styles.imagePreviewInfo}>
                    <View style={{ marginRight: 8 }}>
                      <Feather name="check-circle" size={16} color="#4CAF50" />
                    </View>
                    <Text style={styles.imagePreviewInfoText}>
                      {imageSource.startsWith('data:')
                        ? `Image loaded (${Math.round(imageSource.length / 1024)} KB)`
                        : 'URL entered'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Alt Text */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Alt Text (Optional)</Text>
                <TextInput
                  style={styles.input}
                  value={imageAlt}
                  onChangeText={setImageAlt}
                  placeholder="Image description"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Fit Mode */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Image Fit Mode</Text>
                <View style={styles.fitModeGrid}>
                  {(['cover', 'contain', 'fill', 'stretch'] as const).map((mode) => (
                    <TouchableOpacity
                      key={mode}
                      style={[
                        styles.fitModeButton,
                        imageFit === mode && styles.fitModeButtonActive,
                      ]}
                      onPress={() => setImageFit(mode)}
                    >
                      <Text
                        style={[
                          styles.fitModeButtonText,
                          imageFit === mode && styles.fitModeButtonTextActive,
                        ]}
                      >
                        {mode.charAt(0).toUpperCase() + mode.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Background Color */}
              {renderColorPicker('Background Color', imageBackgroundColor, setImageBackgroundColor)}
            </>
          )}

          {/* Button-specific options */}
          {element.type === 'button' && (
            <>
              {/* Server Selection */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Media Server</Text>
                {servers.length === 0 ? (
                  <View style={styles.warningBox}>
                    <View style={{ marginRight: 10 }}>
                      <Feather name="alert-circle" size={18} color="#FF9800" />
                    </View>
                    <Text style={styles.warningText}>
                      No servers configured. Add a server in Settings first.
                    </Text>
                  </View>
                ) : (
                  <View style={styles.pickerContainer}>
                    {servers.map((server) => (
                      <TouchableOpacity
                        key={server.id}
                        style={[
                          styles.pickerItem,
                          activeServerId === server.id && styles.pickerItemActive,
                        ]}
                        onPress={() => onServerChange(server.id)}
                      >
                        <View style={styles.pickerItemContent}>
                          <Text
                            style={[
                              styles.pickerItemText,
                              activeServerId === server.id && styles.pickerItemTextActive,
                            ]}
                          >
                            {server.name}
                          </Text>
                          <Text style={styles.pickerItemDescription}>
                            {server.url}
                          </Text>
                        </View>
                        {activeServerId === server.id && (
                          <Feather name="check" size={18} color="#007AFF" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Button Size */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Button Size</Text>
                <View style={styles.segmentedControl}>
                  {BUTTON_SIZES.map((size) => (
                    <TouchableOpacity
                      key={size.value}
                      style={[
                        styles.segmentButton,
                        buttonSize === size.value && styles.segmentButtonActive,
                      ]}
                      onPress={() => setButtonSize(size.value)}
                    >
                      <Text
                        style={[
                          styles.segmentButtonText,
                          buttonSize === size.value && styles.segmentButtonTextActive,
                        ]}
                      >
                        {size.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Action Type */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Action Type</Text>
                <View style={styles.pickerContainer}>
                  {ACTION_TYPES.map((action) => (
                    <TouchableOpacity
                      key={action.value}
                      style={[
                        styles.pickerItem,
                        actionType === action.value && styles.pickerItemActive,
                      ]}
                      onPress={() => setActionType(action.value)}
                    >
                      <View style={styles.pickerItemContent}>
                        <Text
                          style={[
                            styles.pickerItemText,
                            actionType === action.value && styles.pickerItemTextActive,
                          ]}
                        >
                          {action.label}
                        </Text>
                        <Text style={styles.pickerItemDescription}>
                          {action.description}
                        </Text>
                      </View>
                      {actionType === action.value && (
                        <Feather name="check" size={18} color="#007AFF" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Screen Selector */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Target Screen</Text>
                <View style={styles.pickerContainer}>
                  {displays.length === 0 ? (
                    <Text style={styles.emptyText}>No screens available</Text>
                  ) : (
                    displays.map((display) => (
                      <TouchableOpacity
                        key={display.id}
                        style={[
                          styles.pickerItem,
                          selectedScreen === display.id && styles.pickerItemActive,
                        ]}
                        onPress={() => setSelectedScreen(display.id)}
                      >
                        <Text
                          style={[
                            styles.pickerItemText,
                            selectedScreen === display.id && styles.pickerItemTextActive,
                          ]}
                        >
                          {display.name}
                        </Text>
                        {selectedScreen === display.id && (
                          <Feather name="check" size={18} color="#007AFF" />
                        )}
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              </View>

              {/* Scene Selector (only for 'load-scene' action) */}
              {actionType === 'load-scene' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Scene to Load</Text>
                  <View style={styles.pickerContainer}>
                    {scenes.length === 0 ? (
                      <Text style={styles.emptyText}>No scenes available</Text>
                    ) : (
                      scenes.map((scene) => (
                        <TouchableOpacity
                          key={scene.id}
                          style={[
                            styles.pickerItem,
                            selectedScene === scene.id && styles.pickerItemActive,
                          ]}
                          onPress={() => setSelectedScene(scene.id)}
                        >
                          <View style={styles.pickerItemContent}>
                            <Text
                              style={[
                                styles.pickerItemText,
                                selectedScene === scene.id && styles.pickerItemTextActive,
                              ]}
                            >
                              {scene.name}
                            </Text>
                            {scene.type && (
                              <Text style={styles.pickerItemDescription}>
                                {scene.type} • Order: {scene.order}
                              </Text>
                            )}
                          </View>
                          {selectedScene === scene.id && (
                            <Feather name="check" size={18} color="#007AFF" />
                          )}
                        </TouchableOpacity>
                      ))
                    )}
                  </View>
                </View>
              )}

              {/* Autoplay Toggle (only for 'load-scene' action) */}
              {actionType === 'load-scene' && (
                <View style={styles.section}>
                  <View style={styles.switchRow}>
                    <View>
                      <Text style={styles.sectionTitle}>Autoplay</Text>
                      <Text style={styles.switchDescription}>
                        Start playing immediately when scene loads
                      </Text>
                    </View>
                    <Switch
                      value={autoplay}
                      onValueChange={setAutoplay}
                      trackColor={{ false: '#ccc', true: '#007AFF' }}
                    />
                  </View>
                </View>
              )}

              {/* Volume (only for 'volume' action) */}
              {actionType === 'volume' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Volume Level (0-100)</Text>
                  <TextInput
                    style={styles.input}
                    value={volume}
                    onChangeText={(text) => {
                      const num = parseInt(text, 10);
                      if (text === '' || (!isNaN(num) && num >= 0 && num <= 100)) {
                        setVolume(text);
                      }
                    }}
                    placeholder="100"
                    placeholderTextColor="#999"
                    keyboardType="number-pad"
                  />
                </View>
              )}
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingTop: 50, // Safe area
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorSwatch: {
    width: 50,
    height: 50,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    borderColor: '#333',
    borderWidth: 3,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  segmentButtonActive: {
    backgroundColor: '#007AFF',
  },
  segmentButtonText: {
    fontSize: 14,
    color: '#333',
  },
  segmentButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  pickerItemActive: {
    backgroundColor: '#E3F2FD',
  },
  pickerItemContent: {
    flex: 1,
  },
  pickerItemText: {
    fontSize: 16,
    color: '#333',
  },
  pickerItemTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  pickerItemDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  switchDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    padding: 15,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 15,
    marginTop: -8,
  },
  gridSizeRow: {
    flexDirection: 'row',
    gap: 15,
  },
  gridSizeControl: {
    flex: 1,
  },
  gridSizeLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  gridSizeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  gridSizeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
  },
  gridSizeButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  gridSizeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  gridSizeButtonTextActive: {
    color: '#fff',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  fitModeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  fitModeButton: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    alignItems: 'center',
  },
  fitModeButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  fitModeButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  fitModeButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  imagePickerButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 15,
  },
  imagePickerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  orDivider: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginVertical: 10,
  },
  imagePreviewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 6,
    marginTop: 10,
  },
  imagePreviewInfoText: {
    fontSize: 14,
    color: '#2E7D32',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#E65100',
  },
});

export default EditElementModal;
