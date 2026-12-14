import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Link2, Plus, X } from 'lucide-react';
import { createId } from '../../utils/id.js';
import { exportMapAsJson } from '../../utils/storage.js';
import { getNodeRect } from '../../utils/geometry.js';
import EditorToolbar from './EditorToolbar.jsx';
import MindNode from './MindNode.jsx';
import NodeInspector from './NodeInspector.jsx';
import SvgConnections from './SvgConnections.jsx';

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;

function cloneSnapshot(nodes, connections) {
  return {
    nodes: nodes.map((n) => ({ ...n })),
    connections: connections.map((c) => ({ ...c })),
  };
}

export default function CanvasEditor({
  map,
  theme,
  onToggleTheme,
  onSaveMap,
  onBack,
  onNotify,
}) {
  const [title, setTitle] = useState(map.title);
  const [nodes, setNodes] = useState(map.nodes || []);
  const [connections, setConnections] = useState(map.connections || []);
  const [viewport, setViewport] = useState(map.viewport || { x: 0, y: 0, zoom: 1 });

  const [selectedNodeIds, setSelectedNodeIds] = useState([]);
  const [selectedConnectionId, setSelectedConnectionId] = useState(null);
  const [editingNodeId, setEditingNodeId] = useState(null);

  const [connectMode, setConnectMode] = useState(false);
  const [connectSourceId, setConnectSourceId] = useState(null);
  const [quickConnectAutoExit, setQuickConnectAutoExit] = useState(false);
  const [pointerCanvasPos, setPointerCanvasPos] = useState(null);

  const [showGrid, setShowGrid] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [nodeSizes, setNodeSizes] = useState({});

  const canvasRef = useRef(null);
  const nodesRef = useRef(nodes);
  const connectionsRef = useRef(connections);
  const viewportRef = useRef(viewport);
  const titleRef = useRef(title);
  const pastRef = useRef(past);
  const futureRef = useRef(future);
  const isDirtyRef = useRef(false);
  const interactionRef = useRef(null);
  const textHistoryBaselineRef = useRef(null);

  // Synchronous state + ref updaters so rapid save/back/drag actions never read stale refs
  const updateNodes = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(nodesRef.current) : updater;
    nodesRef.current = next;
    setNodes(next);
  }, []);

  const updateConnections = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(connectionsRef.current) : updater;
    connectionsRef.current = next;
    setConnections(next);
  }, []);

  const updateViewport = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(viewportRef.current) : updater;
    viewportRef.current = next;
    setViewport(next);
  }, []);

  const updateTitle = useCallback((nextTitle) => {
    titleRef.current = nextTitle;
    setTitle(nextTitle);
  }, []);

  const updatePast = useCallback((nextPast) => {
    pastRef.current = nextPast;
    setPast(nextPast);
  }, []);

  const updateFuture = useCallback((nextFuture) => {
    futureRef.current = nextFuture;
    setFuture(nextFuture);
  }, []);

  // Reset editor state cleanly when opening a different map
  useEffect(() => {
    updateTitle(map.title);
    updateNodes(map.nodes || []);
    updateConnections(map.connections || []);
    updateViewport(map.viewport || { x: 0, y: 0, zoom: 1 });
    setSelectedNodeIds([]);
    setSelectedConnectionId(null);
    setEditingNodeId(null);
    setConnectMode(false);
    setConnectSourceId(null);
    setQuickConnectAutoExit(false);
    updatePast([]);
    updateFuture([]);
    setHasUnsavedChanges(false);
    isDirtyRef.current = false;
    textHistoryBaselineRef.current = null;
  }, [map.id, updateTitle, updateNodes, updateConnections, updateViewport, updatePast, updateFuture]);

  // Fit template or existing map to screen cleanly
  const handleFitView = useCallback(() => {
    const container = canvasRef.current;
    const currentNodes = nodesRef.current;
    if (!container || currentNodes.length === 0) {
      updateViewport({ x: 0, y: 0, zoom: 1 });
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    currentNodes.forEach((n) => {
      const r = getNodeRect(n, nodeSizes[n.id]);
      if (r.x < minX) minX = r.x;
      if (r.y < minY) minY = r.y;
      if (r.x + r.width > maxX) maxX = r.x + r.width;
      if (r.y + r.height > maxY) maxY = r.y + r.height;
    });

    const rect = container.getBoundingClientRect();
    const contentW = Math.max(100, maxX - minX);
    const contentH = Math.max(100, maxY - minY);
    const padding = rect.width < 640 ? 36 : 80;
    const scaleX = (rect.width - padding * 2) / contentW;
    const scaleY = (rect.height - padding * 2) / contentH;
    const maxAutoZoom = currentNodes.length === 1 ? 1 : 1.15;
    const nextZoom = Math.min(maxAutoZoom, Math.max(MIN_ZOOM, Math.min(scaleX, scaleY)));

    const centerX = minX + contentW / 2;
    const centerY = minY + contentH / 2;

    updateViewport({
      x: Math.round(rect.width / 2 - centerX * nextZoom),
      y: Math.round(rect.height / 2 - centerY * nextZoom),
      zoom: Number(nextZoom.toFixed(2)),
    });
  }, [nodeSizes, updateViewport]);

  // Center newly created maps or templates on initial mount if viewport is at default origin
  useEffect(() => {
    if (
      (map.nodes?.length || 0) > 0 &&
      (!map.viewport || (map.viewport.x === 0 && map.viewport.y === 0 && map.viewport.zoom === 1))
    ) {
      const timer = window.setTimeout(() => {
        handleFitView();
      }, 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [map.id]);

  // Auto-save changes to Local Storage with debounce
  const markDirty = useCallback(() => {
    isDirtyRef.current = true;
    setHasUnsavedChanges(true);
  }, []);

  const persistCurrentMap = useCallback(
    (showFeedback = false) => {
      const updatedMap = {
        ...map,
        title: titleRef.current.trim() || map.title,
        nodes: nodesRef.current,
        connections: connectionsRef.current,
        viewport: viewportRef.current,
      };
      const ok = onSaveMap(updatedMap, { silent: !showFeedback });
      if (ok) {
        isDirtyRef.current = false;
        setHasUnsavedChanges(false);
        if (showFeedback) {
          onNotify('Mind map saved to Local Storage.', 'success');
        }
      }
    },
    [map, onSaveMap, onNotify]
  );

  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;
    const timer = window.setTimeout(() => {
      persistCurrentMap(false);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [nodes, connections, title, viewport, hasUnsavedChanges, persistCurrentMap]);

  // Flush pending changes if the browser tab is closed or refreshed
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (isDirtyRef.current) {
        persistCurrentMap(false);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [persistCurrentMap]);

  // StrictMode-safe history management (no side effects inside React state updaters)
  const pushHistory = useCallback(
    (prevNodes, prevConnections) => {
      const snap = cloneSnapshot(prevNodes, prevConnections);
      updatePast([...pastRef.current.slice(-49), snap]);
      updateFuture([]);
    },
    [updatePast, updateFuture]
  );

  const handleUndo = useCallback(() => {
    const currentPast = pastRef.current;
    if (currentPast.length === 0) return;

    const previousState = currentPast[currentPast.length - 1];
    const currentSnap = cloneSnapshot(nodesRef.current, connectionsRef.current);

    updatePast(currentPast.slice(0, -1));
    updateFuture([currentSnap, ...futureRef.current.slice(0, 49)]);
    updateNodes(previousState.nodes);
    updateConnections(previousState.connections);
    setSelectedNodeIds([]);
    setSelectedConnectionId(null);
    setEditingNodeId(null);
    markDirty();
  }, [markDirty, updatePast, updateFuture, updateNodes, updateConnections]);

  const handleRedo = useCallback(() => {
    const currentFuture = futureRef.current;
    if (currentFuture.length === 0) return;

    const nextState = currentFuture[0];
    const currentSnap = cloneSnapshot(nodesRef.current, connectionsRef.current);

    updateFuture(currentFuture.slice(1));
    updatePast([...pastRef.current.slice(-49), currentSnap]);
    updateNodes(nextState.nodes);
    updateConnections(nextState.connections);
    setSelectedNodeIds([]);
    setSelectedConnectionId(null);
    setEditingNodeId(null);
    markDirty();
  }, [markDirty, updatePast, updateFuture, updateNodes, updateConnections]);

  // Convert screen pointer coordinates into canvas world coordinates
  const screenToCanvas = useCallback((clientX, clientY) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const vp = viewportRef.current;
    return {
      x: (clientX - rect.left - vp.x) / vp.zoom,
      y: (clientY - rect.top - vp.y) / vp.zoom,
    };
  }, []);

  const handleMeasureNode = useCallback((nodeId, size) => {
    setNodeSizes((prev) => {
      const existing = prev[nodeId];
      if (existing && existing.width === size.width && existing.height === size.height) {
        return prev;
      }
      return { ...prev, [nodeId]: size };
    });
  }, []);

  // Node CRUD actions
  const handleAddNodeAt = useCallback(
    (canvasPoint) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      const vp = viewportRef.current;
      let spawnX;
      let spawnY;

      if (canvasPoint) {
        spawnX = canvasPoint.x;
        spawnY = canvasPoint.y;
      } else {
        spawnX = ((rect?.width || 800) / 2 - vp.x) / vp.zoom - 92;
        spawnY = ((rect?.height || 500) / 2 - vp.y) / vp.zoom - 32;
        // Nudge until spot does not directly overlap an existing node
        let attempts = 0;
        while (
          attempts < 10 &&
          nodesRef.current.some(
            (n) => Math.abs(n.x - spawnX) < 150 && Math.abs(n.y - spawnY) < 60
          )
        ) {
          spawnY += 84;
          if (attempts % 3 === 2) {
            spawnX += 48;
            spawnY -= 168;
          }
          attempts += 1;
        }
      }

      const newNode = {
        id: createId('node'),
        text: 'New Idea',
        notes: '',
        x: Math.round(spawnX),
        y: Math.round(spawnY),
        width: 184,
        height: 64,
        color: 'slate',
        shape: 'rounded',
      };

      pushHistory(nodesRef.current, connectionsRef.current);
      updateNodes((prev) => [...prev, newNode]);
      setSelectedNodeIds([newNode.id]);
      setSelectedConnectionId(null);
      setEditingNodeId(newNode.id);
      markDirty();
    },
    [pushHistory, markDirty, updateNodes]
  );

  const handleAddChildNode = useCallback(
    (parentNode) => {
      const parentRect = getNodeRect(parentNode, nodeSizes[parentNode.id]);
      const siblingCount = connectionsRef.current.filter((c) => c.source === parentNode.id).length;
      const newNode = {
        id: createId('node'),
        text: 'Sub-topic',
        notes: '',
        x: Math.round(parentRect.x + parentRect.width + 90),
        y: Math.round(parentRect.y + siblingCount * 88 - 20),
        width: 184,
        height: 62,
        color: parentNode.color || 'slate',
        shape: 'rounded',
      };
      const newEdge = {
        id: createId('edge'),
        source: parentNode.id,
        target: newNode.id,
        directed: true,
        style: 'curved',
        label: '',
      };

      pushHistory(nodesRef.current, connectionsRef.current);
      updateNodes((prev) => [...prev, newNode]);
      updateConnections((prev) => [...prev, newEdge]);
      setSelectedNodeIds([newNode.id]);
      setSelectedConnectionId(null);
      setEditingNodeId(newNode.id);
      markDirty();
    },
    [nodeSizes, pushHistory, markDirty, updateNodes, updateConnections]
  );

  const handleDuplicateNode = useCallback(
    (node) => {
      const copy = {
        ...node,
        id: createId('node'),
        x: node.x + 36,
        y: node.y + 36,
      };
      pushHistory(nodesRef.current, connectionsRef.current);
      updateNodes((prev) => [...prev, copy]);
      setSelectedNodeIds([copy.id]);
      setSelectedConnectionId(null);
      markDirty();
    },
    [pushHistory, markDirty, updateNodes]
  );

  const handleDeleteSelectedNodes = useCallback(() => {
    if (selectedNodeIds.length === 0) return;
    const toRemove = new Set(selectedNodeIds);
    pushHistory(nodesRef.current, connectionsRef.current);
    updateNodes((prev) => prev.filter((n) => !toRemove.has(n.id)));
    updateConnections((prev) =>
      prev.filter((c) => !toRemove.has(c.source) && !toRemove.has(c.target))
    );
    setSelectedNodeIds([]);
    setEditingNodeId(null);
    markDirty();
  }, [selectedNodeIds, pushHistory, markDirty, updateNodes, updateConnections]);

  const handleUpdateNode = useCallback(
    (nodeId, patch, recordHistoryImmediately = false) => {
      if (recordHistoryImmediately) {
        pushHistory(nodesRef.current, connectionsRef.current);
        textHistoryBaselineRef.current = null;
      } else if (!textHistoryBaselineRef.current) {
        textHistoryBaselineRef.current = cloneSnapshot(
          nodesRef.current,
          connectionsRef.current
        );
      }

      const targetIds = nodeId ? new Set([nodeId]) : new Set(selectedNodeIds);
      updateNodes((prev) =>
        prev.map((n) => (targetIds.has(n.id) ? { ...n, ...patch } : n))
      );
      markDirty();
    },
    [selectedNodeIds, pushHistory, markDirty, updateNodes]
  );

  const handleCommitInspectorHistory = useCallback(() => {
    if (textHistoryBaselineRef.current) {
      const base = textHistoryBaselineRef.current;
      pushHistory(base.nodes, base.connections);
      textHistoryBaselineRef.current = null;
    }
  }, [pushHistory]);

  const handleCommitInlineEdit = useCallback(
    (nodeId, newText) => {
      const trimmed = newText.trim();
      const targetNode = nodesRef.current.find((n) => n.id === nodeId);
      setEditingNodeId(null);
      if (!targetNode) return;

      const finalText = trimmed || 'Untitled';
      if (finalText !== targetNode.text) {
        pushHistory(nodesRef.current, connectionsRef.current);
        updateNodes((prev) =>
          prev.map((n) => (n.id === nodeId ? { ...n, text: finalText } : n))
        );
        markDirty();
      }
    },
    [pushHistory, markDirty, updateNodes]
  );

  // Connection CRUD
  const handleCreateConnection = useCallback(
    (sourceId, targetId) => {
      if (sourceId === targetId) {
        onNotify('Cannot connect a node to itself.', 'info');
        return false;
      }
      const duplicate = connectionsRef.current.some(
        (c) => c.source === sourceId && c.target === targetId
      );
      if (duplicate) {
        onNotify('A connection between these nodes already exists.', 'info');
        return false;
      }

      pushHistory(nodesRef.current, connectionsRef.current);
      const newConn = {
        id: createId('edge'),
        source: sourceId,
        target: targetId,
        directed: true,
        style: 'curved',
        label: '',
      };
      updateConnections((prev) => [...prev, newConn]);
      setSelectedConnectionId(newConn.id);
      setSelectedNodeIds([]);
      markDirty();
      return true;
    },
    [pushHistory, markDirty, onNotify, updateConnections]
  );

  const handleUpdateConnection = useCallback(
    (connId, patch, recordHistoryImmediately = true) => {
      if (recordHistoryImmediately) {
        pushHistory(nodesRef.current, connectionsRef.current);
        textHistoryBaselineRef.current = null;
      } else if (!textHistoryBaselineRef.current) {
        textHistoryBaselineRef.current = cloneSnapshot(
          nodesRef.current,
          connectionsRef.current
        );
      }

      updateConnections((prev) =>
        prev.map((c) => (c.id === connId ? { ...c, ...patch } : c))
      );
      markDirty();
    },
    [pushHistory, markDirty, updateConnections]
  );

  const handleDeleteConnection = useCallback(
    (connId) => {
      pushHistory(nodesRef.current, connectionsRef.current);
      updateConnections((prev) => prev.filter((c) => c.id !== connId));
      setSelectedConnectionId(null);
      markDirty();
    },
    [pushHistory, markDirty, updateConnections]
  );

  // Unified node pointerdown: handles Connect Mode, Shift+Click multi-select, and drag start atomically
  const handleNodePointerDown = useCallback(
    (nodeId, event) => {
      if (connectMode) {
        if (!connectSourceId) {
          setConnectSourceId(nodeId);
          setSelectedNodeIds([nodeId]);
          setSelectedConnectionId(null);
        } else {
          const created = handleCreateConnection(connectSourceId, nodeId);
          if (created) {
            setConnectSourceId(null);
            setPointerCanvasPos(null);
            if (quickConnectAutoExit) {
              setConnectMode(false);
              setQuickConnectAutoExit(false);
            }
          }
        }
        return;
      }

      setSelectedConnectionId(null);

      let nextSelected;
      if (event?.shiftKey) {
        nextSelected = selectedNodeIds.includes(nodeId)
          ? selectedNodeIds.filter((id) => id !== nodeId)
          : [...selectedNodeIds, nodeId];
      } else {
        nextSelected = selectedNodeIds.includes(nodeId) ? selectedNodeIds : [nodeId];
      }

      setSelectedNodeIds(nextSelected);

      if (!nextSelected.includes(nodeId)) {
        return;
      }

      const initialPositions = new Map();
      nodesRef.current.forEach((n) => {
        if (nextSelected.includes(n.id)) {
          initialPositions.set(n.id, { x: n.x, y: n.y });
        }
      });

      interactionRef.current = {
        type: 'drag-nodes',
        clickedNodeId: nodeId,
        shiftKey: Boolean(event?.shiftKey),
        hadMultipleSelected: nextSelected.length > 1,
        startX: event.clientX,
        startY: event.clientY,
        initialPositions,
        snapshot: cloneSnapshot(nodesRef.current, connectionsRef.current),
        moved: false,
      };
    },
    [connectMode, connectSourceId, quickConnectAutoExit, selectedNodeIds, handleCreateConnection]
  );

  const handleStartQuickConnect = useCallback((sourceId) => {
    setConnectMode(true);
    setConnectSourceId(sourceId);
    setQuickConnectAutoExit(true);
    setSelectedNodeIds([sourceId]);
    setSelectedConnectionId(null);
  }, []);

  const cancelConnectMode = useCallback(() => {
    setConnectMode(false);
    setConnectSourceId(null);
    setQuickConnectAutoExit(false);
    setPointerCanvasPos(null);
  }, []);

  const handleNodeResizeStart = useCallback((nodeId, e) => {
    const target = nodesRef.current.find((n) => n.id === nodeId);
    if (!target) return;

    interactionRef.current = {
      type: 'resize-node',
      nodeId,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: target.width || 184,
      startHeight: target.height || 64,
      snapshot: cloneSnapshot(nodesRef.current, connectionsRef.current),
      resized: false,
    };
  }, []);

  const handleCanvasPointerDown = (e) => {
    if (e.button !== 0 && e.button !== 1 && e.pointerType === 'mouse') return;

    if (connectMode) {
      if (connectSourceId) {
        setConnectSourceId(null);
        setPointerCanvasPos(null);
      } else {
        cancelConnectMode();
      }
      return;
    }

    setSelectedNodeIds([]);
    setSelectedConnectionId(null);
    setEditingNodeId(null);

    interactionRef.current = {
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      originX: viewportRef.current.x,
      originY: viewportRef.current.y,
      panned: false,
    };
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (connectMode && connectSourceId) {
        setPointerCanvasPos(screenToCanvas(e.clientX, e.clientY));
      }

      const active = interactionRef.current;
      if (!active) return;

      const dx = e.clientX - active.startX;
      const dy = e.clientY - active.startY;
      const zoom = viewportRef.current.zoom;

      if (active.type === 'pan') {
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          active.panned = true;
        }
        updateViewport((prev) => ({
          ...prev,
          x: active.originX + dx,
          y: active.originY + dy,
        }));
      } else if (active.type === 'drag-nodes') {
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          active.moved = true;
        }
        const deltaX = dx / zoom;
        const deltaY = dy / zoom;
        updateNodes((prev) =>
          prev.map((n) => {
            const init = active.initialPositions.get(n.id);
            if (!init) return n;
            return {
              ...n,
              x: Math.round(init.x + deltaX),
              y: Math.round(init.y + deltaY),
            };
          })
        );
      } else if (active.type === 'resize-node') {
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          active.resized = true;
        }
        const nextWidth = Math.max(120, Math.min(460, Math.round(active.startWidth + dx / zoom)));
        const nextHeight = Math.max(48, Math.min(320, Math.round(active.startHeight + dy / zoom)));
        updateNodes((prev) =>
          prev.map((n) =>
            n.id === active.nodeId
              ? { ...n, width: nextWidth, height: nextHeight }
              : n
          )
        );
      }
    };

    const handlePointerUp = () => {
      const active = interactionRef.current;
      if (!active) return;
      interactionRef.current = null;

      if (active.type === 'drag-nodes') {
        if (active.moved) {
          pushHistory(active.snapshot.nodes, active.snapshot.connections);
          markDirty();
        } else if (active.hadMultipleSelected && !active.shiftKey && active.clickedNodeId) {
          setSelectedNodeIds([active.clickedNodeId]);
        }
      } else if (active.type === 'resize-node' && active.resized) {
        pushHistory(active.snapshot.nodes, active.snapshot.connections);
        markDirty();
      } else if (active.type === 'pan' && active.panned) {
        markDirty();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [
    connectMode,
    connectSourceId,
    screenToCanvas,
    pushHistory,
    markDirty,
    updateNodes,
    updateViewport,
  ]);

  // Zoom around canvas center or pointer
  const applyZoomAtPoint = useCallback(
    (nextZoomRaw, clientX, clientY) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextZoomRaw.toFixed(2))));

      const pivotX = clientX !== undefined ? clientX - rect.left : rect.width / 2;
      const pivotY = clientY !== undefined ? clientY - rect.top : rect.height / 2;

      updateViewport((prev) => {
        const worldX = (pivotX - prev.x) / prev.zoom;
        const worldY = (pivotY - prev.y) / prev.zoom;
        return {
          x: Math.round(pivotX - worldX * clampedZoom),
          y: Math.round(pivotY - worldY * clampedZoom),
          zoom: clampedZoom,
        };
      });
      markDirty();
    },
    [markDirty, updateViewport]
  );

  // Non-passive wheel listener so preventDefault works cleanly without console warnings
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;

    const handleWheel = (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      applyZoomAtPoint(viewportRef.current.zoom * factor, e.clientX, e.clientY);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [applyZoomAtPoint]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        persistCurrentMap(true);
        return;
      }

      if (isTyping) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'Escape') {
        if (connectMode) {
          cancelConnectMode();
        } else {
          setSelectedNodeIds([]);
          setSelectedConnectionId(null);
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedConnectionId) {
          e.preventDefault();
          handleDeleteConnection(selectedConnectionId);
        } else if (selectedNodeIds.length > 0) {
          e.preventDefault();
          handleDeleteSelectedNodes();
        }
        return;
      }

      if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        handleAddNodeAt();
      } else if (e.key.toLowerCase() === 'c' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (connectMode) {
          cancelConnectMode();
        } else {
          setConnectMode(true);
          setQuickConnectAutoExit(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    connectMode,
    selectedConnectionId,
    selectedNodeIds,
    cancelConnectMode,
    handleAddNodeAt,
    handleDeleteConnection,
    handleDeleteSelectedNodes,
    handleRedo,
    handleUndo,
    persistCurrentMap,
  ]);

  // Search matching
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !searchOpen) return new Set();
    return new Set(
      nodes
        .filter(
          (n) =>
            (n.text && n.text.toLowerCase().includes(q)) ||
            (n.notes && n.notes.toLowerCase().includes(q))
        )
        .map((n) => n.id)
    );
  }, [nodes, searchQuery, searchOpen]);

  // Exports
  const handleExportPng = async () => {
    if (!canvasRef.current) return;
    try {
      const dataUrl = await toPng(canvasRef.current, {
        pixelRatio: 2,
        skipFonts: true,
        backgroundColor: theme === 'dark' ? '#020617' : '#f8fafc',
        filter: (node) => !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
      });
      const link = document.createElement('a');
      const safeName = (title || 'mind-map')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      link.download = `${safeName || 'mind-map'}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onNotify('PNG image downloaded.', 'success');
    } catch (error) {
      console.error('PNG export failed:', error);
      onNotify('Could not export PNG image. Try exporting as JSON.', 'error');
    }
  };

  const handleExportJson = () => {
    exportMapAsJson({
      ...map,
      title,
      nodes,
      connections,
      viewport,
    });
    onNotify('Mind map exported as JSON.', 'success');
  };

  const handleBackClick = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    handleCommitInspectorHistory();
    persistCurrentMap(false);
    onBack();
  };

  const selectedNode =
    selectedNodeIds.length === 1
      ? nodes.find((n) => n.id === selectedNodeIds[0]) || null
      : null;

  const selectedConnection = selectedConnectionId
    ? connections.find((c) => c.id === selectedConnectionId) || null
    : null;

  const gridSize = 24 * viewport.zoom;
  const gridDotColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.16)' : 'rgba(100, 116, 139, 0.18)';

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      <EditorToolbar
        mapTitle={title}
        onRenameTitle={(nextTitle) => {
          updateTitle(nextTitle);
          markDirty();
        }}
        hasUnsavedChanges={hasUnsavedChanges}
        connectMode={connectMode}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        zoom={viewport.zoom}
        showGrid={showGrid}
        searchOpen={searchOpen}
        searchQuery={searchQuery}
        matchCount={searchMatches.size}
        theme={theme}
        onAddNode={() => handleAddNodeAt()}
        onToggleConnectMode={() => {
          if (connectMode) {
            cancelConnectMode();
          } else {
            setConnectMode(true);
            setQuickConnectAutoExit(false);
          }
        }}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onZoomIn={() => applyZoomAtPoint(viewport.zoom + 0.15)}
        onZoomOut={() => applyZoomAtPoint(viewport.zoom - 0.15)}
        onResetZoom={() => applyZoomAtPoint(1)}
        onFitView={() => {
          handleFitView();
          markDirty();
        }}
        onToggleGrid={() => setShowGrid((prev) => !prev)}
        onToggleSearch={() => {
          setSearchOpen((prev) => !prev);
          if (searchOpen) setSearchQuery('');
        }}
        onSearchChange={setSearchQuery}
        onToggleTheme={onToggleTheme}
        onExportPng={handleExportPng}
        onExportJson={handleExportJson}
        onSave={() => {
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          handleCommitInspectorHistory();
          persistCurrentMap(true);
        }}
        onBackToDashboard={handleBackClick}
      />

      {/* Interactive Workspace Canvas */}
      <div
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onDoubleClick={(e) => {
          if (e.target === canvasRef.current && !connectMode) {
            const pt = screenToCanvas(e.clientX, e.clientY);
            handleAddNodeAt({ x: pt.x - 92, y: pt.y - 32 });
          }
        }}
        style={{
          touchAction: 'none',
          backgroundImage: showGrid
            ? `radial-gradient(${gridDotColor} 1.25px, transparent 1.25px)`
            : 'none',
          backgroundSize: showGrid ? `${gridSize}px ${gridSize}px` : undefined,
          backgroundPosition: showGrid ? `${viewport.x}px ${viewport.y}px` : undefined,
        }}
        className={`relative flex-1 overflow-hidden select-none ${
          connectMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        {/* Connect Mode Guidance Banner */}
        {connectMode && (
          <div
            data-export-ignore="true"
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-1/2 top-4 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 shadow-lg dark:border-indigo-800 dark:bg-slate-900 dark:text-slate-100"
          >
            <Link2 className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span className="whitespace-nowrap">
              {connectSourceId
                ? 'Click a target node to draw an arrow'
                : 'Click a source node to start connecting'}
            </span>
            <button
              type="button"
              onClick={cancelConnectMode}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-3 w-3" />
              <span>Cancel</span>
            </button>
          </div>
        )}

        {/* Empty Canvas Prompt */}
        {nodes.length === 0 && (
          <div
            data-export-ignore="true"
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-none absolute inset-0 flex items-center justify-center p-6"
          >
            <div className="pointer-events-auto max-w-sm rounded-2xl border border-dashed border-slate-300 bg-white/90 p-6 text-center backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/90">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Your canvas is ready
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Double-click anywhere on the workspace or add your first central idea node.
              </p>
              <button
                type="button"
                onClick={() => handleAddNodeAt()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                <Plus className="h-4 w-4" />
                <span>Add First Node</span>
              </button>
            </div>
          </div>
        )}

        {/* Synchronized Transform Stage for SVG Edges & HTML Nodes */}
        <div
          style={{
            transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
            transformOrigin: '0 0',
          }}
          className="pointer-events-none absolute left-0 top-0"
        >
          <SvgConnections
            nodes={nodes}
            connections={connections}
            nodeSizes={nodeSizes}
            selectedConnectionId={selectedConnectionId}
            connectSourceId={connectSourceId}
            pointerCanvasPos={pointerCanvasPos}
            onSelectConnection={(connId) => {
              setSelectedConnectionId(connId);
              setSelectedNodeIds([]);
              setEditingNodeId(null);
            }}
          />

          <div className="pointer-events-auto">
            {nodes.map((node) => (
              <MindNode
                key={node.id}
                node={node}
                isSelected={selectedNodeIds.includes(node.id)}
                isConnectSource={connectSourceId === node.id}
                isSearchMatch={searchMatches.has(node.id)}
                connectMode={connectMode}
                isEditing={editingNodeId === node.id}
                onStartEdit={(id) => {
                  setEditingNodeId(id);
                  setSelectedNodeIds([id]);
                }}
                onCommitEdit={handleCommitInlineEdit}
                onCancelEdit={() => setEditingNodeId(null)}
                onPointerDownNode={handleNodePointerDown}
                onResizeStart={handleNodeResizeStart}
                onQuickConnect={handleStartQuickConnect}
                onMeasure={handleMeasureNode}
              />
            ))}
          </div>
        </div>

        {/* Bottom-left Workspace Shortcut Hint */}
        <div
          data-export-ignore="true"
          className="pointer-events-none absolute bottom-3 left-3 hidden rounded-lg border border-slate-200/80 bg-white/85 px-3 py-1.5 text-[11px] text-slate-500 backdrop-blur-xs lg:block dark:border-slate-800 dark:bg-slate-900/85 dark:text-slate-400"
        >
          Drag background to pan · Scroll to zoom · Double-click node to edit · Shift+Click to
          multi-select
        </div>

        {/* Node / Connection Properties Inspector */}
        <div
          data-export-ignore="true"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <NodeInspector
            selectedNode={selectedNode}
            selectedConnection={selectedConnection}
            nodes={nodes}
            selectedCount={selectedNodeIds.length}
            onUpdateNode={handleUpdateNode}
            onCommitNodeHistory={handleCommitInspectorHistory}
            onDeleteSelectedNodes={handleDeleteSelectedNodes}
            onDuplicateNode={handleDuplicateNode}
            onAddChildNode={handleAddChildNode}
            onQuickConnect={handleStartQuickConnect}
            onUpdateConnection={handleUpdateConnection}
            onDeleteConnection={handleDeleteConnection}
            onClose={() => {
              setSelectedNodeIds([]);
              setSelectedConnectionId(null);
            }}
          />
        </div>
      </div>
    </div>
  );
}
