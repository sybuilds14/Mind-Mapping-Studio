import { buildConnectionPath, getNodeRect, getShapeAnchor } from '../../utils/geometry.js';

export default function SvgConnections({
  nodes,
  connections,
  nodeSizes,
  selectedConnectionId,
  connectSourceId,
  pointerCanvasPos,
  onSelectConnection,
}) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const renderDraftLine = () => {
    if (!connectSourceId || !pointerCanvasPos) return null;
    const sourceNode = nodeMap.get(connectSourceId);
    if (!sourceNode) return null;

    const sourceRect = getNodeRect(sourceNode, nodeSizes[sourceNode.id]);
    const start = getShapeAnchor(sourceRect, pointerCanvasPos, sourceNode.shape, 3);
    const path = buildConnectionPath(start, pointerCanvasPos, 'curved');

    return (
      <path
        d={path}
        fill="none"
        stroke="#6366f1"
        strokeWidth="2.2"
        strokeDasharray="6 4"
        markerEnd="url(#arrow-active)"
        className="pointer-events-none"
      />
    );
  };

  return (
    <svg
      className="pointer-events-none absolute left-0 top-0 h-1 w-1 overflow-visible"
      aria-label="Mind map connections"
    >
      <defs>
        <marker
          id="arrow-default"
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 Z" className="fill-slate-400 dark:fill-slate-500" />
        </marker>
        <marker
          id="arrow-active"
          viewBox="0 0 12 12"
          refX="10"
          refY="6"
          markerWidth="9"
          markerHeight="9"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 Z" fill="#6366f1" />
        </marker>
      </defs>

      {connections.map((conn) => {
        const sourceNode = nodeMap.get(conn.source);
        const targetNode = nodeMap.get(conn.target);
        if (!sourceNode || !targetNode) return null;

        const sourceRect = getNodeRect(sourceNode, nodeSizes[sourceNode.id]);
        const targetRect = getNodeRect(targetNode, nodeSizes[targetNode.id]);

        const start = getShapeAnchor(
          sourceRect,
          { x: targetRect.cx, y: targetRect.cy },
          sourceNode.shape,
          2
        );
        const end = getShapeAnchor(
          targetRect,
          { x: sourceRect.cx, y: sourceRect.cy },
          targetNode.shape,
          conn.directed !== false ? 5 : 2
        );

        const path = buildConnectionPath(start, end, conn.style || 'curved');
        const isSelected = conn.id === selectedConnectionId;
        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;

        return (
          <g key={conn.id} className="group">
            {/* Wide invisible hit target for easy click/tap selection */}
            <path
              d={path}
              fill="none"
              stroke="transparent"
              strokeWidth="18"
              style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                onSelectConnection(conn.id);
              }}
            />

            {/* Visible connector stroke */}
            <path
              d={path}
              fill="none"
              strokeWidth={isSelected ? 2.6 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              markerEnd={
                conn.directed !== false
                  ? isSelected
                    ? 'url(#arrow-active)'
                    : 'url(#arrow-default)'
                  : undefined
              }
              className={`pointer-events-none transition-colors duration-150 ${
                isSelected
                  ? 'stroke-indigo-600 dark:stroke-indigo-400'
                  : 'stroke-slate-400 group-hover:stroke-indigo-500 dark:stroke-slate-500 dark:group-hover:stroke-indigo-400'
              }`}
            />

            {/* Optional edge label */}
            {conn.label && (
              <g
                transform={`translate(${midX}, ${midY})`}
                style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onSelectConnection(conn.id);
                }}
              >
                <rect
                  x={-(conn.label.length * 3.6 + 10)}
                  y={-11}
                  width={conn.label.length * 7.2 + 20}
                  height={22}
                  rx={6}
                  className={`stroke-1 ${
                    isSelected
                      ? 'fill-indigo-50 stroke-indigo-400 dark:fill-indigo-950 dark:stroke-indigo-500'
                      : 'fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700'
                  }`}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-slate-700 text-[11px] font-medium dark:fill-slate-200"
                >
                  {conn.label}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {renderDraftLine()}
    </svg>
  );
}
