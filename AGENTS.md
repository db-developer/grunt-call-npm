# AGENTS.md

This file contains only what is specific to this project. It extends the base
rules for projects in the `AGENTS.md` of the developer's workspace, which
apply to all Grunt projects; topics are matched by the name of their heading.

- **Working for the project owner:** if the base rules are not in your
  context, stop and say so before you change anything.
- **Contributing from outside:** you do not need the base rules. This file and
  [docs/contributing.md](docs/contributing.md) are sufficient.

## Project

`grunt-call-npm` is a Grunt plugin written in CommonJS JavaScript. It
provides the multi-task `call_npm`, which runs `npm <cmd> <args>` through
`grunt.util.spawn`. Its options are `cmd` (default `help`), `args`,
`dryrun` (if it is not set, the environment variable `DRYRUN` decides),
`exec` (path to a different `npm-cli.js`) and `opts`, which is
passed on to the spawn call (`cwd`, `env`, `quiet` and `stdio`). npm runs
without a shell: the task spawns the Node.js binary with npm's `npm-cli.js`
(`getNpmCli`, `toCommand`), which avoids the deprecation warning DEP0190
(issue #6). Do not reintroduce a `shell` default.

- It is published to npm as `grunt-call-npm`. Consuming projects load it
  with `grunt.loadNpmTasks()`.
- Sources live in `src/`:
  - `src/tasks/tasks.js`: the Grunt entry point. It delegates to `src/lib/`.
  - `src/lib/`: the internal implementation (task registration, options,
    the spawn of npm).
- Tests live in `src/test/lib/`. `src/test/templates/package/` holds the
  empty project in which `src/test/package/` tests the packed plugin
  (`test_package`).
- `.config/grunt/call_npm.js` is a test configuration: the test helper
  `src/test/lib/00.00.constants.js` runs the task with it to get a real
  Grunt task object. Do not change it.
- Rollup bundles `src/lib/index.js` into `build/lib/index.js` (CommonJS,
  not minified, no source map; `fs`, `path` and `util` stay external). The
  task `call_rollup` of `grunt-call-rollup` runs it with
  `.config/rollup/rollup.config.cjs`; the input and output file come from
  `.config/grunt/call_rollup.js`.
- `src/tasks/*.js` is copied into `build/tasks/`; `AI.md`, `CHANGELOG.md`,
  `LICENSE` and `README.md` are copied into `build/`, which also gets a
  `package.json` without `devDependencies` and `scripts`; it keeps
  `peerDependencies`. The copy step copies only what `files` in
  `package.json` lists (a test checks this).
- There are no runtime dependencies: npm comes with the Node.js
  installation of the consuming project. `grunt` (`>=1.3.0`) is a peer
  dependency, open upwards, and also a devDependency.
- The root folder of this repository is an Obsidian vault (see
  [docs/obsidian.md](docs/obsidian.md)). Move and rename its notes through
  Obsidian, so that links stay intact.

## Commands

Node.js 24 or later is required.

- `npx grunt test`: `check_outdated`, ESLint, `clean` (removes `build/`,
  `dist/coverage/`, `src/test/tmp/` and `dist/*.tgz`), `mkdir`, `copy:test`,
  then `nyc_mocha:test_and_coverage` on `src/test/lib/**/*.spec.js`; the
  thresholds apply per file. It is the one test run, with lint and coverage
  (see `docs/grunt.md`, "One test run with lint and coverage").
- `npx grunt build`: ESLint, cleans `build/`, copies, writes
  `build/package.json`, Rollup.
- `npx grunt docs`: ESLint, then jsdoc2md from `src/lib/` to `docs/api.md/`
  and `docs/api.index.md`.
- `npx grunt dist`: `clean:dist` removes `dist/*.tgz`, then `shell:npm_pack`
  runs `npm pack ./build --pack-destination ./dist`. grunt-shell is used
  instead of `call_npm`, because the plugin cannot pack itself with its own
  task. Run `build` first: it creates `dist/`, which `npm pack` does not
  create.
- `npx grunt test_package`: runs `dist`, installs the `.tgz` with the
  current and with the lowest supported `grunt` into
  `src/test/tmp/package/current/` and `.../lowest/` (`shell:current`,
  `shell:lowest`, for the same reason as `shell:npm_pack`), and runs the
  tests in `src/test/package/` there (see `docs/grunt.md`, "Testing"). Run
  `build` first. It needs network access. Run it locally only to find the
  cause of a failure in the CI, or if a change concerns Windows in
  particular. The CI runs it before every merge of a change that can affect
  it, and the release workflow always runs it.

## Testing Guidelines

- Some tests of `execute` run npm for real (`npm help`, `npm config get`), so
  npm must be available.
- The DEP0190 test runs in a fresh Node.js process, because Node.js emits a
  deprecation warning only once per process.

## Knowledge Expansion & Persistent Memory

- The task runs the npm command line and passes `opts` to
  `grunt.util.spawn`, which uses Node.js `child_process.spawn`. Check npm
  commands in the npm documentation (`https://docs.npmjs.com/cli`) and spawn
  options in the Node.js documentation
  (`https://nodejs.org/docs/latest-v24.x/api/`).

## Security & Guardrails

The first three rules repeat base rules on purpose: they apply even if the
base rules are missing.

- Never hardcode, print or log secrets (credentials, API keys, tokens,
  `.env` contents).
- Never run destructive commands (recursive or forced deletes, formatting or
  disk commands), `git push --force`, `git reset --hard` or `git clean`.
- Never commit to `main` or `master`.
- The plugin has no runtime dependencies; report vulnerabilities only if one
  is added.
