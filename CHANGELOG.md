# Changelog

All notable changes to the Plebeian Graph Library (PGL) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.1.0] - 2026-12-06

### Added

- Clean-room **Slate Two-Tier source architecture** (`slate/nodes/` canonical source compiled deterministically into all 42 `Src/` modules via `slate_compile`, preserving the public TypeScript and bundle APIs), with updated contribution and release documentation in `CONTRIBUTING.md` and `AGENTS.md`.
- Automated browser walkthrough of all 18 demos and the index, including real mouse
  interactions, live simulations, complete graph growth and screenshot artifacts.
- Per-file 100% statement, branch, function and line coverage gates for executable
  library source, reproducible property tests, numerical/graph snapshots and a
  whole-library mutation audit. Performance and browser regressions remain in CI.
- Numeric input validation at graph-generation, spatial-query, geometry,
  matrix/vector and simulation boundaries. Invalid ranges, non-finite values,
  non-integer work counts and malformed initial-position buffers now throw
  `RangeError` instead of silently corrupting output or performing unbounded work.

### Fixed

- Example hover details no longer disappear when switching from an edge to a node.
- The custom matrix layout uses independent coordinate directions at visible scale.
- The growing-graph example permits its intended close camera and uses instance
  colors so newly added boxes actually flash green, then expands the view to fit
  the completed graph.
- Graph adjacency now remains unique and self-loop-free after edge additions;
  deleting one parallel edge preserves connectivity, and rebuilds clear stale links.
- Shortest-hop distances now support node ID `-1` without confusing it with a root marker.
- Graph movement accepts structural `{ x, y, z }` coordinates; singleton line
  displacement no longer produces `NaN`.
- Edge-list parsing no longer truncates malformed IDs. OBJ parsing accepts tabs,
  rejects non-finite Float32 coordinates and invalid faces, and preserves source
  vertex numbering when malformed vertices are skipped.
- Octree queries at an internal cell's center of mass descend into children instead
  of incorrectly discarding their forces.

### Changed

- `apply_drawing_maps` types now allow either map to be omitted, matching runtime behavior.
- Mutation audits reject apparent survivors that ran zero tests, and do not use
  Vitest's related-file filter. Timing tests run without instrumentation.

### Validation and migration notes

Inputs that previously truncated, produced `NaN`, or looped excessively now throw `RangeError` (or are skipped by text loaders) via shared numeric validators:

- `HelperClasses/GeometryHelpers`: `line_from_start_end_divisions` requires positive integer divisions; `line_from_start_end_distance` requires positive finite distance; `centroid` throws `RangeError` on an empty `points` array.
- `Drawing/Drawing`: `UpdateEdgeLinesDist` requires positive finite distance.
- `Hierarchy/KDTree`: `pointsWithinRadius` requires a non-negative finite radius.
- `MatrixHelpers`: `matrixVectorMultiply` validates integer dimensions matching vector length; `normalizeVector` rejects non-finite components.
- `Models/ErdosRenyiModel`: `GenerateErdosReyni_n_p` validates non-negative integer node counts and finite probabilities in `[0, 1]`.
- `Simulation/KamadaKawai3D`: `validateKamadaOptions` validates finite and integer simulation options.
- `Simulation/StressSGD3D`: `validateStressOptions` requires `dimensions` to be `2` or `3` and `initialPositions.length === n * 3` when provided, alongside finite/integer option checks.
- `SampleData/DataLoader`: edge-list and OBJ parsers reject malformed integer IDs, non-finite Float32 coordinates, and invalid face indices instead of producing truncated IDs or dangling mesh edges. Text loaders validate record syntax and finiteness but intentionally do not impose a fixed input-size cap (matching prior releases so large valid datasets continue to load); host applications accepting untrusted text should enforce size or line-count limits before calling them.

## [3.0.2] - 2026-10-13

### Changed

- README: removed the note-taking metadata block (tags, status, domain) from the top. It showed as text on npm and on the docs site.

## [3.0.1] - 2026-10-13

### Changed

- README: the jeftwork entry under "Used in production by" is now N-D-3, a general-purpose graph toolkit.

## [3.0.0] - 2026-10-13

### Changed

- **three.js is now a peer dependency (`>=0.170.0`).** Install it alongside PGL: `npm i plebeiangraphlibrary three`.
- **npm build no longer bundles three.js or gl-matrix** — `pgl_module.js` / `pgl.js` import them (757 KB → ~90 KB), so apps share one three.js instance. The new **`Build/pgl_standalone.js`** bundles three.js for use without a bundler; the Examples use it.
- **GenerateErdosReyni_n_p** — Samples each unordered pair once (it produced about twice the expected edges, with duplicates) and returns an initialized graph.
- **DrawTHREEGraphVertices / DrawTHREEGraphVerticesMutable** — The `color` argument is applied (vertices were always white) and `alpha` is opacity.
- **Edge drawing** — Thin and thick edges render as a single object each (one draw call). Each group now holds one `LineSegments` / `Mesh` instead of one object per edge; the edge ID for a hit is in `userData.segmentEdgeIds`. Thick-line width follows the canvas size.
- **createStressSGD3D** — Much faster, lower-memory setup. The random generator was fixed, so layouts for a given `seed` differ from earlier versions. Positions no longer change once the schedule has finished.
- **GraphDrawer3d** — Constructor accepts the documented `{ graph, canvas, width, height }` in TypeScript.

### Fixed

- `new Graph()` with more than ~100k edges threw `RangeError`.
- `SelectSubgraph` modified the parent graph's neighbour lists and leaked outside neighbours into the subgraph.
- Edge-list, OBJ and DWT loaders gave every node the same position object.
- Kamada–Kawai (octree) overflowed the stack when two nodes shared a position.
- `MoveGraph` threw after `DrawEdgeBundling` / `DisplaceEdgeInY`.
- `HivePlot` threw on disconnected graphs.
- Distance clustering overflowed the stack on large clusters.
- Edge lines were interpolated end → start.
- `rgbToHex` produced invalid output for non-integer components.
- `BFSSearch` threw on edges to missing nodes; `BFSSearch` / `Dijkstra` were quadratic on long paths.
- Node dragging did nothing with `hoverEnabled: false`.
- Thick edges could not be picked by clicks or hover.

## [2.2.2] - 2025-02-28

### Added

- **remove_node(nodeId)** — Remove a node and all incident edges. Updates adjacency lists for remaining nodes. Returns `true` if the node existed and was removed.
- **remove_edge(edgeId)** — Remove an edge by ID. Updates adjacency lists. Returns `true` if the edge existed and was removed.
- **NodeData** and **EdgeData** types — Exported for typed node/edge data when using add_node and add_edge.
- **exports** field in package.json — Cleaner ESM/CJS resolution for bundlers.

### Changed

- **add_edge** — Uses internal edge ID counter to avoid collisions when edges are removed.
- **LoadDwt1005** — Now lazy-loaded via dynamic import; DWT 1005 dataset is in a separate chunk and only loaded when called (reduces main bundle size).
- **get_position_map** — Skips nodes without `data.pos` instead of returning undefined.
- **constructAdjacencyList** — Added `await Promise.resolve()` between passes to yield to the event loop on large graphs.
- **4_ToggleActivation.html** — Fixed missing `await` on `G.initialize()`.

### Fixed

- Edge ID collisions when removing and re-adding edges (now uses monotonic counter).
- Potential browser hang during adjacency construction on very large graphs (yield point added).

[3.1.0]: https://github.com/range-et/PGL/compare/v3.0.2...v3.1.0
[2.2.2]: https://github.com/range-et/PGL/compare/v2.2.1...v2.2.2
