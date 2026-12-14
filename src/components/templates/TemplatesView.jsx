import { ArrowRight, Moon, Sun } from 'lucide-react';
import { STARTER_TEMPLATES } from '../../data/templates.js';
import MiniMapPreview from '../common/MiniMapPreview.jsx';

export default function TemplatesView({
  theme,
  onToggleTheme,
  onUseTemplate,
  onBackToDashboard,
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end md:justify-between dark:border-slate-800">
        <div className="max-w-2xl">
          <h1
            className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50"
            style={{ textWrap: 'balance' }}
          >
            Starter Mind Map Templates
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Launch faster with structured layouts for exam revision, strategic reviews, and open
            ideation. Every template creates an independent editable map.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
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

          <button
            type="button"
            onClick={onBackToDashboard}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      <section
        aria-label="Starter templates"
        className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {STARTER_TEMPLATES.map((template) => (
          <article
            key={template.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          >
            <div>
              <MiniMapPreview
                nodes={template.nodes}
                connections={template.connections}
                className="h-44"
              />

              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {template.category}
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{template.nodes.length} nodes</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{template.connections.length} links</span>
                </p>

                <h2 className="font-display mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {template.title}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {template.description}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onUseTemplate(template)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                <span>Use Template</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
