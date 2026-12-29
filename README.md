# grunt-call-npm

run npm commands (like `install` or `update`) from grunt.

[![npm version](https://img.shields.io/npm/v/grunt-call-npm?color=blue)](https://www.npmjs.com/package/grunt-call-npm)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![jsdoc](https://img.shields.io/static/v1?label=jsdoc&message=%20api%20&color=blue)](https://jsdoc.app/)
[![Built with Grunt](https://cdn.gruntjs.com/builtwith.svg)](https://gruntjs.com/)
![Build & Test](https://github.com/db-developer/grunt-call-npm/actions/workflows/ci.yml/badge.svg)
[![codecov](https://codecov.io/gh/db-developer/grunt-call-npm/branch/master/graph/badge.svg)](https://codecov.io/gh/db-developer/grunt-call-npm)

[\[BOTTOM\]](#versioning) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)

This plugin is a fork of [grunt-npm-command](https://github.com/unindented/grunt-npm-command) (archived repository).  
Reason: <https://nodejs.org/en/blog/vulnerability/april-2024-security-releases-2>

Since the Node.js security release of April 2024, `npm.cmd` on Windows can only be spawned through a
shell, and Node.js deprecates passing separate arguments to a shell (DEP0190).  
This plugin therefore runs npm without a shell: it starts npm's own script `npm-cli.js` with the
Node.js binary, so arguments reach npm unchanged on every platform, and npm invocation stays predictable
inside Grunt-based build pipelines.

## Content

- Usage
  - [Requirements](#requirements)
  - [Getting started guide](#getting-started)
  - [When to use this plugin](#when-to-use-this-plugin)
  - [Usage and examples](#usage)
  - [Option values](#option-values)
  - [Versioning](#versioning)

- Developers
  - [Testing grunt-call-npm](docs/grunt.md#testing)
  - [Code coverage of tests for grunt-call-npm](docs/grunt.md#one-test-run-with-lint-and-coverage)
  - [Build grunt-call-npm from scratch](docs/grunt.md#the-build-bundles-the-entry-module-with-rollup)
  - [NPM integration of grunt-call-npm](docs/grunt.md#tasks)
  - [Frameworks used for testing, building, etc.](docs/frameworks.md)
  - [Design decisions and why the project deviates from common practice](docs/design-decisions.md)
  - [Roadmap: goal, planned releases, known limits and ideas](docs/roadmap.md)
  - [Obsidian vault and its plugins](docs/obsidian.md)
  - [API of package grunt-call-npm](docs/api.index.md)

[Changelog](CHANGELOG.md)

## Requirements

- Node.js \>= 24 (npm comes with the Node.js installation)
- Grunt \>= 1.3.0

Grunt is a peer dependency: your project chooses its version, and npm installs it if it is missing.
The lower bound above is the oldest version this plugin was tested with. Newer versions, also new
major versions, are allowed but not tested; you use them at your own risk.

If Grunt reports `nodeUtil.isError is not a function`, e.g. for a target that does not exist, your
lockfile contains an old version of Grunt's package `grunt-legacy-util`. Run
`npm update grunt-legacy-util` to get at least version 2.0.2, which supports the current Node.js.

npm is not a dependency of this plugin, so its version follows your Node.js installation. If a newer
npm offers an argument that this plugin does not know, pass it with the option [`args`](#usage): its
content is appended unchanged to the npm command line. To run a different npm than the one of your
Node.js installation, set the option [`exec`](#how-npm-is-started).

## Getting started

This guide assumes that you are already familiar with the use of
[npm](https://npmjs.com "Homepage of npm") and
[grunt](https://gruntjs.com "Homepage of grunt").

This plugin is intended for users who already work with Grunt-based build processes.
It does not aim to abstract npm itself, but to integrate npm commands cleanly into
existing Grunt workflows.

The plugin can be installed using the following command:

```bash
npm install grunt-call-npm --save-dev
```

Once installed, the plugin can be loaded from within your Gruntfile:

```javascript
grunt.loadNpmTasks("grunt-call-npm");
```

Set up the task configuration as described below (see usage) and run the task:

```bash
grunt call_npm
```

Of course, the task can be integrated into any more complex build process.

## When to use this plugin

Use this plugin if your Grunt build needs to trigger npm commands as part of a reproducible workflow, for example:

- installing or updating dependencies in sub-packages
- preparing fixtures or test environments during a build
- synchronizing npm-based steps with other Grunt tasks

If you only need to run an occasional shell command, a generic `exec` task may be sufficient.
This plugin is useful when npm invocation is a first-class part of your build logic.

## Usage

The following examples assume that the package
[`load-grunt-config-files`](https://www.npmjs.com/package/load-grunt-config-files) loads the
configuration. It does not load plugins: your Gruntfile still needs
`grunt.loadNpmTasks("grunt-call-npm")`, or the package
[`load-grunt-plugin-tasks`](https://www.npmjs.com/package/load-grunt-plugin-tasks), which loads
all Grunt plugins of your project with one call.

Alternatively, the configuration can be integrated directly into the `Gruntfile.js`.

```javascript
// file call_npm.js
module.exports = function ( grunt, options ) {
  return {
    options: {
      opts: {                     // options passed to Node.js 'child_process::spawn'
        quiet: true               // will execute 'npm help' silently
                                  // default: false
        // ...                    // any other option supported by 'child_process::spawn'
      }
    },
    default: {                    // target 'default' of Grunt multitask 'call_npm'
      options: {
        cmd:    "help"            // will run 'npm help'
      }
    },
    not_quiet_at_all: {           // target 'not_quiet_at_all' of Grunt multitask 'call_npm'
      options: {
        cmd:    "help",           // will run 'npm help'
        args:   [],               // arguments appended to 'npm help'
                                  // passed on unchanged, also arguments of newer npm versions
        dryrun: true,             // prints the command without executing it
        // exec: "/path/to/npm/bin/npm-cli.js", // runs a different npm (see "How npm is started")
        opts: {                   // replaces the 'opts' of the task level (see below)
          cwd:  "./path/to/pkg"   // working directory of the npm command
        }                         // default: process.cwd()
      }
    }
  };
};
```

The target `default` runs `npm help` silently, as the comment on `quiet` says. The target
`not_quiet_at_all` does not, although it runs the same command.
Grunt merges the options of the task level and of a target only at the top level. A target that
sets `opts` replaces the whole `opts` of the task level: in the example above, `quiet: true` does
not apply to the target `not_quiet_at_all`. Repeat the properties the target needs.

The task fails if `opts.cwd` does not exist or is not a directory, e.g. with
`cwd: './path/to/pkg' does not exist`. A dry run does not check the directory.

If npm fails, the task names the npm command and the exit code, also with `quiet: true`, e.g.
`'npm run' failed with exit code 1`. If `opts.timeout` ends npm, it names the signal:
`'npm run' was ended by signal SIGTERM`. The message does not contain `args`; `grunt --verbose` shows
the whole command line. To see where an error occurred, run the task with the Grunt option `--stack`: it
prints the stack trace of the error.

For `npm <command>` and supported command-line arguments, see the
[npm documentation](https://docs.npmjs.com/).

### Option values

The task checks every option before it starts npm. An option that is not set, `undefined` or `null`
gets its default (`null` resets a value set on the task level for one target). Any other invalid value
makes the task fail with `Invalid value for option '<option>': expected <valid values>, got <value>`.
Strings are not converted: `"false"` is not `false`.

| Option | Valid values | Default | Result |
| --- | --- | --- | --- |
| `cmd` | a non-empty string | `"help"` | the npm command |
| `args` | an array of strings | `[ ]` | appended to the command unchanged, also an empty string |
| `dryrun` | `true`, `false` | `DRYRUN`, else `false` | `true`: only print the command line, see [Dry run](#dry-run) |
| `exec` | a non-empty string | the task searches for npm | path to the `npm-cli.js` to run, see [How npm is started](#how-npm-is-started) |
| `opts` | an object | `{ }` | its properties below |
| `opts.cwd` | a non-empty string | `process.cwd()` | working directory of npm |
| `opts.env` | an object | `process.env` | replaces the environment of npm |
| `opts.quiet` | `true`, `false` | `false` | `true`: no output of npm, whatever `opts.stdio` says |
| `opts.stdio` | a non-empty string, an array | `"inherit"` | the [`stdio` option](https://nodejs.org/docs/latest-v24.x/api/child_process.html#optionsstdio) of Node.js |
| any of the above | any other value | – | the task fails |

Options the plugin does not know are ignored. The properties of `opts` are an exception: those not
listed above, e.g. `timeout`, are passed on to `child_process::spawn` unchanged. Node.js checks them, as
well as the values in `opts.env` and the content of `opts.stdio`. Set an instance of a class, e.g. an
`AbortSignal` in `opts.signal`, directly: if a template such as `"<%= my.signal %>"` refers to it, Grunt
passes on a copy that Node.js rejects.

Functions are not supported as option values, neither as an option nor inside one. A Grunt
configuration is data: a configuration in a `*.json` file cannot hold a function, and no option of
this task needs one. npm gets `cmd` and `args` as its command line, which is made of strings, and no
option of `child_process::spawn` in `opts` takes a function.

A function anywhere in the options outside `opts`, also under a key the task does not know, makes the
task fail before it does any work: the task copies its options with `structuredClone`, which rejects a
function with a `DataCloneError`. `opts` is not copied, so that its instances reach Node.js: a function
as `opts` or as one of the properties listed above fails with the message for invalid values, under
any other property of `opts` Node.js decides.

Every entry of `args` is a string, also a number: write `[ "--depth", "5" ]`, not `[ "--depth", 5 ]`.

A value from outside, e.g. from another environment variable than `DRYRUN`, is always a string. The
task rejects a string instead of guessing its meaning, and `Boolean( "false" )` is `true`. Convert the
value to a boolean yourself:

```javascript
options: { dryrun: process.env.CALL_NPM_DRYRUN === "true" }   // only "true" turns the dry run on
```

### Dry run

A dry run only prints the command line; npm is not started. The first of these that is set applies:

1. the option `dryrun`,
2. the environment variable `DRYRUN`,
3. the default `false`.

| Value of the option `dryrun` | Result |
| --- | --- |
| `true` | dry run |
| `false` | npm runs, also if `DRYRUN` is `"true"` |
| not set, `undefined`, `null` | `DRYRUN` decides |
| any other value (also `"true"` and `"false"`) | the task fails |

| Value of the environment variable `DRYRUN` | Result |
| --- | --- |
| `"true"` | dry run |
| `"false"` | npm runs |
| not set, `""` | the default `false`: npm runs |
| any other value (`"1"`, `"yes"`, `"TRUE"`) | the task fails with `Invalid value for environment variable 'DRYRUN': expected "true" or "false", got <value>` |

`DRYRUN` is read only if the option is not set. The variable is meant for all db-developer Grunt
plugins with a `dryrun` option, so that one variable sends all of them into a dry run without a change
to the Gruntfile:

```bash
DRYRUN=true grunt call_npm
```

A target that must always run sets the option, which wins over the variable:

```javascript
always: { options: { cmd: "config", args: [ "get", "prefix" ], dryrun: false }}   // runs npm, also with DRYRUN=true
```

The task reads `DRYRUN` since version 3.1.0. If your environment already sets `DRYRUN` for another
tool, the task now runs dry (`"true"`) or fails (any value but `"true"`, `"false"` and `""`). Set the
option `dryrun` in the targets, or empty the variable for the Grunt run, which counts as not set:

```bash
DRYRUN= grunt call_npm
```

### How npm is started

The task spawns the Node.js binary with npm's script `npm-cli.js` and no shell. It looks for the
script in this order:

1. the option `exec`, if it is set
2. the environment variable `npm_execpath`, if it names `npm-cli.js` (npm sets it when it runs Grunt)
3. next to the Node.js binary: `node_modules/npm/bin/npm-cli.js` on Windows,
   `../lib/node_modules/npm/bin/npm-cli.js` on Linux and macOS

If the script is not found, the task spawns `npm` itself without a shell on Linux and macOS, and fails
with an error that names the checked paths on Windows.

Use `exec` to run a different npm, e.g. one installed as a `devDependency`. The package npm does not
export the path of its script, so resolve its `package.json`:

```javascript
const path   = require( "path" );
const npmdir = path.dirname( require.resolve( "npm/package.json" ));
// ...
options: { exec: path.join( npmdir, "bin", "npm-cli.js" )}
```

The path is passed on unchanged; a relative path refers to `opts.cwd`. `exec` names a script that the Node.js binary can run, not `npm.cmd` or the shell script `npm`.

Do not set `opts.shell`. It is passed on to `child_process::spawn` unchanged: with a shell, Node.js
only concatenates the arguments (deprecation warning DEP0190), and a Node.js path that contains spaces,
such as `C:\Program Files\nodejs\node.exe`, breaks.

## Versioning

`grunt-call-npm` follows [Semantic Versioning](https://semver.org/).

The public interface of the plugin is:

- the task name `call_npm` and its registration with
  `grunt.loadNpmTasks( "grunt-call-npm" )`
- the task options documented in section [usage](#usage) (`cmd`, `args`,
  `dryrun`, `exec` and `opts`), together with their defaults, and the
  environment variable `DRYRUN` (see [Dry run](#dry-run))
- the documented behavior: the task runs `npm <cmd> <args>` without a shell
  as described in [How npm is started](#how-npm-is-started), passes `opts`
  on to `child_process::spawn`, and fails if npm cannot be started or exits
  with a code other than 0
- the supported Node.js version (`engines` in `package.json`) and the
  lowest supported version of Grunt (`peerDependencies` in
  `package.json`), see [Requirements](#requirements)

Not part of the public interface:

- the modules in `src/lib/` and the API documentation generated from them
- the output of npm and the log messages of the task
- npm itself: its commands and arguments come with the npm version of the
  Node.js installation

Changes are classified as follows:

- **Major:** removing or renaming the task or an option; changing a
  documented default; changing how npm is started in a way that breaks
  existing configurations; making the task fail where it succeeded before,
  or the other way round, except for a shared environment variable or a
  bug fix (see Minor); raising the minimum Node.js or Grunt version (the
  lower bound of the peer dependency).
- **Minor:** new options, additional accepted values for an option;
  marking an option as deprecated without removing it; reading an
  environment variable that all db-developer Grunt plugins share, such as
  `DRYRUN` (see [Dry run](#dry-run)), although an environment that already
  sets it for another purpose has to change it; bug fixes that restore
  documented behavior but can make a run fail that succeeded by mistake
  before; the CHANGELOG names them.
- **Patch:** bug fixes that restore documented behavior, unless they can
  make a passing run fail (see Minor); documentation; internal changes in
  `src/lib/` and changes to build and tests that leave the public
  interface unchanged; updates of `devDependencies`.
- In doubt, a change is major.

Breaking changes are announced: before a major release removes or changes a
part of the public interface, a minor release marks it as deprecated, in
this README and in the section "Deprecated" of the [CHANGELOG](CHANGELOG.md).
Issues for a breaking change carry the label `breaking`. This applies to
breaking changes after version 4.0.0; the one in 4.0.0 was not announced
before.

[\[TOP\]](#grunt-call-npm) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)
