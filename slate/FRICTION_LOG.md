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
