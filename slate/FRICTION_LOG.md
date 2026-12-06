# Slate Migration Friction Log (`PGL`)

Living log of friction points, harness bugs, edge cases, and verification telemetry encountered while migrating `range-et/PGL` (`Src/**/*.ts`) onto Slate (`ee16a94`) using a Two-Tier TypeScript workflow (Issue [#11](https://github.com/range-et/PGL/issues/11)).

## Environment & Baseline Telemetry

- **Branch:** `feat/slate-migration` (branched from `main` @ `5fcb631`)
- **Reference Oracle:** `git show main:Src/<path>` (untouched `main`)
- **Slate Commit:** `ee16a94` (`feat(ts): TypeScript Class-as-Frame, kind:type nodes, declaration merging & ESM verification (#69)`)
- **Host Environment:** Windows, Node `v26.13.0`, npm `11.20.0`
- **Forge Model:** `qwen/qwen3-coder-next` via OpenRouter (`https://openrouter.ai/api/v1`, `OPENROUTER_API_KEY`)
- **Token Budget (`slate/slate.json`):** `contextWindow: 6000`, `inputBudgetTokens: 4000`, `outputTokens: 2000`, `concurrency: 3`

### Baseline Environment Notes (Clean `main`)
- `npm run test:coverage` passed (`24/24` files, `102/102` tests, **100%** per-file statements/branches/functions/lines).
- `npm run test:performance` passed (`2/2` files, `3/3` tests).
- `npm run test:examples` passed (`19/19` example pages).
- `npx vite build` + `npx vite build --mode standalone` passed (`package.json`'s `"build": "rm -rf Build && ..."` fails in Windows `cmd.exe` because `rm` is POSIX-only; use PowerShell `Remove-Item`).
- `npm run typecheck` failed on `test/` and `vite.config.ts` (`0` errors in `Src/`) because npm `11.20.0` skipped `optional: true, peer: true` `@types/node` from `package-lock.json` and `tsconfig.json` specifies `"lib": ["ES2016", "DOM"]`. Locally verify `Src` via `npx tsc --noEmit --skipLibCheck --strict --esModuleInterop --target es2016 --lib ES2016,DOM --module commonjs --moduleResolution node Src/index.ts`.
- `npm run test:visual` (`test/test_1.js:43`) failed on untouched `main` with `TypeError: data.readUInt32BE is not a function` in `pngjs` because Puppeteer `25.13.0` `canvas.screenshot()` returns `Uint8Array` rather than a `Buffer`. Kept `test/test_1.js` untouched on `feat/slate-migration` and used `npm run test:examples` as the local browser/WebGL gate.

---

## Wave 0 Friction Entries (0A + 0B)

### `F-01` — `isPureTsLiteralExpr` rejects `-Infinity` / `Infinity` as stub default parameter values
- **Status:** Workaround active (`min?: number, max?: number`)
- **Location:** `C:\Users\range\Desktop\slate\vscode-extension\src\slate_folder.ts#L2018` (`validateTsStubParams`) vs `HelperClasses/Validation/finiteNumber`
- **What happened:** `slate_define_stub` rejected `min: number = -Infinity, max: number = Infinity` with `"Parameter default values in stubs must be pure literal values."` because `Infinity` parses as an `Identifier` rather than a numeric literal.
- **Workaround / Fix:** Declared `min?: number, max?: number` in the stub signature and defaulted `min === undefined ? -Infinity : min` / `max === undefined ? Infinity : max` in the contract, preserving identical caller TypeScript ergonomics and 100% V8 branch coverage (both omitted and supplied bounds are exercised by `PGL` tests).

### `F-02` — `slate_define_stub` batch mode (`stubs: [...]`) ignores top-level `args.classOwner`
- **Status:** Workaround active (pass `classOwner` per stub item)
- **Location:** `C:\Users\range\Desktop\slate\vscode-extension\src\mcp\slate_mcp_server.ts#L1495` (`toolDefineStub`)
- **What happened:** Passing top-level `classOwner: "HelperClasses/Point/Point"` alongside `stubs: [...]` evaluated `args.stubs?.length ? existingNode?.classOwner : ...`, resolving `ownerId = undefined` for new method stubs and parsing `constructor(...)` as a top-level statement (`',' expected`).
- **Workaround / Fix:** Include `classOwner` directly inside each item of `stubs: [...]`.

### `F-03` — `formatCasesAsTs` shares one `test(...)` block across all `cases` entries
- **Status:** Workaround active (wrap `code` cases in `{ ... }` blocks)
- **Location:** `C:\Users\range\Desktop\slate\vscode-extension\src\verification_runner.ts#L690` (`formatCasesAsTs`) vs `Validation/{finiteNumber,integer}`
- **What happened:** Two or more `cases` entries with `code` strings declaring `let threw = false` / `const out = ...` in the same node collided with `TS2451: Cannot redeclare block-scoped variable` during `runStrictTsTypecheck`.
- **Workaround / Fix:** Wrap any `code` case that declares local variables in `{ ... }` block scope (or use structured `inputs`/`error` fields).

### `F-04` — Unexported helper stub `componentToHex` vs Qwen export modifier & 100% V8 branch coverage
- **Status:** Resolved (`exported: true` + branch-minimal contract)
- **Location:** `HelperClasses/ColorHelper/componentToHex`, `HelperClasses/Utilities/calculateAverage`
- **What happened:**
  1. Qwen emitted `export function componentToHex(...)` against an unexported stub (`Candidate export modifier "named" does not match target "none"`). Because `compileTypeScript` auto-exports singleton top-level definitions anyway (`definitions.get(name).length === 1`), aligning `componentToHex` to `exported: true` resolved it cleanly.
  2. Qwen added a defensive `if (arr.length === 0) return 0;` guard before `Number.isNaN(avg) ? 0 : avg` in `calculateAverage`, leaving line 13 at `91.66%` V8 branch coverage under `PGL`'s strict 100% per-file threshold. Tightening the contract to forbid the redundant early check and rely on `0 / 0 = NaN` brought `Utilities.ts` to 100% on the 1-attempt re-forge.

---

## Wave 0 Telemetry Summary (0A + 0B)

- **Modules ported & compiled (`12 / 42`):**
  - **Wave 0A (`7` modules):** `HelperClasses/Validation.ts`, `MatrixHelpers.ts`, `HelperClasses/Point.ts`, `HelperClasses/Line.ts`, `HelperClasses/ColorHelper.ts`, `HelperClasses/Utilities.ts`, `HelperClasses/GeometryHelpers.ts` (`18` atomic units + `2` `kind: "class"` frames + `2` `kind: "type"` declarations + `4` `kind: "epilogue"` nodes)
  - **Wave 0B (`5` modules):** `Shaders/vertexShader.glsl.ts`, `Shaders/fragmentShader.glsl.ts`, `SampleData/ZKC.ts`, `SampleData/ZKC_simulated.ts`, `SampleData/dwt_1005.ts` (`5` locked `kind: "prelude"` nodes)
- **Two-Tier split:** **`18 / 18`** atomic functions/methods forged by `qwen/qwen3-coder-next` (`0` frontier-written implementation LOC).
- **Checks passed after Wave 0B compile:**
  - `slate_compile`: `12` files written (`0` errors, `0` import cycles)
  - `slate_verify_ci --require-tests --allow-library-in-out-dir`: **`PASSED 4/4`** (`[1/4 Schema] PASS` 31 nodes / 0 flows, `[2/4 Stub] PASS`, `[3/4 Code] PASS` parity=12/drift=12, `[4/4 Test] PASS` covered=18/18, missing=0, testFiles=26; `30` remaining `library` files skipped with `[LIBRARY_BURN_DOWN]`)
  - Strict `tsc` on `Src/index.ts`: **`0` errors**
  - `npm run test:coverage`: **`24/24` test files (`102/102` tests), `100%` Stmts / `100%` Branch / `100%` Funcs / `100%` Lines** across every executable `Src/**/*.ts` file
  - `npx vite build` + `npx vite build --mode standalone`: **PASSED**

---

## Wave 1 Friction Entries

### `F-05` — Dangling edge endpoints in `Core/Graph/constructAdjacencyList`
- **Status:** Resolved in immutable `cases`
- **Location:** `Core/Graph/Graph/constructAdjacencyList`
- **What happened:** Initial immutable case asserted `node 1` neighbours excluded dangling `99` (`[2]`), whereas `main`'s `constructAdjacencyList` pushes `edge.end` whenever `this.nodes.get(edge.start)` exists (`[2, 99]`), leaving `BFSSearch` (`adj.has(neighbour)`) and `get_adjacency_matrix` (`j !== undefined`) to filter missing endpoints.
- **Workaround / Fix:** Aligned `constructAdjacencyList` case expectation to `"[2,99]"` / `"[1,98]"`, passing on attempt 1.

### `F-06` — `GenerateErdosReyni_n_p` 0-arg `new Graph()` hallucination
- **Status:** Resolved via explicit contract
- **Location:** `Models/ErdosRenyiModel/GenerateErdosReyni_n_p`
- **What happened:** On initial forge attempts, Qwen emitted `new Graph()` without required `(nodes, edges)` arguments (`TS2554: Expected 2 arguments, but got 0.`).
- **Workaround / Fix:** Explicitly specified `Graph.create(nodes, edges)` with typed `Map` arguments and forbade 0-arg `new Graph()` in the contract; passed on attempt 2.

### `F-07` — Dead defensive fallbacks flagged by 100% V8 branch threshold (`Graph.get_adjacency_matrix`, `GraphMethods.SelectSubgraph`)
- **Status:** Resolved (`100%` branch coverage via contract tightening)
- **Location:** `Core/Graph/Graph/get_adjacency_matrix` (`97.95%`), `GraphAlgorithms/GraphMethods/SelectSubgraph` (`96.42%`)
- **What happened:** Qwen emitted `adj.get(nodeId) || []` in `get_adjacency_matrix` and `edge.data ? { ...edge.data } : null` in `SelectSubgraph`, introducing unreachable branches against `PGL`'s 100% per-file V8 branch gate.
- **Workaround / Fix:** Tightened both contracts to use `adj.get(nodeIds[i])!` and `new Edge(edge.start, edge.end, edge.data)` directly and re-forged both (`1` attempt each), restoring 100% coverage across all files.

---

## Wave 1 Telemetry Summary

- **Modules ported & compiled (`18 / 42` cumulative, `+6` in Wave 1):** `Core/_Node.ts`, `Core/Edge.ts`, `Core/Graph.ts` (Class-as-Frame + `18` owned methods), `HelperClasses/GraphConstructors.ts`, `GraphAlgorithms/GraphMethods.ts`, `Models/ErdosRenyiModel.ts` (`26` new atomic units + `3` `kind: "class"` frames + `1` `kind: "type"` + `6` `kind: "epilogue"` nodes; cumulative `67` Slate nodes).
- **Two-Tier split:** **`44 / 44`** atomic functions/methods forged by `qwen/qwen3-coder-next` (`0` frontier-written implementation LOC).
- **Checks passed after Wave 1 compile:**
  - `slate_compile`: `18` files written (`0` errors, `0` import cycles)
  - `slate_verify_ci --require-tests --allow-library-in-out-dir`: **`PASSED 4/4`** (`[1/4 Schema] PASS` 67 nodes / 0 flows, `[2/4 Stub] PASS`, `[3/4 Code] PASS` parity=18/drift=18, `[4/4 Test] PASS` covered=44/44, missing=0, testFiles=26; `24` remaining `library` files skipped cleanly)
  - Strict `tsc` on `Src/index.ts`: **`0` errors**
  - `npm run test:coverage`: **`24/24` test files (`102/102` tests), `100%` Stmts / `100%` Branch / `100%` Funcs / `100%` Lines**
  - `npm run test:performance`: **`2/2` files (`3/3` tests)**
  - `npx vite build` + `npx vite build --mode standalone`: **PASSED**

---

## Wave 2 Friction Entries (`Hierarchy/*` + `Simulation/*`)

### `F-08` — `node.imports` requires full ES import statements, not bare module specifiers
- **Status:** Workaround active (write complete `import ... from "...";` strings)
- **Location:** `C:\Users\range\Desktop\slate\vscode-extension\src\compile\ts.ts#L1712`, `C:\Users\range\Desktop\slate\vscode-extension\src\verification_runner.ts#L1160` vs `Simulation/KamadaKawai3D/_prelude`
- **What happened:** Placing bare specifier `"gl-matrix"` in `_prelude.json`'s `"imports"` emitted `gl-matrix` verbatim at line 1 of `__slate_dep_0.ts`, causing `TS2304: Cannot find name 'gl'` / `TS2552: Cannot find name 'matrix'`.
- **Workaround / Fix:** Put the full import statement `"import * as glMatrix from \"gl-matrix\";"` in `_prelude.json`'s `"imports"` and omit it from `_prelude.code`.

### `F-09` — Qwen repeatedly adds `export` modifier on `exported: false` internal stubs
- **Status:** Workaround active (forbid `export` explicitly in contracts)
- **Location:** `Hierarchy/KDTree/{sqDist,selectAxis}`, `Simulation/KamadaKawai3D/{buildKamadaOctree,applyKamadaNodeStep}`
- **What happened:** Even with non-exported signature `function foo(...)` and `"exported": false`, `qwen/qwen3-coder-next` emitted `export function foo(...)` (`Candidate export modifier "named" does not match target "none"`).
- **Workaround / Fix:** Begin module-internal contracts with explicit wording (`"IMPORTANT: Do NOT put the \`export\` keyword in front of \`function ...\` — write \`function ...\` with NO \`export\`."`).

### `F-10` — `kind: "type"` nodes do not inherit folder `_prelude.imports` during isolated verification
- **Status:** Workaround active (declare external `imports` directly on `kind: "type"` nodes)
- **Location:** `Simulation/KamadaKawai3D/KamadaScratch`
- **What happened:** When verifying `applyKamadaNodeStep`, Slate emitted `KamadaScratch` into `__slate_dep_2.ts` without inheriting `_prelude.json`'s `gl-matrix` import, failing with `TS2503: Cannot find namespace 'glMatrix'`.
- **Workaround / Fix:** Added `"imports": ["import * as glMatrix from \"gl-matrix\";"]` directly on `KamadaScratch.json`; `mergeTsImports` deduplicates cleanly in the compiled module.

### `F-11` — Redundant defensive guards / omitted component tracking under 100% V8 branch threshold
- **Status:** Resolved (`100%` per-file coverage restored in 1 forge attempt)
- **Location:** `Hierarchy/KDTree/rangeQuery` (`95%` branch), `Simulation/Octree/computeRepulsionForce` (`96.77%` branch), `Simulation/StressSGD3D/computeStressPairs` (`97.33%` branch)
- **What happened:** After Wave 2 first compile, all `24/24` test files (`102/102` tests including `LayoutOutput.test.ts` snapshots) passed, but V8 flagged `if (!node) return;` in `rangeQuery`, redundant `if (cell.children)` in `computeRepulsionForce`, and `if (!node) continue;` + missing `component[t] = s` in `computeStressPairs`.
- **Workaround / Fix:** Tightened those 3 contracts to forbid the dead guards and require exact `graph.get_adjacency()` + `component` array population, reset the 3 nodes, re-forged (`3/3` passed on attempt 1), and re-compiled.

---

## Wave 2 Telemetry Summary

- **Modules ported & compiled (`27 / 42` cumulative, `+9` in Wave 2):**
  - **Wave 2A (`Hierarchy/`, 5 modules):** `Hierarchy/types.ts`, `Hierarchy/KDTree.ts`, `Hierarchy/KDDistanceStrategy.ts` (`UnionFind` class + 3 owned methods + `createKDDistanceStrategy`), `Hierarchy/buildSimplifiedGraph.ts`, `Hierarchy/index.ts`.
  - **Wave 2B (`Simulation/`, 4 modules):** `Simulation/Octree.ts`, `Simulation/KamadaKawai3D.ts`, `Simulation/StressSGD3D.ts`, `Simulation/index.ts`.
  - **Wave 2 nodes added (`49`):** `29` atomic stubs (`12` Hierarchy + `17` Simulation), `1` `kind: "class"` frame (`UnionFind`), `14` `kind: "type"` declarations, `4` locked `kind: "prelude"` nodes, `1` locked `kind: "epilogue"` node; cumulative **`116` Slate nodes**.
- **Two-Tier split:** **`73 / 73`** atomic functions/methods forged by `qwen/qwen3-coder-next` (**`0`** frontier-written implementation LOC).
- **Checks passed after Wave 2 final compile:**
  - `slate_compile`: `27` files written (`0` errors, `0` import cycles)
  - `slate_verify_ci --require-tests --allow-library-in-out-dir`: **`PASSED 4/4`** (`[1/4 Schema] PASS` 116 nodes / 0 flows, `[2/4 Stub] PASS`, `[3/4 Code] PASS` parity=27/drift=27, `[4/4 Test] PASS` covered=73/73, missing=0, testFiles=26; `15` remaining `library` files skipped cleanly)
  - Strict `tsc` on `Src/index.ts`: **`0` errors**
  - `npm run test:coverage`: **`24/24` test files (`102/102` tests), `100%` Stmts / `100%` Branch / `100%` Funcs / `100%` Lines** across every file (including `LayoutOutput.test.ts` snapshots and `Build.test.ts`)
  - `npm run test:performance`: **`2/2` files (`3/3` tests)** (100k-node `Hierarchy.clusterByDistance` in `433ms`)
  - `npx vite build` + `npx vite build --mode standalone`: **PASSED**

---

## Wave 3 Friction Entries (`Drawing/*` except `InteractionLayer`/`GraphDrawer` + `SampleData/DataLoader`)

### `F-12` — `pkgSegmentsForTsNode` ignores `node.modulePath`, breaking workspace-relative dynamic imports
- **Status:** Workaround active (place node at `SampleData/LoadDwt1005` matching `modulePath` folder)
- **Location:** `C:\Users\range\Desktop\slate\vscode-extension\src\verification_runner.ts#L2951-L2995` vs `SampleData/LoadDwt1005`
- **What happened:** `pkgSegmentsForTsNode` splits `node.classOwner ?? nodeId` rather than `path.dirname(node.modulePath)`. When `LoadDwt1005` lived at `SampleData/DataLoader/LoadDwt1005` (`modulePath: "SampleData/DataLoader.ts"`), `buildTsWorkspaceSearchDirs` probed `Src/SampleData/DataLoader/` (nonexistent) and fell back to `Src/`, skipping `Src/SampleData/` and failing dynamic `await import("./dwt_1005")` with `TS2307`.
- **Workaround / Fix:** Placed the node at `slate/nodes/SampleData/LoadDwt1005.json` with `"modulePath": "SampleData/DataLoader.ts"` so `pkgSegments` = `["SampleData"]` resolves `Src/SampleData/dwt_1005.ts` during isolated verification while still compiling into `Src/SampleData/DataLoader.ts` (preserving Vite's lazy `dwt_1005` chunk).

### `F-13` — `verification_runner` duplicates `export { X };` on `_prelude` nodes using non-inline exports
- **Status:** Resolved in Wave 0B `_prelude.json` files
- **Location:** `C:\Users\range\Desktop\slate\vscode-extension\src\verification_runner.ts#L3806` vs `Shaders/{vertexShader,fragmentShader}/_prelude`, `SampleData/{ZKC,ZKC_simulated,dwt_1005}/_prelude`
- **What happened:** `_prelude.code` containing `const x = ...; export { x };` was flagged by `decls.unexportedValues` because `const` lacked an inline `export` modifier, appending a second `export { x };` and failing dependent node verification (`createPointMaterial`, `LoadZKC`, `LoadZKCSimulated`) with `TS2300: Duplicate identifier`.
- **Workaround / Fix:** Converted all five Wave 0B preludes to inline `export const <name> = ...;` and removed trailing `export { <name> };`.

### `F-14` — Standalone target `_impl.ts` does not inherit folder `_prelude.imports` during isolated verification
- **Status:** Workaround active (declare external `imports` directly on each stub referencing them)
- **Location:** `Drawing/MeshLineMaterial/createMeshLineMaterial` vs `Drawing/ThreeJSDrawer/*`
- **What happened:** Putting `"import * as THREE from \"three\";"` solely in folder `_prelude.json` left `createMeshLineMaterial_impl.ts` without `THREE` in scope during isolated verification (`TS2503: Cannot find namespace 'THREE'`), because `verification_runner.ts` builds `rawTargetImports` from `node.imports` + merged companion types rather than folder `_prelude.imports`.
- **Workaround / Fix:** Declared `"imports": ["import * as THREE from \"three\";"]` directly on every stub referencing `THREE`; `mergeTsImports` deduplicates cleanly on `slate_compile`.

### `F-15` — Cross-module `kind: "prelude"` bindings require `node.uses` in addition to `context`
- **Status:** Resolved (`uses` added alongside `context`)
- **Location:** `C:\Users\range\Desktop\slate\vscode-extension\src\compile\ts.ts#L1765-L1780` vs `createPointMaterial`, `LoadZKC`, `LoadZKCSimulated`
- **What happened:** `verification_runner.ts` loads `context` dependencies during forge verification, but `compile/ts.ts` does not index `kind: "prelude"` symbols in `definitions` — it only imports cross-module `_prelude` bindings listed in `node.uses`. Without `"uses"`, compiled `ThreeJSDrawer.ts` and `DataLoader.ts` omitted `vertexShader`, `fragmentShader`, `zkc`, and `zkc_simulated` imports (`TS2304`/`TS2552`).
- **Workaround / Fix:** Added `"Shaders/{vertexShader,fragmentShader}/_prelude"` to `createPointMaterial.uses` and `"SampleData/{ZKC,ZKC_simulated}/_prelude"` to `LoadZKC.uses` / `LoadZKCSimulated.uses`.

### `F-16` — `Graph.create` async reminders, ES2016 `Object.keys`, `MoveEmap` dead guard, and JPL-60 split
- **Status:** Resolved (`100%` per-file coverage & `0` strict ES2016 `tsc` errors)
- **Location:** `Drawing/MeshLineGeometry/{appendPolylineRibbon,buildMeshLineGeometry}`, `Drawing/Drawing/{DrawEdgeLinesDivisions,UpdateEdgeLinesDist,MoveEmap}`, `Drawing/ThreeJSDrawer/{DrawTHREEGraphVertices,AddInModularityBasedPointGroups,DrawTHREEGraphEdgesThick,DrawTHREEGraphEdgesThinMutable}`, `SampleData/LoadDwt1005`
- **What happened:**
  1. `buildMeshLineGeometry` exceeded JPL-60 (`68` lines) -> split per-polyline ribbon emission into `appendPolylineRibbon` (`39` + `37` lines).
  2. Qwen occasionally omitted `await` before `Graph.create(...)` in `check` tests (`TS2345`), forgot `{ ldata: new Line(...) }` on test edges for `get_edge_map()`, or emitted ES2017 `Object.entries` in `LoadDwt1005` (`TS2550` under `--lib ES2016,DOM`).
  3. `Drawing.MoveEmap` added `if (line)` (`96.55%` V8 branch coverage in `Drawing.ts:218`) -> tightened contract to `lineMap.get(lineNumber)!` and re-forged (`1` attempt).

---

## Wave 3 Telemetry Summary

- **Modules ported & compiled (`33 / 42` cumulative, `+6` in Wave 3):**
  - **Wave 3A (`4` modules):** `Drawing/MeshLineGeometry.ts`, `Drawing/MeshLineMaterial.ts`, `Drawing/ThickLine.ts`, `Drawing/Drawing.ts` (`21` atomic stubs, `1` `kind: "type"`, `3` `_prelude`, `1` `_epilogue`).
  - **Wave 3B (`2` modules):** `Drawing/ThreeJSDrawer.ts`, `SampleData/DataLoader.ts` (`26` atomic stubs, `4` `kind: "type"`, `1` `_prelude`, `2` `_epilogue`).
  - **Wave 3 nodes added (`59`):** `47` atomic stubs + `12` type/prelude/epilogue nodes; cumulative **`175` Slate nodes**.
- **Two-Tier split:** **`120 / 120`** atomic functions/methods forged by `qwen/qwen3-coder-next` (**`0`** frontier-written implementation LOC).
- **Checks passed after Wave 3 final compile:**
  - `slate_compile`: `33` files written (`0` errors, `0` import cycles)
  - `slate_verify_ci --require-tests --allow-library-in-out-dir`: **`PASSED 4/4`** (`[1/4 Schema] PASS` 175 nodes / 0 flows, `[2/4 Stub] PASS`, `[3/4 Code] PASS` parity=33/drift=33, `[4/4 Test] PASS` covered=120/120, missing=0, testFiles=26; `9` remaining `library` files skipped cleanly)
  - Strict `tsc --target es2016 --lib ES2016,DOM` on `Src/index.ts`: **`0` errors**
  - `npm run test:coverage`: **`24/24` test files (`102/102` tests), `100%` Stmts / `100%` Branch / `100%` Funcs / `100%` Lines** across every file (including `LayoutOutput.test.ts` snapshots and `Build.test.ts`)
  - `npm run test:performance`: **`2/2` files (`3/3` tests)**
  - `npx vite build` + `npx vite build --mode standalone`: **PASSED** (preserving lazy `Build/dwt_1005-*.mjs` chunk)

---

## Wave 4 (InteractionLayer, GraphDrawer, Barrel Index Files) & Final Completion

### `F-17` — Extensionless `OrbitControls` import under Slate's `Bundler` TypeScript check
- **Status:** Resolved (via `verifyMocks`)
- **Location:** `Drawing/InteractionLayer/*`, `Drawing/GraphDrawer/GraphDrawer3d/*`
- **What happened:** Slate's isolated per-node TS verification (`verification_runner.ts`) configures `moduleResolution: Bundler`, under which `three/package.json` `"exports"` (`"./examples/jsm/*": "./examples/jsm/*"`) rejects extensionless `'three/examples/jsm/controls/OrbitControls'`, while `test/unit/GraphDrawerLifecycle.test.ts` mocks that exact extensionless specifier.
- **Workaround:** Added top-level `"verifyMocks"` shims for `"three/examples/jsm/controls/OrbitControls"` on affected nodes so isolated verification resolves cleanly without changing the compiled `Src/` import specifier expected by Vite and Vitest mocks.

### `F-18` — Top-level `verifyMocks` key placement and Node `EventTarget.dispatchEvent` error swallowing
- **Status:** Resolved
- **Location:** `Drawing/InteractionLayer/*`
- **What happened:**
  1. `parseNode` (`slate_folder.ts`) promotes unknown top-level JSON keys into `node.extra`, so `"verifyMocks"` must live at the top level of the node JSON rather than nested under `"extra": { "verifyMocks": ... }`.
  2. Node WHATWG `EventTarget.dispatchEvent` catches listener exceptions rather than propagating them, causing listener methods (`onClick`, `onPointerDown`, `onPointerMove`) forged before their leaf callees (`getMouseNDC`, `pick`, `getDragPosition`) to mask stub `"Not implemented"` errors during early checks.
- **Resolution:** Placed `verifyMocks` at top level and forged `InteractionLayer` leaf methods before event handler methods.

### `F-19` — Headless `GraphDrawer3d/init` mock requirements and no-DOM test constraint
- **Status:** Resolved (`1` attempt after fix)
- **Location:** `Drawing/GraphDrawer/GraphDrawer3d/init`
- **What happened:** `init()` constructs `THREE.PerspectiveCamera`, `THREE.Scene`, `THREE.WebGLRenderer({ canvas, antialias })`, `THREE.AmbientLight`, `THREE.DirectionalLight`, and `new OrbitControls(this.camera, this.renderer.domElement)`. Without a variadic `"three"` mock (exposing `renderer.domElement`) and explicit contract guidance forbidding `document.createElement('canvas')` in Node verification tests, generated tests threw `ReferenceError: document is not defined`.
- **Resolution:** Supplied variadic `"three"` + `"three/examples/jsm/controls/OrbitControls"` `verifyMocks` and constrained `check` generation to pass `{ canvas: {} as HTMLCanvasElement }`.

### `F-20` — Type-vs-value import collision (`OrbitControls`) and dead branch in `InteractionLayer/dispose`
- **Status:** Resolved (`100%` V8 branch/stmt coverage restored)
- **Location:** `Drawing/GraphDrawer/GraphDrawer3dOptions`, `Drawing/InteractionLayer/InteractionLayer/dispose`
- **What happened:**
  1. `slate_compile` flagged a name collision in `Drawing/GraphDrawer.ts` because `GraphDrawer3dOptions` used `import type { OrbitControls }` while `GraphDrawer3d` used `import { OrbitControls }` from `"three/examples/jsm/controls/OrbitControls"`. Aligned `GraphDrawer3dOptions` to `import { OrbitControls }`.
  2. Initial forged `InteractionLayer.dispose()` inserted `if (!this.domElement) return;`, leaving line 117 (`99.39%` Stmts / `99.13%` Branch) below PGL's `100%` Vitest coverage gate.
- **Resolution:** Tightened `InteractionLayer/dispose` contract to exact listener removals with no `if`-guard (and manual wrapper verification instead of `jest.spyOn`), re-forged (`1` attempt, `5494ms`), and re-compiled.

---

## Wave 4 & Final Migration Telemetry Summary (`42 / 42` Modules)

- **Modules ported & compiled:** **`42 / 42`** (`library: []`, `allowLibraryInOutDir: false`, `+9` in Wave 4: `Drawing/InteractionLayer.ts`, `Drawing/GraphDrawer.ts`, and all `7` barrel `index.ts` files).
- **Total Slate nodes:** **`210`** (`140` forged atomic stubs + `70` class/type/prelude/epilogue structural definitions).
- **Two-Tier split:** **`140 / 140`** atomic functions and methods forged by `qwen/qwen3-coder-next` via OpenRouter (**`0`** frontier-written implementation LOC).
- **Final 6-Gate Verification Results:**
  1. `slate_compile`: **`ok: true`**, **`42 / 42`** files written to `Src/`, `diagnostics: []`.
  2. `slate_verify_ci --require-tests`: **`PASSED 4/4`**, `0` warnings (`[1/4 Schema] PASS` 210 nodes / 0 flows, `[2/4 Stub] PASS` strict typing / JPL-60 <=60 lines / intent+contract, `[3/4 Code] PASS` parity files=42, drift files=42, `[4/4 Test] PASS` covered=140/140, missing=0, testFiles=26).
  3. Strict `tsc --target es2016 --lib ES2016,DOM` on `Src/index.ts`: **`0` errors**.
  4. `npm run test:coverage`: **`24/24` test files (`102/102` tests) PASSED**, **`100%` Stmts / `100%` Branch / `100%` Funcs / `100%` Lines** across all files.
  5. `npm run test:performance`: **`2/2` files (`3/3` tests) PASSED** (`100k-node chain` clusterByDistance in `430ms`).
  6. `npx vite build` + `npx vite build --mode standalone`: **PASSED**, preserving lazy `Build/dwt_1005-C8KXz1aw.mjs` (`57.75 kB`) and `Build/dwt_1005-C-ThS_oR.js` (`39.74 kB`).
  7. `npm run test:examples`: **`19/19` example pages PASSED** (`examples.html` + `1_ZKC_simple.html`..`18_Growing_graph.html`).
