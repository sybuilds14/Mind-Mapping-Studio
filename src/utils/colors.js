/**
 * Curated accessible color palette for mind map nodes.
 * Each color provides paired light/dark surface, border, and text tokens.
 */
export const NODE_COLORS = [
  {
    id: 'slate',
    label: 'Slate',
    swatch: '#475569',
    accentHex: '#64748b',
    cardClass:
      'bg-white border-slate-300 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100',
    ringClass: 'ring-slate-500/35',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    swatch: '#4f46e5',
    accentHex: '#6366f1',
    cardClass:
      'bg-indigo-50 border-indigo-300 text-indigo-950 dark:bg-indigo-950/70 dark:border-indigo-700 dark:text-indigo-100',
    ringClass: 'ring-indigo-500/35',
  },
  {
    id: 'sky',
    label: 'Sky',
    swatch: '#0284c7',
    accentHex: '#0ea5e9',
    cardClass:
      'bg-sky-50 border-sky-300 text-sky-950 dark:bg-sky-950/70 dark:border-sky-700 dark:text-sky-100',
    ringClass: 'ring-sky-500/35',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: '#059669',
    accentHex: '#10b981',
    cardClass:
      'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950/70 dark:border-emerald-700 dark:text-emerald-100',
    ringClass: 'ring-emerald-500/35',
  },
  {
    id: 'amber',
    label: 'Amber',
    swatch: '#d97706',
    accentHex: '#f59e0b',
    cardClass:
      'bg-amber-50 border-amber-300 text-amber-950 dark:bg-amber-950/70 dark:border-amber-700 dark:text-amber-100',
    ringClass: 'ring-amber-500/35',
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: '#e11d48',
    accentHex: '#f43f5e',
    cardClass:
      'bg-rose-50 border-rose-300 text-rose-950 dark:bg-rose-950/70 dark:border-rose-700 dark:text-rose-100',
    ringClass: 'ring-rose-500/35',
  },
  {
    id: 'violet',
    label: 'Violet',
    swatch: '#7c3aed',
    accentHex: '#8b5cf6',
    cardClass:
      'bg-violet-50 border-violet-300 text-violet-950 dark:bg-violet-950/70 dark:border-violet-700 dark:text-violet-100',
    ringClass: 'ring-violet-500/35',
  },
];

export const NODE_SHAPES = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'rectangle', label: 'Box' },
  { id: 'pill', label: 'Pill' },
  { id: 'diamond', label: 'Diamond' },
];

export const CONNECTION_STYLES = [
  { id: 'curved', label: 'Curved' },
  { id: 'straight', label: 'Straight' },
  { id: 'step', label: 'Elbow' },
];

export function getColorConfig(colorId) {
  return NODE_COLORS.find((c) => c.id === colorId) || NODE_COLORS[0];
}
