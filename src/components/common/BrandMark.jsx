export default function BrandMark({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="7"
          className="fill-indigo-600 dark:fill-indigo-500"
        />
        <path
          d="M9 14H15M15 14L19.5 9.5M15 14L19.5 18.5"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="14" r="2.6" fill="white" />
        <circle cx="20" cy="9" r="2.2" fill="#E0E7FF" />
        <circle cx="20" cy="19" r="2.2" fill="#E0E7FF" />
      </svg>
      <span className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-slate-100">
        Mind Mapping<span className="hidden sm:inline"> Studio</span>
      </span>
    </span>
  );
}
