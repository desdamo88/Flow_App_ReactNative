/**
 * Utilities pour l'export et l'import de layouts
 */

import { Alert, Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import JSZip from 'jszip';
import { LayoutElement, ImageElement } from '../types';

interface LayoutExportData {
  version: string;
  exportedAt: string;
  layout: LayoutElement[];
  metadata?: {
    name?: string;
    description?: string;
    author?: string;
  };
}

/**
 * Valide un layout importé
 */
export const validateLayout = (data: any): data is LayoutExportData => {
  if (!data || typeof data !== 'object') {
    return false;
  }

  if (!data.version || typeof data.version !== 'string') {
    return false;
  }

  if (!Array.isArray(data.layout)) {
    return false;
  }

  // Valider chaque élément du layout
  for (const element of data.layout) {
    if (!element.id || !element.type) {
      return false;
    }

    // Note: label is optional for separators (can be empty for spacing)
    if (element.type !== 'button' && element.type !== 'separator' && element.type !== 'image') {
      return false;
    }

    if (element.type === 'button') {
      if (!element.action || !element.action.type || !element.action.screenId) {
        return false;
      }
    }

    if (element.type === 'image') {
      if (!element.source && element.source !== '') {
        return false;
      }
    }
  }

  return true;
};

/**
 * Détecte si le layout contient des images en base64
 */
const hasBase64Images = (layout: LayoutElement[]): boolean => {
  return layout.some((element) => {
    if (element.type === 'image') {
      const img = element as ImageElement;
      return img.source && img.source.startsWith('data:');
    }
    return false;
  });
};

/**
 * Extrait les images du layout et retourne le layout modifié avec des références
 */
const extractImages = (layout: LayoutElement[]): { layout: LayoutElement[]; images: Map<string, string> } => {
  const images = new Map<string, string>();
  let imageCounter = 0;

  const modifiedLayout = layout.map((element) => {
    if (element.type === 'image') {
      const img = element as ImageElement;
      if (img.source && img.source.startsWith('data:')) {
        imageCounter++;
        const imageId = `image_${imageCounter}.png`;
        images.set(imageId, img.source);

        // Remplacer le base64 par une référence
        return {
          ...img,
          source: `ref:${imageId}`,
        };
      }
    }
    return element;
  });

  return { layout: modifiedLayout, images };
};

/**
 * Exporter le layout vers un fichier JSON ou ZIP (si images)
 */
export const exportLayout = async (
  layout: LayoutElement[],
  metadata?: { name?: string; description?: string; author?: string }
): Promise<boolean> => {
  try {
    console.log('[ExportLayout] Starting export...');

    // Vérifier si le layout contient des images base64
    const hasImages = hasBase64Images(layout);
    console.log('[ExportLayout] Has base64 images:', hasImages);

    if (hasImages) {
      // Export avec ZIP
      return await exportLayoutAsZip(layout, metadata);
    } else {
      // Export JSON simple
      return await exportLayoutAsJson(layout, metadata);
    }
  } catch (error) {
    console.error('Export error:', error);
    Alert.alert('Export Failed', 'Failed to export layout. Please try again.');
    return false;
  }
};

/**
 * Exporter comme JSON simple (sans images)
 */
const exportLayoutAsJson = async (
  layout: LayoutElement[],
  metadata?: { name?: string; description?: string; author?: string }
): Promise<boolean> => {
  const exportData: LayoutExportData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    layout,
    metadata,
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  const fileName = `flow-layout-${Date.now()}.json`;

  if (Platform.OS === 'web') {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    Alert.alert('Success', 'Layout exported successfully');
    return true;
  } else {
    const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, jsonString);

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Export Layout',
      });
      Alert.alert('Success', 'Layout exported successfully');
      return true;
    } else {
      Alert.alert('Error', 'Sharing is not available on this device');
      return false;
    }
  }
};

/**
 * Exporter comme ZIP (avec images)
 */
const exportLayoutAsZip = async (
  layout: LayoutElement[],
  metadata?: { name?: string; description?: string; author?: string }
): Promise<boolean> => {
  console.log('[ExportLayoutAsZip] Creating ZIP with images...');

  // Extraire les images et créer des références
  const { layout: modifiedLayout, images } = extractImages(layout);

  const exportData: LayoutExportData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    layout: modifiedLayout,
    metadata,
  };

  // Créer le ZIP
  const zip = new JSZip();

  // Ajouter le JSON
  zip.file('layout.json', JSON.stringify(exportData, null, 2));

  // Ajouter les images
  const imagesFolder = zip.folder('images');
  if (imagesFolder) {
    images.forEach((base64Data, imageId) => {
      // Extraire le base64 pur (sans le préfixe data:image/...)
      const base64Pure = base64Data.split(',')[1];
      imagesFolder.file(imageId, base64Pure, { base64: true });
    });
  }

  console.log('[ExportLayoutAsZip] ZIP created with', images.size, 'images');

  // Générer le ZIP en blob/base64
  const fileName = `flow-layout-${Date.now()}.zip`;

  if (Platform.OS === 'web') {
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    Alert.alert('Success', `Layout exported with ${images.size} image(s)`);
    return true;
  } else {
    const base64 = await zip.generateAsync({ type: 'base64' });
    const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/zip',
        dialogTitle: 'Export Layout',
      });
      Alert.alert('Success', `Layout exported with ${images.size} image(s)`);
      return true;
    } else {
      Alert.alert('Error', 'Sharing is not available on this device');
      return false;
    }
  }
};

/**
 * Remplace les références d'images par leur base64
 */
const resolveImageReferences = (layout: LayoutElement[], images: Map<string, string>): LayoutElement[] => {
  return layout.map((element) => {
    if (element.type === 'image') {
      const img = element as ImageElement;
      if (img.source && img.source.startsWith('ref:')) {
        const imageId = img.source.substring(4); // Enlever "ref:"
        const base64Data = images.get(imageId);
        if (base64Data) {
          return {
            ...img,
            source: base64Data,
          };
        }
      }
    }
    return element;
  });
};

/**
 * Importer un layout depuis un fichier JSON ou ZIP
 */
export const importLayout = async (): Promise<LayoutElement[] | null> => {
  try {
    console.log('[ImportLayout] Starting import...');

    if (Platform.OS === 'web') {
      // Sur web, utiliser input file
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json,.json,application/zip,.zip';
        input.onchange = async (e: any) => {
          const file = e.target.files[0];
          if (!file) {
            resolve(null);
            return;
          }

          try {
            // Détecter le type de fichier
            const isZip = file.name.endsWith('.zip') || file.type === 'application/zip';
            console.log('[ImportLayout] File type:', isZip ? 'ZIP' : 'JSON');

            if (isZip) {
              // Importer depuis ZIP
              const arrayBuffer = await file.arrayBuffer();
              const layout = await importFromZip(arrayBuffer);
              resolve(layout);
            } else {
              // Importer depuis JSON
              const reader = new FileReader();
              reader.onload = (event) => {
                try {
                  const jsonString = event.target?.result as string;
                  const data = JSON.parse(jsonString);

                  if (!validateLayout(data)) {
                    Alert.alert('Invalid File', 'The selected file is not a valid layout file');
                    resolve(null);
                    return;
                  }

                  Alert.alert('Success', 'Layout imported successfully');
                  resolve(data.layout);
                } catch (error) {
                  Alert.alert('Import Failed', 'Failed to parse the layout file');
                  resolve(null);
                }
              };
              reader.readAsText(file);
            }
          } catch (error) {
            console.error('[ImportLayout] Error:', error);
            Alert.alert('Import Failed', 'Failed to import layout');
            resolve(null);
          }
        };
        input.click();
      });
    } else {
      // Sur mobile, utiliser le document picker
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'application/zip'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return null;
      }

      const uri = result.assets[0].uri;
      const fileName = result.assets[0].name;

      // Détecter le type de fichier
      const isZip = fileName.endsWith('.zip') || result.assets[0].mimeType === 'application/zip';
      console.log('[ImportLayout] File type:', isZip ? 'ZIP' : 'JSON');

      if (isZip) {
        // Lire le fichier ZIP en base64
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // Convertir en ArrayBuffer
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const arrayBuffer = bytes.buffer;

        return await importFromZip(arrayBuffer);
      } else {
        // Importer JSON simple
        const fileContent = await FileSystem.readAsStringAsync(uri);
        const data = JSON.parse(fileContent);

        if (!validateLayout(data)) {
          Alert.alert('Invalid File', 'The selected file is not a valid layout file');
          return null;
        }

        Alert.alert('Success', 'Layout imported successfully');
        return data.layout;
      }
    }
  } catch (error) {
    console.error('Import error:', error);
    Alert.alert('Import Failed', 'Failed to import layout. Please try again.');
    return null;
  }
};

/**
 * Importer depuis un ZIP
 */
const importFromZip = async (arrayBuffer: ArrayBuffer): Promise<LayoutElement[] | null> => {
  try {
    console.log('[ImportFromZip] Extracting ZIP...');

    const zip = await JSZip.loadAsync(arrayBuffer);

    // Lire le JSON
    const layoutFile = zip.file('layout.json');
    if (!layoutFile) {
      Alert.alert('Invalid ZIP', 'No layout.json found in the ZIP file');
      return null;
    }

    const jsonString = await layoutFile.async('string');
    const data = JSON.parse(jsonString);

    if (!validateLayout(data)) {
      Alert.alert('Invalid File', 'The selected file is not a valid layout file');
      return null;
    }

    // Lire les images
    const images = new Map<string, string>();
    const imagesFolder = zip.folder('images');

    if (imagesFolder) {
      const imageFiles = Object.keys(zip.files).filter((path) => path.startsWith('images/'));

      for (const imagePath of imageFiles) {
        const file = zip.file(imagePath);
        if (file) {
          const imageId = imagePath.split('/')[1]; // "images/image_1.png" -> "image_1.png"
          const base64 = await file.async('base64');

          // Déterminer le type MIME
          let mimeType = 'image/png';
          if (imageId.endsWith('.jpg') || imageId.endsWith('.jpeg')) {
            mimeType = 'image/jpeg';
          } else if (imageId.endsWith('.gif')) {
            mimeType = 'image/gif';
          } else if (imageId.endsWith('.webp')) {
            mimeType = 'image/webp';
          }

          const dataUrl = `data:${mimeType};base64,${base64}`;
          images.set(imageId, dataUrl);
        }
      }
    }

    console.log('[ImportFromZip] Loaded', images.size, 'images');

    // Résoudre les références d'images
    const layout = resolveImageReferences(data.layout, images);

    Alert.alert('Success', `Layout imported with ${images.size} image(s)`);
    return layout;
  } catch (error) {
    console.error('[ImportFromZip] Error:', error);
    Alert.alert('Import Failed', 'Failed to extract ZIP file');
    return null;
  }
};

/**
 * Créer un layout template prédéfini
 */
export const createTemplateLayout = (
  templateName: 'basic' | 'advanced' | 'minimal',
  firstScreenId?: string
): LayoutElement[] => {
  const baseTimestamp = Date.now();
  const defaultScreenId = firstScreenId || '';

  switch (templateName) {
    case 'basic':
      return [
        {
          id: `sep-${baseTimestamp}`,
          type: 'separator',
          label: 'Control',
          color: '#E0E0E0',
          textColor: '#000000',
          order: 0,
        },
        {
          id: `btn-${baseTimestamp + 1}`,
          type: 'button',
          label: 'Play',
          color: '#4CAF50',
          textColor: '#FFFFFF',
          action: {
            type: 'play',
            screenId: defaultScreenId,
          },
          size: 'medium',
          order: 1,
        },
        {
          id: `btn-${baseTimestamp + 2}`,
          type: 'button',
          label: 'Stop',
          color: '#F44336',
          textColor: '#FFFFFF',
          action: {
            type: 'stop',
            screenId: defaultScreenId,
          },
          size: 'medium',
          order: 2,
        },
        {
          id: `btn-${baseTimestamp + 3}`,
          type: 'button',
          label: 'Black',
          color: '#000000',
          textColor: '#FFFFFF',
          action: {
            type: 'black',
            screenId: defaultScreenId,
          },
          size: 'medium',
          order: 3,
        },
      ];

    case 'advanced':
      return [
        {
          id: `sep-${baseTimestamp}`,
          type: 'separator',
          label: 'Playback',
          color: '#2196F3',
          textColor: '#FFFFFF',
          order: 0,
        },
        {
          id: `btn-${baseTimestamp + 1}`,
          type: 'button',
          label: 'Play Scene 1',
          color: '#4CAF50',
          textColor: '#FFFFFF',
          action: {
            type: 'play',
            screenId: defaultScreenId,
            autoplay: true,
          },
          size: 'large',
          order: 1,
        },
        {
          id: `btn-${baseTimestamp + 2}`,
          type: 'button',
          label: 'Pause',
          color: '#FF9800',
          textColor: '#FFFFFF',
          action: {
            type: 'pause',
            screenId: defaultScreenId,
          },
          size: 'medium',
          order: 2,
        },
        {
          id: `btn-${baseTimestamp + 3}`,
          type: 'button',
          label: 'Stop',
          color: '#F44336',
          textColor: '#FFFFFF',
          action: {
            type: 'stop',
            screenId: defaultScreenId,
          },
          size: 'medium',
          order: 3,
        },
        {
          id: `sep-${baseTimestamp + 4}`,
          type: 'separator',
          label: 'Volume',
          color: '#9C27B0',
          textColor: '#FFFFFF',
          order: 4,
        },
        {
          id: `btn-${baseTimestamp + 5}`,
          type: 'button',
          label: 'Volume 100%',
          color: '#607D8B',
          textColor: '#FFFFFF',
          action: {
            type: 'volume',
            screenId: defaultScreenId,
            volume: 100,
          },
          size: 'small',
          order: 5,
        },
        {
          id: `btn-${baseTimestamp + 6}`,
          type: 'button',
          label: 'Volume 50%',
          color: '#607D8B',
          textColor: '#FFFFFF',
          action: {
            type: 'volume',
            screenId: defaultScreenId,
            volume: 50,
          },
          size: 'small',
          order: 6,
        },
        {
          id: `btn-${baseTimestamp + 7}`,
          type: 'button',
          label: 'Mute',
          color: '#607D8B',
          textColor: '#FFFFFF',
          action: {
            type: 'volume',
            screenId: defaultScreenId,
            volume: 0,
          },
          size: 'small',
          order: 7,
        },
      ];

    case 'minimal':
      return [
        {
          id: `btn-${baseTimestamp}`,
          type: 'button',
          label: 'Play',
          color: '#4CAF50',
          textColor: '#FFFFFF',
          action: {
            type: 'play',
            screenId: defaultScreenId,
          },
          size: 'large',
          order: 0,
        },
        {
          id: `btn-${baseTimestamp + 1}`,
          type: 'button',
          label: 'Stop',
          color: '#F44336',
          textColor: '#FFFFFF',
          action: {
            type: 'stop',
            screenId: defaultScreenId,
          },
          size: 'large',
          order: 1,
        },
      ];

    default:
      return [];
  }
};
