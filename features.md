# Completed features and fixes

Record completed, verified issue-driven work here. The backlog lives in
[GitHub issues](https://github.com/range-et/PGL/issues).

Each entry should include the completion date, linked issue, delivered behavior,
verification results, and relevant compatibility notes or remaining limitations.

## 2026-12-06 — Clean-room Slate Two-Tier migration of PGL (`Src/` 42/42 modules)

- **Issue:** [range-et/PGL#11](https://github.com/range-et/PGL/issues/11)
- **Branch:** `feat/slate-migration`
- **Delivered behavior:**
  - Migrated all `42 / 42` TypeScript source modules under `Src/` to Slate v3 (`slate/`), reducing `slate/slate.json` `"library"` to `[]` with `"allowLibraryInOutDir": false`.
  - Authored `210` Slate nodes (`140` typed atomic function/method stubs forged cleanly via `qwen/qwen3-coder-next` plus `70` `class`, `type`, `prelude`, and `epilogue` structural nodes) with `0` frontier-written implementation LOC.
  - Preserved ES2016 compatibility (`--target es2016 --lib ES2016,DOM`), Three.js/WebGL drawing, `InteractionLayer`, `GraphDrawer3d`, shader strings, sample datasets, dynamic `await import("./dwt_1005")` code-splitting, and all public exports through `Src/index.ts`.
  - Recorded migration friction findings and telemetry in `slate/FRICTION_LOG.md` (`F-01`–`F-20`).
- **Verification results (all gates run after final `slate_compile`):**
  - `slate_compile`: `ok: true`, `42 / 42` modules compiled to `Src/`, `0` diagnostics.
  - `slate_verify_ci --require-tests`: **4/4 pillars PASSED**, `0` warnings (`210` nodes, `0` flows, `parity files=42, drift files=42`, `covered=140/140, missing=0, testFiles=26`).
  - Strict `tsc --noEmit --skipLibCheck --strict --esModuleInterop --target es2016 --lib ES2016,DOM --module commonjs --moduleResolution node Src/index.ts`: exited `0` (`0` errors).
  - `npm run test:coverage`: **`24/24` test files (`102/102` tests) passed**, **`100%` Statements / `100%` Branch / `100%` Funcs / `100%` Lines** across all files.
  - `npm run test:performance`: **`2/2` files (`3/3` tests) passed** (`100k-node chain` clusterByDistance in `430ms`).
  - `npx vite build` & `npx vite build --mode standalone`: **passed**, producing `Build/pgl_module.js`, `Build/pgl.js`, `Build/pgl_standalone.js`, `.d.ts` declarations, and lazy `dwt_1005` chunks (`Build/dwt_1005-C8KXz1aw.mjs`, `Build/dwt_1005-C-ThS_oR.js`).
  - `npm run test:examples`: **`19/19` browser/WebGL example pages passed** (`examples.html` and `1_ZKC_simple.html`–`18_Growing_graph.html`).
- **Compatibility & workflow notes:**
  - Public API exports, `tsconfig.json`, `package.json`, `vitest.config.ts`, `vite.config.ts`, and `test/*` remain unmodified.
  - `slate/` is now the canonical source of truth; edits to runtime behavior must target `slate/nodes/` and recompile `Src/` via `slate_compile`.
  - No remaining open blockers or unfinished modules; isolated Three.js example controls (`OrbitControls`) verification uses node-level `verifyMocks` due to `three` exports map constraints under Slate's `Bundler` TypeScript check while keeping compiled `Src/` compatible with Vitest and Vite.

## 2026-12-06 — Slate-first contribution rules, PR checklist, and release runbook

- **Issue:** [range-et/PGL#18](https://github.com/range-et/PGL/issues/18)
- **Branch:** `feat/slate-migration`
- **Delivered behavior:**
  - Updated `CONTRIBUTING.md` with a `Slate-first source architecture` section explaining canonical `slate/nodes/` ownership, `slate_compile` → `Src/`, Two-Tier stub/forge rules, `slate_verify_ci --require-tests`, and the local-vs-CI Slate verification boundary.
  - Replaced legacy container/Docker wording in `CONTRIBUTING.md` (`Pull Request Process`) and added a `Release process` section containing the pre-release go/no-go checklist and authorized tagging/publish sequence.
  - Updated `AGENTS.md` to enforce the Slate-first workflow alongside `CONTRIBUTING.md`.
- **Verification results:**
  - Confirmed all referenced docs anchors and scripts align with `package.json`, `slate/slate.json`, and `.github/workflows/ci.yml`; verified TypeDoc generation (`npx typedoc --options typedoc.json --skipErrorChecking`) completes with `0` errors and `0` PGL documentation link warnings.

## 2026-12-06 — Version `3.1.0` release preparation, tarball audit, and verification rollup

- **Issues:** [range-et/PGL#10](https://github.com/range-et/PGL/issues/10) ([range-et/PGL#13](https://github.com/range-et/PGL/issues/13), [range-et/PGL#14](https://github.com/range-et/PGL/issues/14), [range-et/PGL#15](https://github.com/range-et/PGL/issues/15), [range-et/PGL#16](https://github.com/range-et/PGL/issues/16), [range-et/PGL#17](https://github.com/range-et/PGL/issues/17))
- **Branch:** `feat/slate-migration` (bundled into PR `#12`; `#7`, `#8`, and `#9` explicitly deferred past `3.1.0`)
- **Delivered behavior:**
  - Promoted `CHANGELOG.md` `[Unreleased]` to `[3.1.0] - 2026-12-06` and added `Validation and migration notes` detailing every newly enforced `RangeError` / parser boundary across `GeometryHelpers`, `Drawing`, `KDTree`, `MatrixHelpers`, `ErdosRenyiModel`, `KamadaKawai3D`, `StressSGD3D`, and `DataLoader`.
  - Updated `README.md` with `What's new in 3.1` and explicit **Consumer runtime requirements** (`three >= 0.170.0` peer dependency, `gl-matrix ^3.4.3`, WebGL browser/bundler or `Build/pgl_standalone.js`) vs. **Development toolchain requirements** (Node 22 LTS `>=22.18` or `24.11+` per `.nvmrc`).
  - Updated `Examples/examples.html` notice badge and bumped `package.json` and `package-lock.json` to `3.1.0`.
- **Verification results & compatibility notes:**
  - `Build/` rebuilt (`npx vite build` + `npx vite build --mode standalone`); `npm pack` produced `plebeiangraphlibrary-3.1.0.tgz` (`83` files, `1.1 MB` packed / `5.1 MB` unpacked) excluding `slate/`, `test/`, `Src/`, `coverage/`, `reports/`, and `Examples/data/pkustk05.json`.
  - Clean external consumer smoke test (`three` + `plebeiangraphlibrary-3.1.0.tgz`): passed ESM `import` (`ZKC=34`, lazy `LoadDwt1005()` `DWT=1005`, `GenerateErdosReyni_n_p(-1, 0.5)` throws `RangeError`), CJS `require` (`manual=2`, `ZKC=34`), and strict `tsc --noEmit` against `Build/index.d.ts` (`0` errors).
  - Local gates: `slate_verify_ci --require-tests` **4/4 PASS** (`0` warnings, `210` nodes, `covered=140/140`); strict `tsc` on `Src/index.ts` + `test/unit/Drawing.test.ts` exited `0`; `npm run test:coverage` **`24/24` files (`102/102` tests) at `100%`**; `npm run test:performance` **`2/2` files (`3/3` tests)**; `npm run test:examples` **`19/19` passed**; `npx typedoc --options typedoc.json --skipErrorChecking` **`0` errors**.
  - **Linux Node 22 CI baseline (run `47681449375`):** `npm run typecheck`, `npm run test:visual` (`Differing pixels: 0`), and `npm run test:mutation` (**`81.50%`** mutation score: `2076` killed, `65` timeout, `486` survived, `0` no-cov, `0` zero-test survivors) passed on the code commit prior to these docs/version-bump updates (to be re-confirmed by CI on the final PR commit). Locally on Windows Node `v26.13.0` / Puppeteer `25.13.0`, `test/test_1.js` hits a `Uint8Array` `.readUInt32BE` error in `pngjs` and `tsc --noEmit` without Node 22 CI's `@types/node` hits pre-existing `test/` & `vite.config.ts` errors (`Src/` has `0` errors); `test/*` was kept unmodified.
  - **Remaining gate:** Merge to `main`, `git tag v3.1.0`, and `npm publish` remain intentionally deferred until explicitly authorized by the user.
