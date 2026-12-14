# Mind Mapping Studio

Mind Mapping Studio is a browser-based visual ideation and knowledge-organization web application built with React (JSX), Tailwind CSS, Lucide React, and `html-to-image`. It works completely offline inside the browser using Local Storage without requiring any backend server or database.

## Features

- **Dashboard**: View saved mind maps with live SVG miniature previews, node/link counts, timestamps, live search, sorting, rename, duplicate, delete confirmation, and JSON import.
- **Templates Library**: Start immediately from three structured templates—**Study Planner**, **SWOT Analysis**, and **Brainstorm Map**—each generating an independent editable map.
- **Interactive Canvas Editor**:
  - **Node Management**: Add nodes, double-click or inspect to edit multi-line text, add notes, drag freely, resize handles, customize 7 accessible colors and 4 shapes (`Rounded`, `Box`, `Pill`, `Diamond`), multi-select (`Shift+Click`), duplicate, and delete.
  - **Dynamic SVG Connections**: Connect nodes with directional arrowheads or plain lines in `Curved` (cubic Bezier), `Straight`, or `Elbow` styles, with optional edge labels, self-connection prevention, and duplicate-link prevention.
  - **Canvas Controls**: Pan by dragging the background, scroll or use toolbar controls to zoom (`25%`–`250%`), reset zoom, fit map to screen, toggle the background dot grid, and search nodes.
  - **Undo / Redo**: Full history stack (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Y` / `Ctrl/Cmd+Shift+Z`) for node edits, drags, resizes, styling, and connections.
  - **Export & Theme**: Export maps as PNG (`html-to-image`) or JSON, and switch between Light and Dark themes.

## Installation and Execution

```bash
npm install
npm run dev
```

Open the local development URL printed in your terminal (default `http://localhost:3000`).

To create a production build:

```bash
npm run build
```

## Project Architecture

```
src/
├── components/
│   ├── common/
│   │   ├── BrandMark.jsx         # Custom SVG logo and wordmark
│   │   ├── ConfirmDialog.jsx     # Accessible confirmation modal for destructive actions
│   │   ├── MiniMapPreview.jsx    # Scaled SVG thumbnail rendered from real map nodes/edges
│   │   ├── PromptModal.jsx       # Create and rename map dialog
│   │   ├── Toast.jsx             # Feedback toast notifications
│   │   └── TopNav.jsx            # Global navigation bar (Dashboard, Templates, New Map)
│   ├── dashboard/
│   │   ├── DashboardView.jsx     # Saved maps grid, search, sort, JSON import, empty state
│   │   └── MapCard.jsx           # Individual mind map card with actions
│   ├── editor/
│   │   ├── CanvasEditor.jsx      # Workspace state, pointer interactions, pan/zoom, undo/redo
│   │   ├── EditorToolbar.jsx     # Toolbar for tools, zoom, search, export, and save
│   │   ├── MindNode.jsx          # Draggable, resizable, inline-editable node element
│   │   ├── NodeInspector.jsx     # Side/bottom panel for node notes, colors, shapes, and edges
│   │   └── SvgConnections.jsx    # Dynamic SVG edge layer and directional arrowheads
│   └── templates/
│       └── TemplatesView.jsx     # Starter template gallery and instantiation
├── data/
│   └── templates.js              # Pre-populated Study Planner, SWOT Analysis, Brainstorm Map
├── utils/
│   ├── colors.js                 # Accessible light/dark node colors, shapes, and line styles
│   ├── geometry.js               # Bounding-box anchor ray intersection and SVG path builders
│   ├── id.js                     # Unique ID generator
│   └── storage.js                # Local Storage CRUD, JSON import/export, theme persistence
├── App.jsx                       # Top-level view routing and shared modal/toast state
├── index.css                     # Tailwind CSS v4 setup, dark variant, and font tokens
└── main.jsx                      # React DOM entry point
```

## How Core Systems Work

### 1. Local Storage Persistence (`src/utils/storage.js`)

Mind maps are stored under `mind_mapping_studio_maps_v1` as an array of normalized map objects (`id`, `title`, `description`, `nodes`, `connections`, `viewport`, `createdAt`, `updatedAt`). Each save uses `upsertMapRecord`, which updates only the record matching `map.id` so editing one map never mutates another. `CanvasEditor` debounces auto-saves as you work and flushes any pending changes immediately when clicking **Save** or returning to the Dashboard.

### 2. Node Management & Coordinate Transform (`CanvasEditor.jsx` & `MindNode.jsx`)

Both the SVG connection layer and the HTML node elements live inside the same CSS-transformed stage container (`transform: translate(x, y) scale(zoom)` with `transform-origin: 0 0`). During pointer drags or node resizes, screen-space pointer deltas are divided by `viewport.zoom` so nodes track the cursor 1:1 at every zoom level. Each `MindNode` also uses a `ResizeObserver` to report its actual unscaled dimensions whenever wrapped text changes height.

### 3. Dynamic SVG Connections (`src/utils/geometry.js` & `SvgConnections.jsx`)

Instead of drawing lines center-to-center (which would hide arrowheads underneath node boxes), `getShapeAnchor` calculates the exact ray intersection between a node's center and the target node's center against the node's current shape (`rounded`, `rectangle`, `pill`, or `diamond`). `buildConnectionPath` then constructs an adaptive cubic Bezier curve, straight segment, or orthogonal elbow path with SVG `<marker>` arrowheads and a transparent 18px stroke hit-target for easy clicking.
