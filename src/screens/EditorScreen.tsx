/**
 * Écran Éditeur
 * Permet de créer et modifier le layout de la page d'accueil
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useApp } from '../contexts/AppContext';
import {
  LayoutElement,
  ButtonElement,
  SeparatorElement,
  ImageElement,
} from '../types';
import EditElementModal from '../components/EditElementModal';
import { exportLayout, importLayout, createTemplateLayout } from '../utils/layoutImportExport';

type EditorScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Editor'>;

interface Props {
  navigation: EditorScreenNavigationProp;
}

const EditorScreen: React.FC<Props> = ({ navigation }) => {
  const { layout, updateLayout, gridConfig, displays, scenes, servers, activeServer, setActiveServer } = useApp();
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showImportExportMenu, setShowImportExportMenu] = useState(false);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);
  const [editingElement, setEditingElement] = useState<LayoutElement | null>(null);
  const [showGrid, setShowGrid] = useState(false);

  const handleAddSeparator = async () => {
    setShowAddMenu(false);
    const newSeparator: SeparatorElement = {
      id: `sep-${Date.now()}`,
      type: 'separator',
      label: 'New Zone',
      color: '#E0E0E0',
      textColor: '#000000',
      order: layout.length,
    };
    console.log('[EditorScreen] Adding separator:', newSeparator);
    try {
      await updateLayout([...layout, newSeparator]);
      console.log('[EditorScreen] Separator added successfully');
    } catch (error) {
      console.error('[EditorScreen] Failed to add separator:', error);
      Alert.alert('Error', 'Failed to add separator. Please try again.');
    }
  };

  const handleAddButton = async () => {
    setShowAddMenu(false);

    // Permettre l'ajout même sans écran configuré (l'utilisateur pourra le configurer après)
    const newButton: ButtonElement = {
      id: `btn-${Date.now()}`,
      type: 'button',
      label: 'New Button',
      color: '#007AFF',
      textColor: '#FFFFFF',
      action: {
        type: 'stop',
        screenId: displays.length > 0 ? displays[0]?.id : '',
      },
      size: 'medium',
      order: layout.length,
    };

    console.log('[EditorScreen] Adding button:', newButton);
    console.log('[EditorScreen] Current layout length:', layout.length);
    console.log('[EditorScreen] Available displays:', displays.length);

    try {
      await updateLayout([...layout, newButton]);
      console.log('[EditorScreen] Button added successfully');

      // Afficher un message pour informer l'utilisateur
      setTimeout(() => {
        if (displays.length === 0) {
          Alert.alert(
            'Button Added',
            'Button added! Connect to a media server in Settings to configure its action.'
          );
        } else {
          Alert.alert(
            'Button Added',
            'Tap the edit button (pencil icon) to configure this button\'s action, color, and label.'
          );
        }
      }, 300);
    } catch (error) {
      console.error('[EditorScreen] Failed to add button:', error);
      Alert.alert('Error', 'Failed to add button. Please try again.');
    }
  };

  const handleAddImage = async () => {
    setShowAddMenu(false);

    const newImage: ImageElement = {
      id: `img-${Date.now()}`,
      type: 'image',
      source: '', // Sera configuré dans le modal
      alt: 'New Image',
      fit: 'contain',
      backgroundColor: '#FFFFFF',
      color: '#FFFFFF',
      order: layout.length,
    };

    console.log('[EditorScreen] Adding image:', newImage);

    try {
      await updateLayout([...layout, newImage]);
      console.log('[EditorScreen] Image added successfully');

      // Ouvrir immédiatement le modal d'édition pour configurer l'image
      setTimeout(() => {
        setEditingElement(newImage);
      }, 300);
    } catch (error) {
      console.error('[EditorScreen] Failed to add image:', error);
      Alert.alert('Error', 'Failed to add image. Please try again.');
    }
  };

  const handleDeleteElement = (elementId: string) => {
    Alert.alert('Delete Element', 'Are you sure you want to delete this element?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const filtered = layout.filter((e) => e.id !== elementId);
            await updateLayout(filtered);
            console.log('[EditorScreen] Element deleted successfully');
          } catch (error) {
            console.error('[EditorScreen] Failed to delete element:', error);
            Alert.alert('Error', 'Failed to delete element. Please try again.');
          }
        },
      },
    ]);
  };

  const handleMoveUp = async (elementId: string) => {
    const index = layout.findIndex((e) => e.id === elementId);
    if (index > 0) {
      try {
        const newLayout = [...layout];
        [newLayout[index - 1], newLayout[index]] = [newLayout[index], newLayout[index - 1]];
        await updateLayout(newLayout.map((el, i) => ({ ...el, order: i })));
        console.log('[EditorScreen] Element moved up successfully');
      } catch (error) {
        console.error('[EditorScreen] Failed to move element up:', error);
        Alert.alert('Error', 'Failed to move element. Please try again.');
      }
    }
  };

  const handleMoveDown = async (elementId: string) => {
    const index = layout.findIndex((e) => e.id === elementId);
    if (index < layout.length - 1) {
      try {
        const newLayout = [...layout];
        [newLayout[index], newLayout[index + 1]] = [newLayout[index + 1], newLayout[index]];
        await updateLayout(newLayout.map((el, i) => ({ ...el, order: i })));
        console.log('[EditorScreen] Element moved down successfully');
      } catch (error) {
        console.error('[EditorScreen] Failed to move element down:', error);
        Alert.alert('Error', 'Failed to move element. Please try again.');
      }
    }
  };

  const handleSaveElement = async (updatedElement: LayoutElement) => {
    try {
      const newLayout = layout.map((el) =>
        el.id === updatedElement.id ? updatedElement : el
      );
      await updateLayout(newLayout);
      setEditingElement(null);
      console.log('[EditorScreen] Element saved successfully');
    } catch (error) {
      console.error('[EditorScreen] Failed to save element:', error);
      Alert.alert('Error', 'Failed to save element. Please try again.');
    }
  };

  const handleDuplicateElement = async (element: LayoutElement) => {
    try {
      const duplicatedElement: LayoutElement = {
        ...element,
        id: element.type === 'button' ? `btn-${Date.now()}` : `sep-${Date.now()}`,
        label: `${element.label} (Copy)`,
        order: layout.length,
      };
      await updateLayout([...layout, duplicatedElement]);
      console.log('[EditorScreen] Element duplicated successfully');
      Alert.alert('Success', 'Element duplicated');
    } catch (error) {
      console.error('[EditorScreen] Failed to duplicate element:', error);
      Alert.alert('Error', 'Failed to duplicate element. Please try again.');
    }
  };

  const handleExport = async () => {
    setShowImportExportMenu(false);
    if (layout.length === 0) {
      Alert.alert('Empty Layout', 'Cannot export an empty layout');
      return;
    }
    await exportLayout(layout, {
      name: 'My Flow Layout',
      description: 'Exported from Flow App',
    });
  };

  const handleImport = async () => {
    setShowImportExportMenu(false);
    console.log('[EditorScreen] Starting import...');
    try {
      const importedLayout = await importLayout();
      if (importedLayout) {
        console.log('[EditorScreen] Layout imported, updating...', importedLayout);
        await updateLayout(importedLayout);
        console.log('[EditorScreen] Layout updated successfully');
      } else {
        console.log('[EditorScreen] Import cancelled or failed');
      }
    } catch (error) {
      console.error('[EditorScreen] Failed to import layout:', error);
      Alert.alert('Error', 'Failed to import layout. Please try again.');
    }
  };

  const handleLoadTemplate = (templateName: 'basic' | 'advanced' | 'minimal') => {
    setShowTemplateMenu(false);

    console.log('[EditorScreen] Loading template:', templateName);
    console.log('[EditorScreen] Available displays:', displays.length);

    Alert.alert(
      'Load Template',
      'This will replace your current layout. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load',
          onPress: async () => {
            try {
              const firstScreenId = displays.length > 0 ? displays[0]?.id : '';
              const template = createTemplateLayout(templateName, firstScreenId);
              console.log('[EditorScreen] Template created:', template);
              await updateLayout(template);
              console.log('[EditorScreen] Template loaded successfully');

              if (displays.length === 0) {
                Alert.alert('Template Loaded', 'Template loaded! Connect to a media server in Settings to configure button actions.');
              } else {
                Alert.alert('Success', 'Template loaded successfully. You can now edit each button to assign specific actions.');
              }
            } catch (error) {
              console.error('[EditorScreen] Failed to load template:', error);
              Alert.alert('Error', 'Failed to load template. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    setShowImportExportMenu(false);
    Alert.alert(
      'Clear All Elements',
      'This will delete all elements from your layout. This action cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('[EditorScreen] Clearing all elements...');
              await updateLayout([]);
              console.log('[EditorScreen] Layout cleared successfully');
              Alert.alert('Success', 'Layout cleared');
            } catch (error) {
              console.error('[EditorScreen] Failed to clear layout:', error);
              Alert.alert('Error', 'Failed to clear layout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const renderElementPreview = (element: LayoutElement, index: number) => {
    const isFirst = index === 0;
    const isLast = index === layout.length - 1;

    // Actions communes pour tous les éléments
    const renderActions = () => (
      <View style={styles.elementActions}>
        <TouchableOpacity
          style={[styles.actionButton, isFirst && styles.actionButtonDisabled]}
          onPress={() => handleMoveUp(element.id)}
          disabled={isFirst}
        >
          <Feather name="chevron-up" size={18} color={isFirst ? '#ccc' : '#007AFF'} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, isLast && styles.actionButtonDisabled]}
          onPress={() => handleMoveDown(element.id)}
          disabled={isLast}
        >
          <Feather name="chevron-down" size={18} color={isLast ? '#ccc' : '#007AFF'} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDuplicateElement(element)}
        >
          <Feather name="copy" size={16} color="#4CAF50" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setEditingElement(element)}
        >
          <Feather name="edit-2" size={16} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteElement(element.id)}
        >
          <Feather name="trash-2" size={16} color="#F44336" />
        </TouchableOpacity>
      </View>
    );

    if (element.type === 'separator') {
      const isEmptySeparator = !element.label || element.label.trim() === '';
      return (
        <View key={element.id} style={styles.elementContainer}>
          <View style={[
            styles.elementPreview,
            { backgroundColor: isEmptySeparator ? '#f0f0f0' : element.color },
            isEmptySeparator && styles.emptySeparatorPreview,
          ]}>
            {isEmptySeparator ? (
              <Text style={styles.emptySeparatorText}>
                Empty Separator (Spacing)
              </Text>
            ) : (
              <Text style={[styles.separatorPreviewText, { color: element.textColor }]}>
                {element.label}
              </Text>
            )}
          </View>
          {renderActions()}
        </View>
      );
    } else if (element.type === 'image') {
      const imgElement = element as ImageElement;
      return (
        <View key={element.id} style={styles.elementContainer}>
          <View style={[styles.elementPreview, styles.imagePreview, { backgroundColor: imgElement.backgroundColor }]}>
            {imgElement.source ? (
              <View style={styles.imagePreviewContainer}>
                <Feather name="image" size={24} color="#666" />
                <Text style={styles.imagePreviewText}>{imgElement.alt || 'Image'}</Text>
                <Text style={styles.imagePreviewUrl} numberOfLines={1}>{imgElement.source}</Text>
              </View>
            ) : (
              <View style={styles.imagePreviewContainer}>
                <Feather name="image" size={24} color="#ccc" />
                <Text style={styles.imagePreviewText}>No image configured</Text>
              </View>
            )}
          </View>
          {renderActions()}
        </View>
      );
    } else {
      // Button
      const btnElement = element as ButtonElement;
      return (
        <View key={element.id} style={styles.elementContainer}>
          <View style={[styles.elementPreview, styles.buttonPreview, { backgroundColor: element.color }]}>
            <Text style={[styles.buttonPreviewText, { color: element.textColor }]}>
              {element.label}
            </Text>
            <Text style={styles.buttonActionText}>
              Action: {btnElement.action.type}
            </Text>
          </View>
          {renderActions()}
        </View>
      );
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={() => setShowGrid(!showGrid)}
            style={[styles.headerButton, showGrid && styles.headerButtonActive]}
          >
            <Feather name="grid" size={22} color={showGrid ? "#4CAF50" : "#fff"} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowImportExportMenu(true)}
            style={styles.headerButton}
          >
            <Feather name="more-vertical" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, showGrid]);

  // Rendu de la grille visuelle
  const renderGridOverlay = () => {
    if (!showGrid) return null;

    const gridLines = [];
    const { columns, rows, gap } = gridConfig;

    // Lignes verticales (colonnes)
    for (let i = 0; i <= columns; i++) {
      gridLines.push(
        <View
          key={`v-${i}`}
          style={[
            styles.gridLine,
            styles.gridLineVertical,
            { left: `${(i / columns) * 100}%` },
          ]}
        />
      );
    }

    // Lignes horizontales (rangées)
    for (let i = 0; i <= rows; i++) {
      gridLines.push(
        <View
          key={`h-${i}`}
          style={[
            styles.gridLine,
            styles.gridLineHorizontal,
            { top: `${(i / rows) * 100}%` },
          ]}
        />
      );
    }

    return (
      <View style={styles.gridOverlay} pointerEvents="none">
        {gridLines}
        <View style={styles.gridInfo}>
          <Text style={styles.gridInfoText}>
            {columns} × {rows} Grid ({gap}px gap)
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {layout.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No elements yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to add elements</Text>
          </View>
        ) : (
          layout
            .sort((a, b) => a.order - b.order)
            .map((element, index) => renderElementPreview(element, index))
        )}
      </ScrollView>

      {/* Grille visuelle */}
      {renderGridOverlay()}

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddMenu(true)}
        >
          <Text style={styles.addButtonText}>+ Add Element</Text>
        </TouchableOpacity>
      </View>

      {/* Menu d'ajout */}
      <Modal
        visible={showAddMenu}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddMenu(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Element</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleAddSeparator}
            >
              <Feather name="minus" size={20} color="#fff" style={styles.modalButtonIcon} />
              <Text style={styles.modalButtonText}>Add Separator</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleAddButton}
            >
              <Feather name="square" size={20} color="#fff" style={styles.modalButtonIcon} />
              <Text style={styles.modalButtonText}>Add Button</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleAddImage}
            >
              <Feather name="image" size={20} color="#fff" style={styles.modalButtonIcon} />
              <Text style={styles.modalButtonText}>Add Image</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalCancelButton]}
              onPress={() => setShowAddMenu(false)}
            >
              <Text style={styles.modalCancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal d'édition */}
      <EditElementModal
        visible={editingElement !== null}
        element={editingElement}
        gridConfig={gridConfig}
        displays={displays}
        scenes={scenes}
        servers={servers}
        activeServerId={activeServer?.id || null}
        onSave={handleSaveElement}
        onCancel={() => setEditingElement(null)}
        onServerChange={setActiveServer}
      />

      {/* Menu Import/Export */}
      <Modal
        visible={showImportExportMenu}
        transparent
        animationType="slide"
        onRequestClose={() => setShowImportExportMenu(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Layout Options</Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleExport}
            >
              <Feather name="download" size={20} color="#fff" style={styles.modalButtonIcon} />
              <View style={styles.modalButtonTextContainer}>
                <Text style={styles.modalButtonText}>Export Layout</Text>
                <Text style={styles.modalButtonSubtext}>Save as JSON file</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleImport}
            >
              <Feather name="upload" size={20} color="#fff" style={styles.modalButtonIcon} />
              <View style={styles.modalButtonTextContainer}>
                <Text style={styles.modalButtonText}>Import Layout</Text>
                <Text style={styles.modalButtonSubtext}>Load from JSON file</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setShowImportExportMenu(false);
                setTimeout(() => setShowTemplateMenu(true), 300);
              }}
            >
              <Feather name="layout" size={20} color="#fff" style={styles.modalButtonIcon} />
              <View style={styles.modalButtonTextContainer}>
                <Text style={styles.modalButtonText}>Load Template</Text>
                <Text style={styles.modalButtonSubtext}>Start with a preset</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.clearAllButton]}
              onPress={handleClearAll}
            >
              <Feather name="trash-2" size={20} color="#fff" style={styles.modalButtonIcon} />
              <View style={styles.modalButtonTextContainer}>
                <Text style={styles.modalButtonText}>Clear All Elements</Text>
                <Text style={styles.modalButtonSubtext}>Delete entire layout</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.modalCancelButton]}
              onPress={() => setShowImportExportMenu(false)}
            >
              <Text style={styles.modalCancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Menu Templates */}
      <Modal
        visible={showTemplateMenu}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTemplateMenu(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Template</Text>
            <Text style={styles.modalSubtext}>Select a preset layout to start with</Text>

            <TouchableOpacity
              style={[styles.modalButton, styles.templateButton]}
              onPress={() => handleLoadTemplate('minimal')}
            >
              <View style={styles.templateButtonContent}>
                <Text style={styles.modalButtonText}>Minimal</Text>
                <Text style={styles.templateDescription}>2 buttons: Play and Stop</Text>
              </View>
              <Feather name="chevron-right" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.templateButton]}
              onPress={() => handleLoadTemplate('basic')}
            >
              <View style={styles.templateButtonContent}>
                <Text style={styles.modalButtonText}>Basic</Text>
                <Text style={styles.templateDescription}>Essential controls with 1 separator</Text>
              </View>
              <Feather name="chevron-right" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.templateButton]}
              onPress={() => handleLoadTemplate('advanced')}
            >
              <View style={styles.templateButtonContent}>
                <Text style={styles.modalButtonText}>Advanced</Text>
                <Text style={styles.templateDescription}>Full controls with volume section</Text>
              </View>
              <Feather name="chevron-right" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.modalCancelButton]}
              onPress={() => setShowTemplateMenu(false)}
            >
              <Text style={styles.modalCancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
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
    padding: 15,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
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
  },
  elementContainer: {
    marginBottom: 15,
  },
  elementPreview: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 8,
  },
  buttonPreview: {
    minHeight: 70,
    justifyContent: 'center',
  },
  separatorPreviewText: {
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  emptySeparatorPreview: {
    minHeight: 40,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#ccc',
  },
  emptySeparatorText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  buttonPreviewText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  buttonActionText: {
    fontSize: 12,
    opacity: 0.7,
  },
  imagePreview: {
    minHeight: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreviewContainer: {
    alignItems: 'center',
  },
  imagePreviewText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 8,
  },
  imagePreviewUrl: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
    maxWidth: '100%',
  },
  elementActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 6,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  actionButtonDisabled: {
    opacity: 0.3,
  },
  deleteButton: {
    borderColor: '#F44336',
  },
  actionButtonText: {
    fontSize: 16,
  },
  footer: {
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  modalSubtext: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: 10,
  },
  modalButtonIcon: {
    marginRight: 10,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalCancelButton: {
    backgroundColor: '#f0f0f0',
  },
  modalCancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginRight: 15,
  },
  headerButtonActive: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderRadius: 6,
    padding: 4,
  },
  modalButtonTextContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  modalButtonSubtext: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.8,
    marginTop: 2,
  },
  templateButton: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  templateButtonContent: {
    flex: 1,
    alignItems: 'flex-start',
  },
  templateDescription: {
    color: '#fff',
    fontSize: 13,
    opacity: 0.8,
    marginTop: 4,
  },
  clearAllButton: {
    backgroundColor: '#F44336',
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 60, // Laisser de la place pour le footer
    backgroundColor: 'transparent',
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(76, 175, 80, 0.3)',
  },
  gridLineVertical: {
    width: 1,
    height: '100%',
  },
  gridLineHorizontal: {
    height: 1,
    width: '100%',
  },
  gridInfo: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  gridInfoText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default EditorScreen;
