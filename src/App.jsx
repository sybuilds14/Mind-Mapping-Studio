import { useCallback, useEffect, useState } from 'react';
import ConfirmDialog from './components/common/ConfirmDialog.jsx';
import PromptModal from './components/common/PromptModal.jsx';
import Toast from './components/common/Toast.jsx';
import TopNav from './components/common/TopNav.jsx';
import DashboardView from './components/dashboard/DashboardView.jsx';
import CanvasEditor from './components/editor/CanvasEditor.jsx';
import TemplatesView from './components/templates/TemplatesView.jsx';
import { instantiateTemplate } from './data/templates.js';
import { createId } from './utils/id.js';
import {
  createMapRecord,
  deleteMapRecord,
  duplicateMapRecord,
  loadMaps,
  loadTheme,
  parseImportedMapJson,
  renameMapRecord,
  saveTheme,
  upsertMapRecord,
} from './utils/storage.js';

export default function App() {
  const [maps, setMaps] = useState(() => loadMaps());
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'templates' | 'editor'
  const [activeMapId, setActiveMapId] = useState(null);
  const [theme, setTheme] = useState(() => loadTheme());
  const [toast, setToast] = useState(null);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message, type = 'info') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleCreateNewMap = ({ title, description }) => {
    const centralNode = {
      id: createId('node'),
      text: title,
      notes: '',
      x: 420,
      y: 260,
      width: 204,
      height: 68,
      color: 'indigo',
      shape: 'pill',
    };
    const record = createMapRecord({
      title,
      description,
      nodes: [centralNode],
      connections: [],
      viewport: { x: 0, y: 0, zoom: 1 },
    });

    const result = upsertMapRecord(record);
    if (!result.ok) {
      notify(result.error || 'Could not save new map.', 'error');
      return;
    }

    setMaps(result.maps);
    setCreateModalOpen(false);
    setActiveMapId(record.id);
    setView('editor');
    notify(`Created "${record.title}".`, 'success');
  };

  const handleUseTemplate = (template) => {
    const hydrated = instantiateTemplate(template);
    const record = createMapRecord(hydrated);
    const result = upsertMapRecord(record);
    if (!result.ok) {
      notify(result.error || 'Could not create map from template.', 'error');
      return;
    }

    setMaps(result.maps);
    setActiveMapId(record.id);
    setView('editor');
    notify(`Started new map from ${template.title} template.`, 'success');
  };

  const handleOpenMap = (mapId) => {
    const exists = maps.some((m) => m.id === mapId);
    if (!exists) {
      notify('This mind map could not be found.', 'error');
      return;
    }
    setActiveMapId(mapId);
    setView('editor');
  };

  const handleSaveMapFromEditor = useCallback(
    (updatedMap, options = {}) => {
      const result = upsertMapRecord(updatedMap);
      if (!result.ok) {
        notify(result.error || 'Failed to save changes.', 'error');
        return false;
      }
      setMaps(result.maps);
      if (!options.silent) {
        notify('Saved successfully.', 'success');
      }
      return true;
    },
    [notify]
  );

  const handleRenameSubmit = ({ title, description }) => {
    if (!renameTarget) return;
    const result = renameMapRecord(renameTarget.id, title, description);
    if (!result.ok) {
      notify(result.error || 'Could not rename map.', 'error');
      return;
    }
    setMaps(result.maps);
    setRenameTarget(null);
    notify('Mind map updated.', 'success');
  };

  const handleDuplicateMap = (mapId) => {
    const result = duplicateMapRecord(mapId);
    if (!result.ok) {
      notify(result.error || 'Could not duplicate map.', 'error');
      return;
    }
    setMaps(result.maps);
    notify('Mind map duplicated.', 'success');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const result = deleteMapRecord(deleteTarget.id);
    if (!result.ok) {
      notify(result.error || 'Could not delete map.', 'error');
      return;
    }
    setMaps(result.maps);
    if (activeMapId === deleteTarget.id) {
      setActiveMapId(null);
      setView('dashboard');
    }
    setDeleteTarget(null);
    notify('Mind map deleted.', 'info');
  };

  const handleImportJson = (rawText) => {
    try {
      const importedRecord = parseImportedMapJson(rawText);
      const result = upsertMapRecord(importedRecord);
      if (!result.ok) {
        notify(result.error || 'Could not save imported map.', 'error');
        return;
      }
      setMaps(result.maps);
      notify(`Imported "${importedRecord.title}".`, 'success');
    } catch (error) {
      notify(error?.message || 'Invalid JSON mind map file.', 'error');
    }
  };

  const activeMap = maps.find((m) => m.id === activeMapId) || null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {view !== 'editor' && (
        <TopNav
          activeView={view}
          onNavigate={(nextView) => setView(nextView)}
          onCreateNew={() => setCreateModalOpen(true)}
        />
      )}

      {view === 'dashboard' && (
        <DashboardView
          maps={maps}
          theme={theme}
          onToggleTheme={toggleTheme}
          onCreateNew={() => setCreateModalOpen(true)}
          onOpenMap={handleOpenMap}
          onRenameMap={(map) => setRenameTarget(map)}
          onDuplicateMap={handleDuplicateMap}
          onDeleteMap={(map) => setDeleteTarget(map)}
          onImportJson={handleImportJson}
          onBrowseTemplates={() => setView('templates')}
        />
      )}

      {view === 'templates' && (
        <TemplatesView
          theme={theme}
          onToggleTheme={toggleTheme}
          onUseTemplate={handleUseTemplate}
          onBackToDashboard={() => setView('dashboard')}
        />
      )}

      {view === 'editor' && activeMap && (
        <CanvasEditor
          map={activeMap}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSaveMap={handleSaveMapFromEditor}
          onBack={() => {
            setMaps(loadMaps());
            setView('dashboard');
          }}
          onNotify={notify}
        />
      )}

      {/* Create New Map Modal */}
      <PromptModal
        open={createModalOpen}
        title="Create New Mind Map"
        submitLabel="Create Map"
        initialTitle=""
        initialDescription=""
        onSubmit={handleCreateNewMap}
        onCancel={() => setCreateModalOpen(false)}
      />

      {/* Rename Map Modal */}
      <PromptModal
        open={Boolean(renameTarget)}
        title="Rename Mind Map"
        submitLabel="Save Changes"
        initialTitle={renameTarget?.title || ''}
        initialDescription={renameTarget?.description || ''}
        onSubmit={handleRenameSubmit}
        onCancel={() => setRenameTarget(null)}
      />

      {/* Delete Map Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete mind map?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title || ''}"? This action cannot be undone.`}
        confirmLabel="Delete Map"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
