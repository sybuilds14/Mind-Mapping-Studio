import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FileText, Link2 } from 'lucide-react';
import { getColorConfig } from '../../utils/colors.js';

export default function MindNode({
  node,
  isSelected,
  isConnectSource,
  isSearchMatch,
  connectMode,
  isEditing,
  onStartEdit,
  onCommitEdit,
  onCancelEdit,
  onPointerDownNode,
  onResizeStart,
  onQuickConnect,
  onMeasure,
}) {
  const nodeRef = useRef(null);
  const textareaRef = useRef(null);
  const [draftText, setDraftText] = useState(node.text);

  useEffect(() => {
    setDraftText(node.text);
  }, [node.text, isEditing]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  // Report live dimensions whenever node size or text changes so SVG anchors align precisely
  useLayoutEffect(() => {
    const el = nodeRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const report = () => {
      const rect = el.getBoundingClientRect();
      // Only measure unscaled offsetWidth/offsetHeight so zoom never skews stored size
      onMeasure(node.id, {
        width: el.offsetWidth || Math.round(rect.width),
        height: el.offsetHeight || Math.round(rect.height),
      });
    };

    report();
    const observer = new ResizeObserver(report);
    observer.observe(el);
    return () => observer.disconnect();
  }, [node.id, node.text, node.width, node.height, node.shape, onMeasure]);

  const colorCfg = getColorConfig(node.color);
  const shape = node.shape || 'rounded';

  const shapeClass =
    shape === 'pill'
      ? 'rounded-full px-6 py-3'
      : shape === 'rectangle'
        ? 'rounded-sm px-4 py-3'
        : shape === 'diamond'
          ? 'px-8 py-5'
          : 'rounded-xl px-4 py-3';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onCommitEdit(node.id, draftText);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraftText(node.text);
      onCancelEdit();
    }
  };

  return (
    <div
      ref={nodeRef}
      data-node-id={node.id}
      style={{
        transform: `translate(${node.x}px, ${node.y}px)`,
        width: `${node.width || 184}px`,
        minHeight: `${node.height || 64}px`,
        touchAction: 'none',
      }}
      onPointerDown={(e) => {
        if (isEditing) {
          e.stopPropagation();
          return;
        }
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.stopPropagation();
        onPointerDownNode(node.id, e);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (!connectMode) {
          onStartEdit(node.id);
        }
      }}
      className={`group absolute left-0 top-0 flex select-none items-center justify-center transition-shadow duration-150 ${
        connectMode ? 'cursor-crosshair' : isEditing ? 'cursor-text' : 'cursor-grab active:cursor-grabbing'
      } ${shapeClass} ${
        shape === 'diamond'
          ? 'border-0 bg-transparent shadow-none'
          : `border shadow-xs ${colorCfg.cardClass}`
      } ${
        isSelected && shape !== 'diamond'
          ? `ring-3 ${colorCfg.ringClass} border-indigo-600 dark:border-indigo-400`
          : ''
      } ${
        isConnectSource
          ? 'ring-3 ring-indigo-500 border-indigo-600 dark:border-indigo-400'
          : ''
      } ${
        isSearchMatch
          ? 'ring-3 ring-amber-400 dark:ring-amber-500'
          : ''
      }`}
    >
      {/* Diamond SVG backing so multi-line text stays horizontal and readable */}
      {shape === 'diamond' && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <polygon
            points="50,1 99,50 50,99 1,50"
            fill={colorCfg.accentHex}
            fillOpacity="0.14"
            stroke={isSelected || isConnectSource ? '#4f46e5' : colorCfg.accentHex}
            strokeWidth={isSelected || isConnectSource ? '3' : '2'}
          />
        </svg>
      )}

      {/* Node Content */}
      <div className="relative z-10 w-full text-center">
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={draftText}
            rows={Math.max(1, Math.min(6, draftText.split('\n').length))}
            onChange={(e) => setDraftText(e.target.value)}
            onBlur={() => onCommitEdit(node.id, draftText)}
            onKeyDown={handleKeyDown}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Edit node text"
            className="w-full resize-none rounded bg-white/80 px-1.5 py-0.5 text-center text-sm font-medium leading-snug text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-950/80 dark:text-slate-100"
          />
        ) : (
          <p className="break-words whitespace-pre-wrap text-sm font-medium leading-snug">
            {node.text || 'Untitled'}
          </p>
        )}

        {node.notes && !isEditing && (
          <div
            title="This node contains notes"
            className="mt-1 inline-flex items-center gap-1 text-[11px] opacity-65"
          >
            <FileText className="h-3 w-3" />
            <span>Note</span>
          </div>
        )}
      </div>

      {/* Quick-connect trigger when selected */}
      {isSelected && !connectMode && !isEditing && (
        <button
          type="button"
          title="Connect to another node"
          aria-label="Connect from this node"
          onPointerDown={(e) => {
            e.stopPropagation();
            onQuickConnect(node.id);
          }}
          className="absolute -right-3 top-1/2 z-20 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-indigo-200 bg-white text-indigo-600 shadow-sm transition-transform hover:scale-110 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-400"
        >
          <Link2 className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Resize handle on bottom-right when selected (enlarged touch area) */}
      {isSelected && !connectMode && !isEditing && (
        <div
          role="separator"
          aria-label="Resize node"
          title="Drag to resize node"
          onPointerDown={(e) => {
            e.stopPropagation();
            onResizeStart(node.id, e);
          }}
          className="absolute -bottom-3 -right-3 z-20 flex h-7 w-7 cursor-nwse-resize items-center justify-center"
        >
          <span className="h-3.5 w-3.5 rounded-sm border border-indigo-600 bg-white shadow-xs dark:border-indigo-400 dark:bg-slate-900" />
        </div>
      )}
    </div>
  );
}
