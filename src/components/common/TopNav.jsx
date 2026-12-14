import { Plus } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default function TopNav({ activeView, onNavigate, onCreateNew }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="rounded-lg py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <BrandMark />
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="flex items-center gap-3 text-xs font-medium sm:gap-6 sm:text-sm" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === 'dashboard'
                ? 'text-slate-950 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Dashboard
            {activeView === 'dashboard' && (
              <span className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-indigo-600 dark:bg-indigo-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('templates')}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === 'templates'
                ? 'text-slate-950 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Templates
            {activeView === 'templates' && (
              <span className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-indigo-600 dark:bg-indigo-400" />
            )}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">New Map</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>
    </header>
  );
}
