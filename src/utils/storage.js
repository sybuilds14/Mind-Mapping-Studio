import { createId } from './id.js';

const MAPS_STORAGE_KEY = 'mind_mapping_studio_maps_v1';
const THEME_STORAGE_KEY = 'mind_mapping_studio_theme_v1';

/**
 * Loads all saved mind maps from browser Local Storage, sorted by most recently updated.
 */
export function loadMaps() {
  try {
    const raw = localStorage.getItem(MAPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === 'object' && item.id)
      .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
  } catch (error) {
    console.error('Failed to load mind maps from Local Storage:', error);
    return [];
  }
}

/**
 * Persists the entire maps array to Local Storage safely.
 */
export function saveMaps(maps) {
  try {
    localStorage.setItem(MAPS_STORAGE_KEY, JSON.stringify(maps));
    return { ok: true };
  } catch (error) {
    console.error('Failed to save mind maps to Local Storage:', error);
    return {
      ok: false,
      error: 'Unable to save to browser storage. Storage quota may be full.',
    };
  }
}

/**
 * Creates a fresh normalized mind map object.
 */
export function createMapRecord({
  title = 'Untitled Mind Map',
  description = '',
  nodes = [],
  connections = [],
  viewport = { x: 0, y: 0, zoom: 1 },
} = {}) {
  const now = new Date().toISOString();
  return {
    id: createId('map'),
    title: title.trim() || 'Untitled Mind Map',
    description: description.trim(),
    nodes: Array.isArray(nodes) ? nodes : [],
    connections: Array.isArray(connections) ? connections : [],
    viewport: viewport || { x: 0, y: 0, zoom: 1 },
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Inserts or updates a single map record by ID without modifying other maps.
 */
export function upsertMapRecord(updatedMap) {
  const maps = loadMaps();
  const timestamped = {
    ...updatedMap,
    updatedAt: new Date().toISOString(),
  };
  const existingIndex = maps.findIndex((m) => m.id === updatedMap.id);
  let nextMaps;
  if (existingIndex >= 0) {
    nextMaps = maps.map((m) => (m.id === updatedMap.id ? timestamped : m));
  } else {
    nextMaps = [timestamped, ...maps];
  }
  const result = saveMaps(nextMaps);
  return { ...result, maps: loadMaps(), savedMap: timestamped };
}

/**
 * Deletes a map by ID.
 */
export function deleteMapRecord(mapId) {
  const maps = loadMaps().filter((m) => m.id !== mapId);
  const result = saveMaps(maps);
  return { ...result, maps };
}

/**
 * Renames a map and updates its description by ID.
 */
export function renameMapRecord(mapId, newTitle, newDescription) {
  const maps = loadMaps().map((m) => {
    if (m.id !== mapId) return m;
    return {
      ...m,
      title: newTitle.trim() || m.title,
      description: typeof newDescription === 'string' ? newDescription.trim() : m.description,
      updatedAt: new Date().toISOString(),
    };
  });
  const result = saveMaps(maps);
  return { ...result, maps: loadMaps() };
}

/**
 * Duplicates an existing map with new unique IDs for the map, nodes, and connections.
 */
export function duplicateMapRecord(mapId) {
  const maps = loadMaps();
  const source = maps.find((m) => m.id === mapId);
  if (!source) return { ok: false, maps };

  const idMap = new Map();
  const clonedNodes = (source.nodes || []).map((node) => {
    const nextId = createId('node');
    idMap.set(node.id, nextId);
    return { ...node, id: nextId };
  });

  const clonedConnections = (source.connections || [])
    .filter((conn) => idMap.has(conn.source) && idMap.has(conn.target))
    .map((conn) => ({
      ...conn,
      id: createId('edge'),
      source: idMap.get(conn.source),
      target: idMap.get(conn.target),
    }));

  const duplicated = createMapRecord({
    title: `${source.title} (Copy)`,
    description: source.description,
    nodes: clonedNodes,
    connections: clonedConnections,
    viewport: source.viewport ? { ...source.viewport } : { x: 0, y: 0, zoom: 1 },
  });

  const nextMaps = [duplicated, ...maps];
  const result = saveMaps(nextMaps);
  return { ...result, maps: loadMaps(), duplicated };
}

/**
 * Exports a single mind map to a downloadable JSON file.
 */
export function exportMapAsJson(map) {
  const payload = {
    app: 'Mind Mapping Studio',
    version: 1,
    exportedAt: new Date().toISOString(),
    map: {
      title: map.title,
      description: map.description || '',
      nodes: map.nodes || [],
      connections: map.connections || [],
      viewport: map.viewport || { x: 0, y: 0, zoom: 1 },
    },
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = (map.title || 'mind-map')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  anchor.href = url;
  anchor.download = `${safeName || 'mind-map'}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Parses and validates an imported JSON mind map file, assigning fresh IDs.
 */
export function parseImportedMapJson(rawText) {
  const parsed = JSON.parse(rawText);
  const candidate = parsed?.map && typeof parsed.map === 'object' ? parsed.map : parsed;

  if (!candidate || !Array.isArray(candidate.nodes) || !Array.isArray(candidate.connections)) {
    throw new Error('Invalid mind map file: missing nodes or connections array.');
  }

  const idMap = new Map();
  const normalizedNodes = candidate.nodes.map((node, index) => {
    const oldId = String(node.id || `legacy_${index}`);
    const newId = createId('node');
    idMap.set(oldId, newId);
    return {
      id: newId,
      text: typeof node.text === 'string' ? node.text : 'Node',
      notes: typeof node.notes === 'string' ? node.notes : '',
      x: Number.isFinite(Number(node.x)) ? Number(node.x) : 120 + index * 40,
      y: Number.isFinite(Number(node.y)) ? Number(node.y) : 120 + index * 30,
      width: Number.isFinite(Number(node.width)) ? Number(node.width) : 184,
      height: Number.isFinite(Number(node.height)) ? Number(node.height) : 64,
      color: typeof node.color === 'string' ? node.color : 'slate',
      shape: typeof node.shape === 'string' ? node.shape : 'rounded',
    };
  });

  const normalizedConnections = candidate.connections
    .filter((conn) => idMap.has(String(conn.source)) && idMap.has(String(conn.target)))
    .map((conn) => ({
      id: createId('edge'),
      source: idMap.get(String(conn.source)),
      target: idMap.get(String(conn.target)),
      directed: conn.directed !== false,
      style: typeof conn.style === 'string' ? conn.style : 'curved',
      label: typeof conn.label === 'string' ? conn.label : '',
    }));

  return createMapRecord({
    title: typeof candidate.title === 'string' ? candidate.title : 'Imported Mind Map',
    description: typeof candidate.description === 'string' ? candidate.description : '',
    nodes: normalizedNodes,
    connections: normalizedConnections,
    viewport: candidate.viewport || { x: 0, y: 0, zoom: 1 },
  });
}

/**
 * Theme preference persistence.
 */
export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
}
