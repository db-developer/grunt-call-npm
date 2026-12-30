# Changelog

[\[BOTTOM\]](#001---2024-07-04) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

This file records every change that affects users of the package, including changes to what its documentation says. Changes to files that only concern the repository, updates of devDependencies and pure revisions of the documentation (typos, style, rewording) are not recorded. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with the deviations listed in [docs/design-decisions.md](docs/design-decisions.md); versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased] - \<date\>

### Added

- No additions yet

### Changed

- No changes yet

### Deprecated

- No deprecations yet

### Removed

- No removals yet

### Fixed

- No fixes yet

### Security

- No security fixes yet

## [4.0.3] - \<date\>

### Changed

- The examples in the README use `load-grunt-config-files` instead of
  `load-grunt-config`, which is no longer maintained (#254)
- The README, section "Usage", names `load-grunt-plugin-tasks` as the way to
  load all plugins with one call (#256)
- `README.md`, `AI.md` and `CHANGELOG.md` no longer link to `AGENTS.md`, which
  is no longer part of the repository (#266)

## [4.0.2] - 2026-12-28

### Changed

- The README, section "Versioning", classifies bug fixes that restore
  documented behavior but can make a run fail that succeeded by mistake
  before as a minor change (#224)
- The README, section "Versioning", says from when breaking changes are
  announced as deprecated: the rule applies to breaking changes after 4.0.0;
  the one in 4.0.0 was not announced before (#230)

### Fixed

- With `--stack`, a failed task prints the stack trace of its error. The
  message of the error is now part of Grunt's warning, instead of a line of
  its own in front of `Task "..." failed` (#220)

## [4.0.1] - 2026-12-24

### Changed

- The example in the README, section "Usage", starts with the simplest
  target, `default`, which only names the npm command and runs it
  silently with `quiet: true` of the task level. The target `always` is
  renamed to `not_quiet_at_all`; its own `opts` replaces `opts` of the
  task level, so `quiet: true` does not apply to it (#190)
- The task module loads the options module through its interface,
  `options/index.js`, instead of the module `options/callnpm.js` behind
  it; the behaviour of the task does not change (#192)

## [4.0.0] - 2026-12-24

### Changed

- **Breaking:** the task copies its options, except `opts`, with
  `structuredClone` before it checks them. A function anywhere outside
  `opts`, also under a key the task does not know, makes the task fail
  with a `DataCloneError`; before, a function under an unknown key was
  ignored, and one as `cmd`, `args`, `dryrun` or `exec` failed with a
  `TypeError` that named the option. `opts` keeps its instances, e.g. an
  `AbortSignal`, as before (#178)
- The helper functions of the options and tasks modules moved to the new
  module `utils`, where they are exported and tested on their own, as the
  design decision on exported functions requires. A name that starts with
  `_` now marks a module-private function or constant. The behavior of the
  task does not change (#181)

## [3.1.1] - 2026-12-23

### Changed

- The README says how `DRYRUN` changed the behavior of 3.1.0 for an
  environment that already sets it for another tool: the task runs dry or
  fails; `DRYRUN= grunt call_npm` runs npm. Section "Versioning" classifies
  reading an environment variable that all db-developer Grunt plugins share
  as minor, as 3.1.0 did (#162)
- The README, section "Versioning", states that a breaking change is
  announced as deprecated in a minor release before the major release that
  makes it, and that its issue carries the label `breaking` (#166)

## [3.1.0] - 2026-12-23

### Added

- The environment variable `DRYRUN` switches on a dry run when the option
  `dryrun` is not set: `"true"` or `"false"`; not set or `""` counts as not
  set. The option has priority, so `dryrun: false` runs npm also with
  `DRYRUN=true`. Any other value makes the task fail with
  `TypeError: Invalid value for environment variable 'DRYRUN': expected "true" or "false", got <value>` (#127)

### Changed

- The README states that functions are not supported as option values:
  a Grunt configuration is data, and npm gets `cmd` and `args` as its
  command line, which is made of strings (#137)
- The header of `src/lib/tasks/index.js` and its API page no longer
  describe the module as intended for external use; the modules in
  `src/lib/` are not part of the public interface (#129)
- The internal function `toArgs` is synchronous: it does no asynchronous
  work, returns its result directly and throws errors instead of returning
  a rejected Promise (#132)
- The error message for an invalid option value starts with
  `Invalid value for option '<option>'` instead of `Invalid option '<option>'`:
  the option is valid, its value is not (#126)
- `LICENSE` names the copyright years 2024 - 2026, starting with the first
  year of the project; the API page of `lib/index.js` no longer describes
  the module as available for third-party access (#134)
- `lib/index.js` is no longer minified and no longer contains an inline
  source map: the code in `node_modules` is readable, with its doc comments,
  and the file is smaller (#130)

## [3.0.1] - 2026-12-20

### Changed

- The header of `src/lib/options/index.js` and its API page no longer
  describe the module as intended for external use; the modules in
  `src/lib/` are not part of the public interface (#123)

### Fixed

- If npm fails, the task names the npm command and its exit code
  (`'npm run' failed with exit code 1`), or the signal that ended it, e.g.
  after `opts.timeout`. It only printed `Error` unless the output of npm was
  captured (#118)
- Instances of classes in `opts` reach `child_process::spawn` unchanged, as
  documented. With an `AbortSignal` in `opts.signal`, the task failed with
  `Value of "this" must be of type EventTarget` (#120)

## [3.0.0] - 2026-12-20

### Added

- New option `exec`: the path to the `npm-cli.js` of the npm to run, if it
  is not the npm of the Node.js installation (#87)

### Changed

- **Breaking:** the task checks every option before it starts npm and fails
  with `Invalid option '<option>': expected <valid values>, got <value>`.
  Values that were ignored or passed on before now fail, e.g.
  `dryrun: "true"`, a string or a number in `args`, or an `opts` that is no
  object. The README lists the valid values of every option (#97)
- The package no longer contains `AGENTS.md` and `docs/`: they address
  contributors and coding agents that work on the repository, and the API
  pages document internal modules that the package ships only as a bundle.
  The links from `README.md` lead to the repository (#73)
- `package.json` names the maintainer as `author` and the author of the
  original project `grunt-npm-command` in `contributors`; `homepage` is
  `https://www.slashlib.org/grunt-call-npm` (#76)
- **Breaking:** requires Grunt 1.3.0 or later. `grunt` is declared as a peer
  dependency, open upwards (`>=1.3.0`): your project chooses its version; npm
  installs it if it is missing. Newer versions, also new major versions, are
  allowed but not tested. On Node.js 24, Grunt versions before 1.3.0 report
  `nodeUtil.isError is not a function` instead of the reason, e.g. for a
  target that does not exist (#69, #100)
- `CHANGELOG.md` says what it records and which conventions it follows,
  and the section `[Unreleased]` lists all six kinds of change of Keep a
  Changelog (#47)
- `AI.md` follows the current template: it lists GitHub Copilot and Ollama
  among the AI tools and plugins used (#108)

### Removed

- Removed the field `engineStrict` from `package.json`; npm has ignored it
  since npm 3. `engines.node` stays at `>=24` (#74)

### Fixed

- The README example sets the working directory with `opts.cwd`. It used
  `cwd` directly in the options, which the task ignores (#71)
- If `opts.cwd` does not exist or is not a directory, the task says so
  (`cwd: '<path>' does not exist`) instead of `spawn <path>/node.exe ENOENT`.
  If npm cannot be started, the task fails like any other task, so `--force`
  continues with the next task (#86)
- `null` for `cmd`, and `undefined` or `null` for `opts.cwd`, `opts.env` and
  `opts.stdio`, apply the default. `cmd: null` ran `npm null`, the others made
  the task fail (#97)
- A function in the options no longer ends with a `DataCloneError` if the
  option is unknown or passed on to `child_process::spawn` (#97)

## [2.0.1] - 2026-12-11

### Changed

- Updated the devDependencies `@rollup/plugin-commonjs` 29.1.1,
  `grunt-check-outdated` 2, `grunt-jsdoc2md` 2.0.1 and `grunt-jsonfile` 2 (#28)
- Updated the devDependency `grunt-jsdoc2md` to ^2.1.1 and regenerated the API
  documentation: every page ends with a markdownlint directive and has LF
  line endings (#30)
- Removed stale API pages in `docs/api.md/` whose sources no longer exist: `lib.md`, `options/checkoutdated.md`, `tasks/checkoutdated.md` (#32)
- `grunt test` runs `check_outdated` first, like the other plugins (#26)

### Fixed

- The package contains `AGENTS.md`, `AI.md` and `CHANGELOG.md`, which the
  navigation lines of the README link to (#27)

## [2.0.0] - 2026-12-10

### Changed

- Renamed the default branch from `main` to `master`; the codecov badge
  points to `master`
- Moved the configuration folder from `.conf/` to `.config/`
- `README.md`, `CHANGELOG.md`, `LICENSE` and `AI.md` follow the templates of
  the documentation conventions (order of title, badges and navigation;
  complete navigation lines)
- Removed the dependencies badge: its data source, Libraries.io, was shut
  down (#7)
- `AI.md` describes the CommonJS code base instead of TypeScript
- Removed the unused JSHint configuration (`.jshintrc`)
- **Breaking:** requires Node.js 24 or later (`engines.node` is now `>=24`)
- Updated all devDependencies to their latest versions, among them
  `@babel/core` 8, `grunt-eslint` 27 (ESLint 10), `grunt-nyc-mocha` 2 and
  `mocha` 12
- Added `@eslint/js` and `globals` as devDependencies (required by the ESLint
  configuration since ESLint 10)
- The CI and release workflows run on Node.js 24 with current actions and
  `npx grunt`, as in grunt-nyc-mocha. The release workflow checks that the
  version matches the release tag and is not yet on npm, packs `build/` with
  `grunt dist` and publishes that `.tgz`; it no longer runs the default task
  with `deploy`
- Moved the GitLab CI configuration from `.gitlab-ci.yml` to
  `.gitlab/workflows/ci.yml` and set its image to `node:24-alpine`
- The task function is created by `createTaskFunction` and covered by tests;
  it is no longer excluded from coverage (#8)
- Updated `grunt-jsdoc2md` to 2.0.0 and regenerated the API documentation
  with it; version 1.x wrote no files, so `docs/` was out of date (#11)
- Sorted the main navigation lines in `README.md`, `CHANGELOG.md` and
  `AI.md` alphabetically, `[API]` included (#13)
- ESLint lints the whole code base (`Gruntfile.js`, `.config/`, `src/`), not
  only `src/lib/`, with separate config sections for production code
  (`src/lib/`, `src/tasks/`; Node.js globals only), tests (mocha globals) and
  tool configuration; `ignores` is a global ignore now. Fixed the findings: an
  octal literal and an unused variable in `.config/grunt/`, unused bindings in
  the tests (#2)
- Moved the tests from `src/test/any/` to `src/test/lib/`, as in
  `grunt-nyc-mocha`; `copy:test` copies optional test input files from
  `src/test/templates/` instead of `src/test/template/` (#5)
- Adapted `AGENTS.md` to this plugin and added it to the repository (#5)
- **Breaking:** npm runs without a shell: the task spawns the Node.js binary
  with npm's `npm-cli.js` (found through `npm_execpath` or next to the
  Node.js binary). The default option `shell: true` was removed; do not set
  `opts.shell` any more (#6)
- `grunt dist` packs `build/` directly into `dist/` with
  `npm pack --pack-destination`; removed `.config/grunt/move.js` and the
  devDependency `grunt-move` (#19)
- The test step of the release workflow is named "Run tests (ESLint,
  mocha)"; the test chain does not run `check_outdated`
- `README.md` has the sections "Requirements" (Node.js \>= 24, Grunt 1.x)
  and "Versioning"; the `[BOTTOM]` link points to "Versioning" (#23)

### Fixed

- Spawning npm no longer prints the deprecation warning DEP0190, and
  arguments that contain spaces reach npm unchanged (#6)
- The ESLint target names `Gruntfile.js` instead of `gruntfile.js`, so the
  Gruntfile is linted on case-sensitive file systems (#1)
- ESLint parses the CommonJS sources as `commonjs` instead of `module`:
  `ecmaVersion` and `sourceType` moved from `parserOptions` to
  `languageOptions`, where ESLint's flat config reads them (#3)

## [1.0.0] - 2026-01-20

### Changed

- Complete overhaul of the `grunt-call-npm` plugin
- Rewrote all core modules (`lib/constants.js`, `lib/index.js`, `lib/options/*`, `lib/tasks/*`)
- Converted all asynchronous code to use `async/await` consistently (if possible)
- Replaced Promise chains in `toArgs`, `getPackage`, `readConfig`, `execute`, and `runTask`
- Introduced `structuredClone` in `toArgs` to safely clone optional task options
- Standardized JSDoc comments for all modules and functions
- Headers unified across all source files
- Updated tests to match new async structure; 100% coverage maintained
- Improved documentation links and references for jsdoc2md generation

## [0.0.2] - 2024-07-12

Minor fixes

## [0.0.1] - 2024-07-04

Initial version

[\[TOP\]](#changelog) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-17 21:44" } -->
