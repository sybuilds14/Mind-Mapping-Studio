import { Copy, Edit3, ExternalLink, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/geometry.js';
import MiniMapPreview from '../common/MiniMapPreview.jsx';

export default function MapCard({ map, onOpen, onRename, onDuplicate, onDelete }) {
  const nodeCount = map.nodes?.length || 0;
  const edgeCount = map.connections?.length || 0;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div>
        <button
          type="button"
          onClick={() => onOpen(map.id)}
          className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          aria-label={`Open ${map.title}`}
        >
          <MiniMapPreview
            nodes={map.nodes}
            connections={map.connections}
            className="transition-transform duration-200 group-hover:scale-[1.01]"
          />
        </button>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => onOpen(map.id)}
            className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
          >
            <h3 className="font-display truncate text-base font-semibold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
              {map.title}
            </h3>
          </button>

          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {map.description || 'No description added yet.'}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
          <span>
            {nodeCount} {nodeCount === 1 ? 'node' : 'nodes'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {edgeCount} {edgeCount === 1 ? 'link' : 'links'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{formatDate(map.updatedAt)}</span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpen(map.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Map</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onRename(map)}
              title="Rename map"
              aria-label={`Rename ${map.title}`}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(map.id)}
              title="Duplicate map"
              aria-label={`Duplicate ${map.title}`}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(map)}
              title="Delete map"
              aria-label={`Delete ${map.title}`}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
