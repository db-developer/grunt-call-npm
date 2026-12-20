/**
 *   src/lib/options/callnpm.js: grunt-call-npm
 * 
 *   Provides default options and arguments for executing npm commands
 *   from Grunt tasks.
 *
 *   @module grunt-call-npm/options/callnpm
 *
 *//*
 *    © 2024, db-developer. 
 *
 *    Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied 
 *    warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. 
 */
"use strict";

const fs        = require( "fs"   );
const path      = require( "path" );
const util      = require( "util" );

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
 *  Returns the value of option `exec`; `undefined` if it is not set.
 *  Throws a TypeError if it is no non-empty string.
 *  @ignore
 */
function _toExec( value ) {
  if (( value === undefined ) || ( value === null )) { return undefined; }
  if (( typeof value !== "string" ) || ( value.length === 0 )) {
    throw new TypeError( `Invalid option 'exec': expected a non-empty string, got ${ util.inspect( value )}` );
  }
  return value;
}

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
 *  Returns the default options for the `call_npm` task.
 *
 *  These defaults are used as a base and will be merged with
 *  task-specific options provided via `task.options()`.
 *
 *  @function module:grunt-call-npm/options/callnpm.getOptions
 *  @returns {Object} default options object
 *  @property {string}   cwd     Path to `current working directory`
 *  @property {string}   env     default environment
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
 *  A deep clone is used to avoid side effects caused by Grunt's
 *  internal option handling in multi-task environments.
 *
 *  @function module:grunt-call-npm/options/callnpmp.getTaskOptions
 *  @param   {grunt.task} task  The current Grunt task instance
 *  @returns {Object}           Resolved task options; `exec` only if it is set
 *  @throws  {TypeError}        If option `exec` is set and no non-empty string
 */
module.exports.getTaskOptions = function getTaskOptions( task ) {
  const  dfltargs = structuredClone(module.exports.getArguments());
  const  dfltopts = structuredClone(module.exports.getOptions());

  // get options from task and filter away unused properties
  const  taskopts = task.options();
  const  exec     = _toExec( taskopts.exec );   // before the clone, which rejects functions
  const  { cmd, args, dryrun, opts } = structuredClone( taskopts );
  const  options  = { };

  if ( exec   !== undefined ) { options.exec   = exec   }
  if ( cmd    !== undefined ) { options.cmd    = cmd    }
  if ( args   !== undefined ) { options.args   = args   }
  if ( dryrun !== undefined ) { options.dryrun = dryrun }

  options.opts = { ...dfltopts, ...(opts || {}) };
  return { ...dfltargs, ...options };
}

/**
 *  Converts task-specific options for the `call_npm` task into
 *  a plain options object used for executing Rollup.
 *
 *  If an `options` object is provided explicitly, it will be deep-cloned
 *  using `structuredClone()` to prevent unintended mutations.
 *  Otherwise, task options are resolved via `getTaskOptions()`.
 *
 *  @function module:grunt-call-npm/options/callnpm.toArgs
 *  @param   {grunt}        grunt    The Grunt runtime instance
 *  @param   {grunt.task}   task     The current Grunt task instance
 *  @param   {Object}      [options] Optional task options override
 *  @returns {Promise<Object>}       Resolved options object
 *  @throws  {Error}                 If required parameters are missing
 *  @throws  {TypeError}             If option `exec` of the task is invalid
 */
module.exports.toArgs = async function toArgs( grunt, task, options ) {
  if (( grunt === null ) || ( grunt === undefined )) {
    throw new Error(_STRINGS.ERROR_MSG_MISSING_GRUNT);
  }
  if (( task === null  ) || ( task === undefined  )) {
    throw new Error(_STRINGS.ERROR_MSG_MISSING_TASK);
  }

  options = options || module.exports.getTaskOptions(task);
  if (( options === null ) || ( options === undefined )) {
    throw new Error(_STRINGS.ERROR_MSG_MISSING_OPTIONS);
  }

  const npmcli  = options.exec ?? module.exports.getNpmCli();
  const command = module.exports.toCommand( npmcli, options.cmd, options.args );
  const retval  = {
    cmd:    command.cmd,
    args:   command.args,
    opts:   options.opts
  };

  if ( options.dryrun === true ) retval.dryrun = options.dryrun;

  return retval;
}
