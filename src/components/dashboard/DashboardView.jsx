import { useMemo, useRef, useState } from 'react';
import { FolderOpen, LayoutTemplate, Moon, Plus, Search, Sun, Upload } from 'lucide-react';
import MapCard from './MapCard.jsx';

export default function DashboardView({
  maps,
  theme,
  onToggleTheme,
  onCreateNew,
  onOpenMap,
  onRenameMap,
  onDuplicateMap,
  onDeleteMap,
  onImportJson,
  onBrowseTemplates,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const fileInputRef = useRef(null);

  const filteredMaps = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? maps.filter(
          (m) =>
            m.title.toLowerCase().includes(query) ||
            (m.description && m.description.toLowerCase().includes(query))
        )
      : [...maps];

    if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'nodes') {
      list.sort((a, b) => (b.nodes?.length || 0) - (a.nodes?.length || 0));
    } else {
      list.sort(
        (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
      );
    }

    return list;
  }, [maps, searchQuery, sortBy]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Welcome Heading & Action Controls */}
      <div className="flex flex-col gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end md:justify-between dark:border-slate-800">
        <div className="max-w-2xl">
          <h1
            className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50"
            style={{ textWrap: 'balance' }}
          >
            Welcome to your Mind Mapping Studio
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Organize complex concepts, structure study plans, and connect ideas visually. All maps
            save automatically in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-500" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-500" />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-4 w-4" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Map</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      {maps.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved mind maps..."
              aria-label="Search saved mind maps"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus-visible:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {filteredMaps.length} of {maps.length} {maps.length === 1 ? 'map' : 'maps'}
            </span>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
              {[
                { id: 'recent', label: 'Recent' },
                { id: 'title', label: 'A–Z' },
                { id: 'nodes', label: 'Largest' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSortBy(option.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    sortBy === option.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Maps Grid or Empty State */}
      {maps.length === 0 ? (
        <section className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
            <FolderOpen className="h-7 w-7" />
          </div>
          <h2 className="font-display mt-5 text-xl font-semibold text-slate-900 dark:text-slate-100">
            No mind maps saved yet
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Start from a blank canvas or launch one of our pre-built Study Planner, SWOT Analysis,
            or Brainstorm templates.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              <Plus className="h-4 w-4" />
              <span>Create First Map</span>
            </button>
            <button
              type="button"
              onClick={onBrowseTemplates}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <LayoutTemplate className="h-4 w-4" />
              <span>Explore Templates</span>
            </button>
          </div>
        </section>
      ) : filteredMaps.length === 0 ? (
        <section className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No mind maps match &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Clear search filter
          </button>
        </section>
      ) : (
        <section
          aria-label="Saved mind maps"
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredMaps.map((map) => (
            <MapCard
              key={map.id}
              map={map}
              onOpen={onOpenMap}
              onRename={onRenameMap}
              onDuplicate={onDuplicateMap}
              onDelete={onDeleteMap}
            />
          ))}
        </section>
      )}
    </main>
  );
}
