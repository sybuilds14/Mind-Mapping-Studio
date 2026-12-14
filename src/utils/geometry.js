/**
 * Computes the effective bounding dimensions of a node, falling back to defaults.
 */
export function getNodeRect(node, measuredSize) {
  const width = measuredSize?.width || node.width || 184;
  const height = measuredSize?.height || node.height || 64;
  return {
    x: node.x,
    y: node.y,
    width,
    height,
    cx: node.x + width / 2,
    cy: node.y + height / 2,
  };
}

/**
 * Computes the intersection point along a node's boundary toward a target point,
 * with a small padding gap so directional arrowheads land cleanly outside the border.
 */
export function getShapeAnchor(rect, targetPoint, shape = 'rounded', padding = 3) {
  const dx = targetPoint.x - rect.cx;
  const dy = targetPoint.y - rect.cy;

  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
    return { x: rect.cx, y: rect.cy };
  }

  const halfW = rect.width / 2 + padding;
  const halfH = rect.height / 2 + padding;

  if (shape === 'diamond') {
    const denom = Math.abs(dx) / halfW + Math.abs(dy) / halfH;
    const t = denom > 0 ? 1 / denom : 1;
    return {
      x: rect.cx + dx * t,
      y: rect.cy + dy * t,
    };
  }

  if (shape === 'pill') {
    const r = halfH;
    const straightHalf = Math.max(0, halfW - r);
    // Approximate pill with smooth intersection: check cap circles vs straight horizontal edges
    const tx = Math.abs(dx) > 0.001 ? halfW / Math.abs(dx) : Infinity;
    const ty = Math.abs(dy) > 0.001 ? halfH / Math.abs(dy) : Infinity;
    const tRect = Math.min(tx, ty);
    const px = dx * tRect;
    const py = dy * tRect;

    if (Math.abs(px) > straightHalf && straightHalf > 0) {
      // Intersect with end semicircle centered at (sign(dx) * straightHalf, 0)
      const capCx = Math.sign(dx) * straightHalf;
      const a = dx * dx + dy * dy;
      const b = -2 * capCx * dx;
      const c = capCx * capCx - r * r;
      const disc = Math.max(0, b * b - 4 * a * c);
      const tCap = (-b + Math.sqrt(disc)) / (2 * a);
      return {
        x: rect.cx + dx * tCap,
        y: rect.cy + dy * tCap,
      };
    }

    return {
      x: rect.cx + px,
      y: rect.cy + py,
    };
  }

  // Rectangle / Rounded box intersection
  const tx = Math.abs(dx) > 0.001 ? halfW / Math.abs(dx) : Infinity;
  const ty = Math.abs(dy) > 0.001 ? halfH / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty);

  return {
    x: rect.cx + dx * t,
    y: rect.cy + dy * t,
  };
}

/**
 * Generates an SVG path string between start and end coordinates for a connection style.
 */
export function buildConnectionPath(start, end, style = 'curved') {
  if (style === 'straight') {
    return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  }

  const dx = end.x - start.x;
  const dy = end.y - start.y;

  if (style === 'step') {
    if (Math.abs(dx) >= Math.abs(dy)) {
      const midX = start.x + dx / 2;
      return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${midX.toFixed(1)} ${start.y.toFixed(1)} L ${midX.toFixed(1)} ${end.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    } else {
      const midY = start.y + dy / 2;
      return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${start.x.toFixed(1)} ${midY.toFixed(1)} L ${end.x.toFixed(1)} ${midY.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    }
  }

  // Default: smooth adaptive cubic Bezier curve
  if (Math.abs(dx) >= Math.abs(dy)) {
    const offset = Math.max(40, Math.abs(dx) * 0.45);
    const signX = dx >= 0 ? 1 : -1;
    const c1x = start.x + offset * signX;
    const c1y = start.y;
    const c2x = end.x - offset * signX;
    const c2y = end.y;
    return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  } else {
    const offset = Math.max(40, Math.abs(dy) * 0.45);
    const signY = dy >= 0 ? 1 : -1;
    const c1x = start.x;
    const c1y = start.y + offset * signY;
    const c2x = end.x;
    const c2y = end.y - offset * signY;
    return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  }
}

/**
 * Formats an ISO timestamp into a concise, readable date string.
 */
export function formatDate(isoString) {
  if (!isoString) return 'Just now';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  } catch {
    return 'Recently';
  }
}
