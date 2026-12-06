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
  - `npx vite build` + `npx vite build --mode standalone`: **PASSED** (`Build/pgl.js`, `Build/pgl_module.js`, `Build/pgl_standalone.js`, `.d.ts`)
