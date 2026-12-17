# Contributing to Plebeian Graph Library (PGL)

First off, thank you for considering contributing to PGL! It's people like you that make the open source community such a great place. Here are some guidelines to help you get started.

## How to Contribute
### Reporting Issues

If you find a bug or have a suggestion for a new feature or enhancement, I would love to hear about it! Before you submit an issue, please check to make sure it hasn't already been reported. Here's how you can report an issue:

- Go to the Issues section of our GitHub repository.
- Click on 'New Issue'.
- Write a clear title and a detailed description. For bugs, it's helpful to include:
    * Steps to reproduce
    * Expected and actual behavior
    * Screenshots or error messages
    * Your environment (browser, OS, etc.)

### Submitting Changes

Use GitHub issues as the backlog: triage the relevant issue, establish its scope
and acceptance criteria, then complete and verify the work. Once finished, record
the delivered behavior and verification results in [features.md](features.md),
with a link to the issue and any compatibility notes. Keep unfinished work in
GitHub issues rather than the completed-work log.

Changes are accepted via Pull Requests (PRs) on GitHub. Here’s how you make a PR:

1. Fork the PGL repository.
1. Clone your fork to your local machine.
1. Create a new branch.
1. Make your changes. Please keep your code as clean and well-organized as possible.
1. Test your changes.
1. Commit your changes. Write a clear, descriptive commit message.
1. Push your changes to your fork on GitHub.
1. From your fork, make a Pull Request to the PGL main branch.
1. In your pull request, describe what your changes do and mention any relevant issue numbers.

Please adhere to the coding conventions used throughout the project (indentation, accurate comments, etc.).

### Seeking Support

If you need help or have any questions about contributing, please open an issue in the GitHub Issues. I'd be happy to help!

### Improving Documentation

Good documentation is as important as the code itself. If you find errors, typos, or areas that need enhancement, feel free to create a pull request.

## Code of Conduct

Please follow Code of Conduct in all your interactions with the project.

## Pull Request Process

1. Edit runtime library behavior in `slate/nodes/` and `slate/flows/` (never hand-edit generated files in `Src/`), compile with `slate compile` (`slate_compile`), and verify with `slate verify --require-tests` (`slate_verify_ci`).
2. Update `README.md`, `CHANGELOG.md`, and `Examples/examples.html` when public interfaces, validation contracts, or versions change (following SemVer).
3. Run `npm run verify` and `npm run test:mutation` locally, and add a completed entry to `features.md` linking the GitHub issue and exact verification results.
4. The Pull Request will be merged once it is approved and passes CI checks.


## Slate-first source architecture

PGL uses Slate (`slate/`, pinned to `slateToolVersion: "0.2.0"` in `slate/slate.json`) as the canonical source of truth for all library TypeScript modules under `Src/` (`slate/slate.json` keeps `"library": []` and `"allowLibraryInOutDir": false`):

- **Grasshopper Two-Tier workflow:** Define typed atomic stubs (`intent`, `contract`, `cases`), `kind: "class"` frames, `kind: "type"` definitions, and locked preludes/epilogues under `slate/nodes/`, and wire multi-step compositions (including `async` flows and `branch`/`foreach`/`repeat` regions) as First-Class Flows under `slate/flows/`. Forge atomic function and method bodies via Slate (`slate forge` with Best-of-2 + Jev `typesafe/jev-1.14` reviewer), compile deterministically into `Src/` via `slate compile`, and rebuild `Build/`.
- **Local parity gate:** Run `slate verify --require-tests` to verify all 4 pillars (`Schema`, `Stub` JPL-60 `<= 60` lines & strict typing, `Code` parity/drift across all 42 `Src/` modules, and `Test` coverage).
- **CI vs. local scope:** GitHub Actions (`.github/workflows/ci.yml`) runs `build-and-test` and `mutation`; Slate 4-pillar verification runs locally until the Slate CLI is installable in CI runners.

### Installing and running Slate

`npm ci` installs PGL's test and build toolchain; Slate itself lives separately in [range-et/slate](https://github.com/range-et/slate) (`slateToolVersion` `0.2.0`, commit `fc460af` or later). Clone and compile its extension/CLI once:

```sh
git clone https://github.com/range-et/slate.git "$SLATE_DIR"
cd "$SLATE_DIR/vscode-extension"
npm ci && npm run compile
```

You can register `"$SLATE_DIR/vscode-extension/out/mcp/slate_mcp_server.js"` as an MCP server for your workspace or invoke the unified Slate CLI (`"$SLATE_DIR/scripts/slate-cli.mjs"`) directly from the PGL repository root (`OPENROUTER_API_KEY` must be set when forging stubs via OpenRouter):

```sh
# 0. Check local Slate version against slate/slate.json and the master manifest
node "$SLATE_DIR/scripts/slate-cli.mjs" check-updates --workspace . --trust-workspace

# 1. Forge pending/modified stubs (Best-of-2 + Jev reviewer)
node "$SLATE_DIR/scripts/slate-cli.mjs" forge --workspace . --trust-workspace \
  --approve-llm-pairing "https://openrouter.ai/api/v1|env:OPENROUTER_API_KEY" \
  --approve-llm-pairing "https://openrouter.ai/api/alpha/decisions|env:OPENROUTER_API_KEY" \
  --args '{"all": true}'

# 2. Compile slate/nodes/ and slate/flows/ deterministically into Src/ (then run npm run build if updating Build/)
node "$SLATE_DIR/scripts/slate-cli.mjs" compile --workspace . --trust-workspace

# 3. Verify Schema, Stub, Code parity/drift, and Test coverage
node "$SLATE_DIR/scripts/slate-cli.mjs" verify --workspace . --require-tests

# 4. Audit composition health for glue atoms to lift into Flows
node "$SLATE_DIR/scripts/slate-cli.mjs" audit-composition --workspace . --trust-workspace
```

## Automated verification

Use current Node 22 LTS (22.18 or newer, as in CI) or Node 24.11+ and
`npm ci`. The mutation toolchain requires these versions; `.nvmrc` selects Node 22. Before submitting a change, run:

```sh
npm run verify
npm run test:mutation
```

`verify` runs strict TypeScript checks, unit/property/snapshot tests, coverage,
performance regressions, both library builds, the browser image comparison and
a browser walkthrough of every numbered example plus the index.
CI runs these checks plus the full-library mutation audit. `npm test` retains its
existing visual-test behavior and requires a build first.

### Coverage policy

Every executable TypeScript source file must have **100% statements, branches,
functions and lines**, enforced per file by `vitest.config.ts`. Newly added source
files are included automatically. Only shader text and static sample datasets are
excluded; barrel modules and type-only files contain no executable statements.
The WebGL image test separately checks rendering integration. It is not a claim
of exhaustive GPU/shader branch coverage.

Do not add ignore pragmas, remove meaningful behavior or lower thresholds to make
coverage green. Test real boundary cases and invalid inputs; simplify branches
only when invariants make them unreachable. Browser-facing tests use real Three.js
geometry and raycasting where possible, with renderer mocks for lifecycle tests.
The existing browser check exercises a real software WebGL renderer.

### Mutation and property tests

Stryker mutates the entire library, with the same shader/data exclusions. The
mutation score must be at least **80%**. Coverage and mutation scores measure
different things: running a line does not prove its result was asserted. Inspect
survivors; some mutations preserve behavior and others expose missing assertions.
A separate report-integrity check rejects surviving mutants that ran zero tests.
Stryker 10.1.1 supports Vitest 5's nested test-name separator; the older runner
silently skipped nested tests during mutation runs. `vitest.related` is disabled
to avoid a second file filter; Stryker selects tests using per-test coverage.

Property tests run 150 generated cases each with a fixed seed, including in
mutation workers. Oracles include Floyd–Warshall shortest paths, exhaustive
Euclidean radius searches, direct octree force summation, transitive clustering,
edge-count conservation and graph-edit state transitions. To explore more inputs:

```sh
FC_SEED=42 FC_NUM_RUNS=1000 npm run test:property
```

fast-check prints the seed, shrinking path and minimal counterexample on failure.
Replay only that test using the reported values:

```sh
FC_SEED=42 FC_PATH='0:1' npm run test:property -- -t 'failing test name'
```

Replace the example seed/path with the failure output. Preserve useful
counterexamples as regression tests. Invalid seed/run-count settings fail early.

Performance tests run separately via `npm run test:performance`. Coverage and
mutation instrumentation changes execution speed, so the timing and large-scale
regressions are excluded from instrumented runs, but still run in CI and `verify`.

### Reports and baselines

Coverage reports are in `coverage/`; mutation reports are in `reports/mutation/`.
CI uploads both. For an intentional output change, use
`npm run test:unit -- test/regression --update` and review every snapshot diff.
For an intentional rendering change, rebuild, run
`UPDATE_REFERENCE=1 npm run test:visual`, and inspect the reference image.
CI never requests baseline updates.

Passing these gates provides evidence for the tested contracts, not a proof that
all inputs are correct. Review behavioral changes and baseline updates.

### Example browser walkthrough

`npm run test:examples` starts an isolated local server and opens every numbered
HTML demo in headless Chrome using software WebGL. Build first. The suite discovers
new numbered examples automatically and checks index links, runtime/resource/shader
errors, draw calls, finite geometry and nonblank canvas screenshots. It exercises
activation, node/edge clicks and hover transitions, neighbour highlights, dragging,
pause/resume/speed controls, live simulations and growth through all 144 torus nodes.
It also checks that the custom layout retains two independent axes.

The test server injects renderer/callback observation into the served pages; source
examples and the built library still provide all behavior. A seeded `Math.random`
makes the generated demos reproducible (`EXAMPLES_SEED=42` by default). To explore a
different graph sample, use `EXAMPLES_SEED=123 npm run test:examples`. Screenshots
and per-page results are saved to `reports/examples/` and uploaded by CI. These
screenshots are review artifacts; only `test:visual` uses a pixel-diff baseline.

## Release process

Release preparation (updating notes, bumping version, auditing builds, verifying) may run on a release branch or PR, but **tagging and publishing to npm require explicit maintainer authorization**.

### Pre-release go/no-go checklist

1. Roll up in-scope vs. deferred backlog issues and verify `git status` is clean.
2. Promote `[Unreleased]` in `CHANGELOG.md` to the target SemVer heading, including validation/migration notes for any newly rejected inputs, and update `README.md` (consumer runtime vs. dev toolchain requirements) plus `Examples/examples.html`.
3. Bump `package.json` and `package-lock.json`, run `npm run build`, verify TypeDoc builds cleanly (`npm run document`), and inspect `npm pack --dry-run` to confirm only `Build/`, `Examples/` (excluding `pkustk05.json`), and root docs ship (`slate/`, `test/`, `Src/`, `coverage/`, and `reports/` must not leak).
4. Install the generated `.tgz` into a clean external project and smoke-test ESM `import`, CJS `require`, TypeScript `.d.ts` type-checking, and lazy `SampleData.LoadDwt1005()` chunk resolution.
5. Pass `slate_verify_ci --require-tests`, `npm run verify`, and `npm run test:mutation` (>= 80% score) on the exact release commit, record the results in `features.md`, and verify PR approval and green CI.

### Authorized publish steps

Once merged to `main` and explicitly authorized:

```sh
git pull origin main
git tag vX.Y.Z
git push origin vX.Y.Z
npm publish        # requires npm authentication / 2FA
```

Then create the GitHub Release from the `[X.Y.Z]` section of `CHANGELOG.md` and run `npm run deploy:public` if refreshing the published docs/examples bundle.
