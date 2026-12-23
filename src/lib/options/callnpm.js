/**
 *  src/lib/options/callnpm.js: grunt-call-npm
 *
 *  Provides default options and arguments for executing npm commands
 *  from Grunt tasks.
 *
 *  @module grunt-call-npm/options/callnpm
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #6 DEP0190: shell: true with separate args when spawning npm
 *  - #71 bug: the README example sets cwd where the task ignores it
 *  - #87 feat: option exec to run a different npm
 *  - #72 docs: doc comments contain remains of other projects
 *  - #97 feat!: validate the task options
 *  - #118 bug: the task does not name the command and the exit code if npm fails
 *  - #120 bug: an AbortSignal in opts.signal does not reach spawn unchanged
 *  - #132 fix: toArgs is async without asynchronous work
 *  - #126 fix: the error message for invalid option values names the value
 *  - #127 feat: switch on dryrun with the environment variable DRYRUN
 *  - #134 test: unify the file headers of the test files
 *  - #153 docs: list the issues in the file headers of the modules
 *  - #159 docs: getOptions declares the property env as string
 *  - #170 docs: doc comments refer to a document outside the repository
 *  - #178 feat!: copy the task options with structuredClone, except opts
 *  - #181 refactor: helper functions of the options and tasks modules are not exported, against design-decisions.md
 *
 *  © 2024 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const fs        = require( "fs"   );
const path      = require( "path" );
const util      = require( "util" );

const utils     = require( "../utils" );

/**
 *  String table initializer
 *  @ignore
 */
function _init_STRINGS() {
  const errormsg  = `callnpm.js - Function 'toArgs': missing parameter`;

  return {
    ERROR_MSG_MISSING_GRUNT:          `${ errormsg } 'grunt'.`,
    ERROR_MSG_MISSING_OPTIONS:        `${ errormsg } 'options'.`,
    ERROR_MSG_MISSING_TASK:           `${ errormsg } 'task'.`,
    ERROR_MSG_NPMCLI_NOT_FOUND:       `callnpm.js - Function 'getNpmCli': npm-cli.js not found, checked:`,
    ERROR_MSG_INVALID_DRYRUN_ENV:     `Invalid value for environment variable 'DRYRUN': expected "true" or "false", got`,
    INHERIT:                          "inherit",
    HELP:                             "help",
    NPM:                              "npm",
    NPMCLI:                           "npm-cli.js",
    WIN32:                            "win32"
  };
}

/**
 *  String table
 *  @ignore
 */
const _STRINGS = _init_STRINGS();

/**
 *  Values of the environment variable `DRYRUN` and their meaning (#127).
 *  @ignore
 */
const _DRYRUN_ENV = { "true": true, "false": false };

/**
 *  Returns the default arguments for call_npm task.
 *
 *  @function module:grunt-call-npm/options/callnpm.getArguments
 *  @returns {Object} Default arguments { cmd, args, dryrun }
 */
module.exports.getArguments = function getArguments() {
  return {
    cmd:      _STRINGS.HELP,
    args:     [],               // default arguments passed to 'npm <command> args'
    dryrun:   false             // dry run - do nothing just print cmd line
  };
}

/**
 *  Determines whether the task runs as a dry run (#127). The first of
 *  these that is set applies:
 *
 *  1. the option `dryrun`: `true` or `false`; `null` and `undefined`
 *     count as not set;
 *  2. the environment variable `DRYRUN`: `"true"` or `"false"`; not set
 *     or `""` counts as not set;
 *  3. the default `false`.
 *
 *  `DRYRUN` is read only if the option is not set.
 *
 *  @function module:grunt-call-npm/options/callnpm.getDryrun
 *  @param   {boolean|null} [value]  The value of the option `dryrun`
 *  @returns {boolean}               `true` for a dry run
 *  @throws  {TypeError}             If `value` is neither `true`, `false`,
 *                                   `null` nor `undefined`, or if the option
 *                                   is not set and `DRYRUN` is neither
 *                                   `"true"`, `"false"` nor `""`. Strings
 *                                   are not accepted as option values.
 */
module.exports.getDryrun = function getDryrun( value ) {
  if ( ! utils.isUnset( value )) {
    if ( ! utils.KINDS.boolean.test( value )) {
         throw utils.invalid( "dryrun", utils.KINDS.boolean.expected, value );
    }
    return value;
  }

  const env = process.env.DRYRUN;
  if (( env === undefined ) || ( env === "" )) { return module.exports.getArguments().dryrun; }
  if ( ! Object.hasOwn( _DRYRUN_ENV, env )) {
       throw new TypeError( `${ _STRINGS.ERROR_MSG_INVALID_DRYRUN_ENV } ${ util.inspect( env )}` );
  }
  return _DRYRUN_ENV[ env ];
}

/**
 *  Returns the default options for the `call_npm` task.
 *
 *  These defaults are used as a base and will be merged with
 *  task-specific options provided via `task.options()`.
 *
 *  @function module:grunt-call-npm/options/callnpm.getOptions
 *  @returns {Object} default options object
 *  @property {string}   cwd     Path to `current working directory`
 *  @property {Object}   env     default environment
 *  @property {boolean}  quiet   run in quiet mode
 *  @property {string}   stdio   how to handle io between parent and child process
 *
 *  There is no `shell` default: npm is spawned without a shell (see `toCommand`).
 */
module.exports.getOptions = function getOptions() {
  return {
    cwd:      process.cwd(),    // working directory pass to 'spawn'
    env:      process.env,      // default environment
    quiet:    false,            // run in quiet mode
    stdio:    _STRINGS.INHERIT  // pass through the corresponding stdio stream
    //                             from the parent to the spawned child process.
  };
}

/**
 *  Returns the path of npm's command line script `npm-cli.js`.
 *
 *  The script is searched in this order:
 *    1. `env.npm_execpath`, if it names an existing `npm-cli.js` (npm sets
 *       it when it runs Grunt; `npx` may set it to `npx-cli.js` instead).
 *    2. Next to the Node.js binary: `<dir>/node_modules/npm/bin/npm-cli.js`
 *       on Windows, `<dir>/../lib/node_modules/npm/bin/npm-cli.js` elsewhere.
 *
 *  A parameter that is `null` or `undefined` falls back to the current
 *  process (`process.env`, `process.execPath`, `process.platform`) and to
 *  `fs.existsSync`.
 *
 *  @function module:grunt-call-npm/options/callnpm.getNpmCli
 *  @param   {Object}   [env]      Environment variables
 *  @param   {string}   [execPath] Path of the Node.js binary
 *  @param   {string}   [platform] Operating system platform
 *  @param   {Function} [exists]   Returns true if a file exists
 *  @returns {string|null}         Path of `npm-cli.js`, or `null` if it is not
 *                                 found and the platform is not Windows (then
 *                                 `npm` itself can be spawned without a shell)
 *  @throws  {Error}               If `npm-cli.js` is not found on Windows
 */
module.exports.getNpmCli = function getNpmCli( env, execPath, platform, exists ) {
  env      = env      ?? process.env;
  execPath = execPath ?? process.execPath;
  platform = platform ?? process.platform;
  exists   = exists   ?? fs.existsSync;

  const iswin32  = ( platform === _STRINGS.WIN32 );
  const p        = iswin32 ? path.win32 : path.posix;
  const execpath = env.npm_execpath;

  if (( execpath ) && ( p.basename( execpath ) === _STRINGS.NPMCLI ) && ( exists( execpath ))) {
    return execpath;
  }

  const nodedir  = p.dirname( execPath );
  const npmcli   = iswin32 ? p.join( nodedir, "node_modules", "npm", "bin", _STRINGS.NPMCLI )
                           : p.join( nodedir, "..", "lib", "node_modules", "npm", "bin", _STRINGS.NPMCLI );

  if ( exists( npmcli )) { return npmcli; }
  if ( iswin32 ) {
    throw new Error( `${ _STRINGS.ERROR_MSG_NPMCLI_NOT_FOUND } ${[ execpath, npmcli ].filter( Boolean ).join( ", " )}` );
  }
  return null;
}

/**
 *  Returns the command and arguments that run `npm <cmd> <args>` without
 *  a shell, which avoids the deprecation warning DEP0190 (issue #6).
 *
 *  @function module:grunt-call-npm/options/callnpm.toCommand
 *  @param   {string|null} npmcli Path of `npm-cli.js` (see `getNpmCli`);
 *                                if missing, `npm` is spawned directly
 *  @param   {string}      cmd    The npm command, e.g. `pack`
 *  @param   {Array}       [args] Arguments passed after `cmd`
 *  @returns {Object}             `{ cmd, args }` for `grunt.util.spawn`
 */
module.exports.toCommand = function toCommand( npmcli, cmd, args ) {
  args = args ?? [];
  if ( npmcli ) {
    return { cmd: process.execPath, args: [ npmcli, cmd, ...args ]};
  }
  return { cmd: _STRINGS.NPM, args: [ cmd, ...args ]};
}

/**
 *  Returns task-specific options for the `call_npm` task.
 *
 *  The returned object is a merge of the default options and the
 *  options provided via `task.options()`.
 *
 *  Note:
 *  - The options of the task, except `opts`, are copied with
 *    `structuredClone` first (#178): a function anywhere in them, also under
 *    a key the task does not know, throws a `DataCloneError`. `opts` is not
 *    copied, because Grunt has turned instances of classes in it into plain
 *    objects that keep their functions; they are restored instead (#120).
 *  - The options of the task are validated as the README, section
 *    "Option values", describes it (#97): not set, `undefined` and `null`
 *    apply the default; unknown keys are ignored; any other invalid value
 *    throws.
 *  - Exception: properties of `opts` that the plugin does not know are passed
 *    on unchanged; they are options of `child_process::spawn`.
 *  - Grunt copies instances of classes into plain objects. With `grunt`, those in
 *    `opts` and `opts.stdio` (e.g. an `AbortSignal`) are taken from the
 *    configuration instead (#120).
 *  - The values of `opts.env` and the content of `opts.stdio` are not
 *    checked; Node.js validates them.
 *  - The options of the task are not changed; arrays and `opts.env` are copied.
 *  - `dryrun` is resolved by `getDryrun()`: if the option is not set, the
 *    environment variable `DRYRUN` decides (#127).
 *
 *  @function module:grunt-call-npm/options/callnpm.getTaskOptions
 *  @param   {grunt.task} task    The current Grunt task instance
 *  @param   {grunt}      [grunt] The Grunt runtime, to read the raw configuration
 *  @returns {Object}           Resolved task options; `exec` only if it is set
 *  @throws  {TypeError}        If an option has an invalid value, with the message
 *                              `Invalid value for option '<path>': expected <valid values>, got <value>`,
 *                              or if `DRYRUN` has an invalid value (see `getDryrun`)
 *  @throws  {DOMException}     `DataCloneError`, if an option outside `opts` holds a function
 */
module.exports.getTaskOptions = function getTaskOptions( task, grunt ) {
  const { opts, ...rest } = task.options();
  const taskopts   = { ...structuredClone( rest ), opts };              // #178: opts keeps its instances (#120)
  const spawnopts  = utils.restoreInstances( utils.object( taskopts.opts, "opts" ), utils.rawOpts( grunt, task ));

  const options    = utils.take( taskopts, "", module.exports.getArguments(), {
                       cmd:    "string",
                       args:   "strings",
                       exec:   "string" });
  options.dryrun   = module.exports.getDryrun( taskopts.dryrun );
  options.opts     = utils.take( spawnopts, "opts.", { ...spawnopts, ...module.exports.getOptions()}, {
                       cwd:    "string",
                       env:    "env",
                       quiet:  "boolean",
                       stdio:  "stdio" });
  options.opts.env = { ...options.opts.env };
  return options;
}

/**
 *  Converts task-specific options for the `call_npm` task into
 *  a plain options object used for executing npm.
 *
 *  Without `options`, the options of `task` are resolved and validated by
 *  `getTaskOptions()` before the command is built (#97). `options`, if
 *  given, must be a result of `getTaskOptions()`; it is not validated again.
 *
 *  @function module:grunt-call-npm/options/callnpm.toArgs
 *  @param   {grunt}        grunt    The Grunt runtime instance
 *  @param   {grunt.task}   task     The current Grunt task instance
 *  @param   {Object}      [options] Optional task options override
 *  @returns {Object}                Resolved options object
 *  @throws  {Error}                 If required parameters are missing
 *  @throws  {TypeError}             If an option of the task has an invalid value
 */
module.exports.toArgs = function toArgs( grunt, task, options ) {
  if (( grunt === null ) || ( grunt === undefined )) {
    throw new Error(_STRINGS.ERROR_MSG_MISSING_GRUNT);
  }
  if (( task === null  ) || ( task === undefined  )) {
    throw new Error(_STRINGS.ERROR_MSG_MISSING_TASK);
  }

  options = options || module.exports.getTaskOptions( task, grunt );
  if (( options === null ) || ( options === undefined )) {
    throw new Error(_STRINGS.ERROR_MSG_MISSING_OPTIONS);
  }

  const npmcli  = options.exec ?? module.exports.getNpmCli();
  const command = module.exports.toCommand( npmcli, options.cmd, options.args );
  const retval  = {
    cmd:    command.cmd,
    args:   command.args,
    npmcmd: options.cmd,        // named in the message if npm fails (#118)
    opts:   options.opts
  };

  if ( options.dryrun === true ) retval.dryrun = options.dryrun;

  return retval;
}
