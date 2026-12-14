import { Check, Copy, GitBranch, Link2, Plus, Trash2, X } from 'lucide-react';
import { CONNECTION_STYLES, NODE_COLORS, NODE_SHAPES } from '../../utils/colors.js';

export default function NodeInspector({
  selectedNode,
  selectedConnection,
  nodes,
  selectedCount,
  onUpdateNode,
  onCommitNodeHistory,
  onDeleteSelectedNodes,
  onDuplicateNode,
  onAddChildNode,
  onQuickConnect,
  onUpdateConnection,
  onDeleteConnection,
  onClose,
}) {
  if (!selectedNode && !selectedConnection && selectedCount <= 1) {
    return null;
  }

  // Multi-node selection summary
  if (selectedCount > 1 && !selectedConnection) {
    return (
      <aside
        aria-label="Multi-node selection inspector"
        className="fixed inset-x-3 bottom-3 z-30 rounded-xl border border-slate-200 bg-white p-4 shadow-lg md:inset-x-auto md:bottom-auto md:right-4 md:top-20 md:w-72 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {selectedCount} Nodes Selected
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Drag any selected node to move the group together, or apply shared styling.
        </p>

        <div className="mt-4">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Color
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {NODE_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                aria-label={`Set color ${c.label}`}
                onClick={() => onUpdateNode(null, { color: c.id }, true)}
                style={{ backgroundColor: c.swatch }}
                className="h-6 w-6 rounded-full border border-white/60 shadow-xs transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onDeleteSelectedNodes}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete {selectedCount} Nodes</span>
        </button>
      </aside>
    );
  }

  // Connection Inspector
  if (selectedConnection) {
    const sourceNode = nodes.find((n) => n.id === selectedConnection.source);
    const targetNode = nodes.find((n) => n.id === selectedConnection.target);

    return (
      <aside
        aria-label="Connection inspector"
        className="fixed inset-x-3 bottom-3 z-30 rounded-xl border border-slate-200 bg-white p-4 shadow-lg md:inset-x-auto md:bottom-auto md:right-4 md:top-20 md:w-72 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Connection
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-4">
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {sourceNode?.text || 'Source'} → {targetNode?.text || 'Target'}
          </p>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Line Style
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {CONNECTION_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() =>
                    onUpdateConnection(selectedConnection.id, { style: s.id })
                  }
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    (selectedConnection.style || 'curved') === s.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Direction Arrow
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() =>
                  onUpdateConnection(selectedConnection.id, { directed: true })
                }
                className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                  selectedConnection.directed !== false
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Arrow
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateConnection(selectedConnection.id, { directed: false })
                }
                className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                  selectedConnection.directed === false
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Plain Line
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="edge-label-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Label <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="edge-label-input"
              type="text"
              maxLength={32}
              value={selectedConnection.label || ''}
              onChange={(e) =>
                onUpdateConnection(selectedConnection.id, { label: e.target.value }, false)
              }
              onBlur={() => onCommitNodeHistory()}
              placeholder="e.g., leads to, requires"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <button
            type="button"
            onClick={() => onDeleteConnection(selectedConnection.id)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Connection</span>
          </button>
        </div>
      </aside>
    );
  }

  // Single Node Inspector
  return (
    <aside
      aria-label="Node inspector"
      className="fixed inset-x-3 bottom-3 z-30 max-h-[62vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg md:inset-x-auto md:bottom-auto md:right-4 md:top-20 md:max-h-[calc(100vh-6.5rem)] md:w-76 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          Node Properties
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3.5 space-y-4">
        {/* Node Label */}
        <div>
          <label
            htmlFor="inspector-node-text"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Text
          </label>
          <textarea
            id="inspector-node-text"
            rows={2}
            value={selectedNode.text}
            onChange={(e) => onUpdateNode(selectedNode.id, { text: e.target.value }, false)}
            onBlur={() => onCommitNodeHistory()}
            className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        {/* Node Notes */}
        <div>
          <label
            htmlFor="inspector-node-notes"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Notes <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="inspector-node-notes"
            rows={2}
            value={selectedNode.notes || ''}
            onChange={(e) => onUpdateNode(selectedNode.id, { notes: e.target.value }, false)}
            onBlur={() => onCommitNodeHistory()}
            placeholder="Add study notes, links, or details..."
            className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        {/* Node Color */}
        <div>
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Color
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {NODE_COLORS.map((color) => {
              const active = (selectedNode.color || 'slate') === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  title={color.label}
                  aria-label={`Color ${color.label}`}
                  onClick={() => onUpdateNode(selectedNode.id, { color: color.id }, true)}
                  style={{ backgroundColor: color.swatch }}
                  className={`flex h-6 w-6 items-center justify-center rounded-full border border-white/70 text-white shadow-xs transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-white' : ''
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Node Shape */}
        <div>
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Shape
          </span>
          <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {NODE_SHAPES.map((shape) => (
              <button
                key={shape.id}
                type="button"
                onClick={() => onUpdateNode(selectedNode.id, { shape: shape.id }, true)}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                  (selectedNode.shape || 'rounded') === shape.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {shape.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onAddChildNode(selectedNode)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Child</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickConnect(selectedNode.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>Connect</span>
          </button>

          <button
            type="button"
            onClick={() => onDuplicateNode(selectedNode)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Duplicate</span>
          </button>

          <button
            type="button"
            onClick={onDeleteSelectedNodes}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
