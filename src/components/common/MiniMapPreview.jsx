import { getColorConfig } from '../../utils/colors.js';
import { getNodeRect } from '../../utils/geometry.js';

/**
 * Renders a genuine scaled-to-fit SVG miniature preview from actual nodes and connections.
 */
export default function MiniMapPreview({ nodes = [], connections = [], className = '' }) {
  if (!nodes.length) {
    return (
      <div
        className={`flex h-36 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-500 ${className}`}
      >
        Empty canvas
      </div>
    );
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const rects = new Map();
  nodes.forEach((node) => {
    const r = getNodeRect(node);
    rects.set(node.id, r);
    if (r.x < minX) minX = r.x;
    if (r.y < minY) minY = r.y;
    if (r.x + r.width > maxX) maxX = r.x + r.width;
    if (r.y + r.height > maxY) maxY = r.y + r.height;
  });

  const pad = 48;
  const vbX = minX - pad;
  const vbY = minY - pad;
  const vbW = Math.max(240, maxX - minX + pad * 2);
  const vbH = Math.max(140, maxY - minY + pad * 2);

  return (
    <div
      className={`h-36 w-full overflow-hidden rounded-lg border border-slate-200/80 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/70 ${className}`}
    >
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        {connections.map((conn) => {
          const src = rects.get(conn.source);
          const tgt = rects.get(conn.target);
          if (!src || !tgt) return null;
          return (
            <line
              key={conn.id}
              x1={src.cx}
              y1={src.cy}
              x2={tgt.cx}
              y2={tgt.cy}
              stroke="currentColor"
              strokeWidth={Math.max(2, vbW * 0.004)}
              className="text-slate-300 dark:text-slate-700"
            />
          );
        })}

        {nodes.map((node) => {
          const r = rects.get(node.id);
          const color = getColorConfig(node.color);
          const radius =
            node.shape === 'pill'
              ? r.height / 2
              : node.shape === 'rectangle'
                ? 4
                : 12;

          if (node.shape === 'diamond') {
            const pts = `${r.cx},${r.y} ${r.x + r.width},${r.cy} ${r.cx},${r.y + r.height} ${r.x},${r.cy}`;
            return (
              <polygon
                key={node.id}
                points={pts}
                fill={color.accentHex}
                fillOpacity="0.2"
                stroke={color.accentHex}
                strokeWidth={Math.max(2.5, vbW * 0.0045)}
              />
            );
          }

          return (
            <rect
              key={node.id}
              x={r.x}
              y={r.y}
              width={r.width}
              height={r.height}
              rx={radius}
              fill={color.accentHex}
              fillOpacity="0.18"
              stroke={color.accentHex}
              strokeWidth={Math.max(2.5, vbW * 0.0045)}
            />
          );
        })}
      </svg>
    </div>
  );
}
