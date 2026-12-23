/**
 *  src/lib/tasks/callnpm.js: grunt-call-npm
 *
 *  Implements the core logic of the `call_npm` Grunt multitask.
 *
 *  This module provides functionality to execute npm commands as part of a Grunt
 *  task, for preparing task options and registering the task.
 *
 *  @module grunt-call-npm/tasks/callnpm
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Task function is excluded from coverage and untested
 *  - #71 bug: the README example sets cwd where the task ignores it
 *  - #72 docs: doc comments contain remains of other projects
 *  - #86 bug: a missing opts.cwd ends Grunt with a misleading error
 *  - #118 bug: the task does not name the command and the exit code if npm fails
 *  - #132 fix: toArgs is async without asynchronous work
 *  - #134 test: unify the file headers of the test files
 *  - #153 docs: list the issues in the file headers of the modules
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

const fs        = require("fs");

const constants = require("../constants");
const options   = require("../options/callnpm");

/**
 *  String table initializer
 *  @ignore
 */
function _init_STRINGS() {
  const executecallnpm    = "execute";
  const missingproperty   = "Missing property";

  return {
    ERROR_MSG_MISSING_ARGS:         `${ executecallnpm }: ${ missingproperty } 'obj.args'.`,
    ERROR_MSG_MISSING_CMD:          `${ executecallnpm }: ${ missingproperty } 'obj.cmd'.`,
    ERROR_MSG_MISSING_OPTS:         `${ executecallnpm }: ${ missingproperty } 'obj.opts'.`,
    ERROR_MSG_MISSING_ENV:          `${ executecallnpm }: ${ missingproperty } 'obj.opts.env'.`,
    ERROR_MSG_MISSING_CWD:          `${ executecallnpm }: ${ missingproperty } 'obj.opts.cwd'.`,
    ERROR_MSG_MISSING_STDIO:        `${ executecallnpm }: ${ missingproperty } 'obj.opts.stdio'.`,
    IGNORE:                         "ignore"
  };
}

/**
 *  String table
 *  @ignore
 */
const _STRINGS = _init_STRINGS();

/**
 *  Returns the error to report if the start of a process failed.
 *
 *  Node.js reports a missing working directory as ENOENT of the command, not
 *  of the directory. If `cwd` is the reason, the returned error names it and
 *  keeps the original error in `cause`; any other error is returned unchanged.
 *  @ignore
 */
function _toSpawnError( error, cwd ) {
  if (( ! error.syscall ) || ( typeof cwd !== "string" )) { return error; }
  if ( ! fs.existsSync( cwd )) {
    return new Error( `cwd: '${ cwd }' does not exist`, { cause: error });
  }
  if ( ! fs.statSync( cwd ).isDirectory()) {
    return new Error( `cwd: '${ cwd }' is not a directory`, { cause: error });
  }
  return error;
}

/**
 *  Returns the error to report if npm was started, but failed.
 *
 *  The message of Grunt is only the captured output of stderr, which is empty
 *  for `stdio: "inherit"` and `"ignore"`. The returned error names the npm
 *  command and the exit code or the signal that ended the process, followed by
 *  that output, and keeps the original error in `cause`. The arguments of the
 *  command are left out on purpose. Without `child` (Grunt did not find the
 *  command) `error` is returned unchanged.
 *  @ignore
 */
function _toExitError( error, child, npmcmd ) {
  if ( ! child ) { return error; }
  const command = npmcmd ? `'npm ${ npmcmd }'` : "npm";
  const reason  = child.signalCode ? `was ended by signal ${ child.signalCode }`
                                   : `failed with exit code ${ child.exitCode }`;
  const output  = error.message ? `:\n${ error.message }` : "";
  return new Error( `${ command } ${ reason }${ output }`, { cause: error });
}

/**
 *  Promisified adapter for `grunt.util.spawn`.
 *
 *  Wraps the callback of `grunt.util.spawn` into a Promise, so that `execute`
 *  can await it.
 *
 *  @function module:grunt-call-npm/tasks/callnpm.spawnAsync
 *  @param   {grunt}         grunt       The Grunt runtime
 *  @param   {Object}        config      Spawn configuration, passed on to `grunt.util.spawn`
 *  @param   {string}        config.cmd  Executable to run
 *  @param   {Array<string>} config.args Arguments passed to the executable
 *  @param   {Object}        config.opts Options of the spawn call (e.g. cwd, env, stdio)
 *  @param   {string}        [config.npmcmd] The npm command, named in the message if it fails
 *  @returns {Promise<Object>} Resolves with the result object of Grunt, rejects
 *                             with an Error if the process cannot be started or
 *                             fails. The message names `config.opts.cwd` if it does
 *                             not exist or is not a directory (#86), and the npm
 *                             command with its exit code or signal if it fails (#118)
 */
module.exports.spawnAsync = function spawnAsync( grunt, config ) {
  return new Promise(( resolve, reject ) => {
    const fail = ( error ) => { reject( _toSpawnError( error, config?.opts?.cwd )); };
    let   child; // stays undefined if Grunt calls back before 'spawn' returns
    try {
      child = grunt.util.spawn( config, ( error, result ) => {
        if ( error ) { reject( _toExitError( error, child, config.npmcmd )); }
        else         { resolve( result ); }
      });
      // Grunt does not handle this event; there is no child if it did not find the command
      child?.on( "error", fail );
    }
    catch ( error ) { fail( error ); }
  });
}

/**
 *  Executes an npm command using the provided task options.
 *  `node <npm-cli.js> <cmd> <args>`
 *
 *  @async
 *  @param   {grunt}       grunt The Grunt runtime
 *  @param   {grunt.task}  task  The current Grunt task
 *  @param   {Object}      obj Options object containing cmd, args, opts
 *  @returns {Promise<Object>} Resolved object with execution details
 *  @throws  {Error} If required properties are missing
 */
module.exports.execute = async function execute( grunt, task, obj ) {
  if ( ! obj?.cmd ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_CMD );
  }
  if ( ! obj?.args ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_ARGS );
  }
  if ( ! obj?.opts ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_OPTS );
  }
  if ( ! obj?.opts?.env ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_ENV );
  }
  if ( ! obj?.opts?.cwd ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_CWD );
  }
  if ( ! obj?.opts?.stdio ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_STDIO );
  }

  // Adjust stdio for quiet mode
  obj.opts.stdio = ( obj.opts.quiet === true ) ? _STRINGS.IGNORE : obj.opts.stdio;
  if ( obj?.opts?.quiet !== undefined ) { delete obj.opts.quiet }

  const logmsg = `Will execute (stdio: '${ obj?.opts?.stdio }'): ${ obj?.cmd } ${ obj?.args.join( " " )}`;
      
  // Dry-run: just log
  if ( obj?.dryrun === true ) {
       grunt.log.ok( logmsg );
       return obj;
  }
  else grunt.verbose.ok( logmsg );

  obj.result = await module.exports.spawnAsync( grunt, obj );
  return obj;
}

/**
 *  Runs the `call_npm` task for the given Grunt task instance.
 *
 *  This function performs the full execution pipeline:
 *    1. Converts task-specific options into an options object via `toArgs`.
 *    2. Executes npm with the resolved options using `execute`.
 *
 *  It returns a Promise that resolves once the task has completed, with
 *  the options object, which holds the result of npm in `result` (not for a dry run).
 *
 *  @async
 *  @function module:grunt-call-npm/tasks/callnpm.runTask
 *  @param {grunt} grunt - The Grunt runtime instance.
 *  @param {grunt.task} task - The current Grunt task instance.
 *  @returns {Promise<Object>} Resolved object containing task options and spawn result (if executed)
 *  @throws {Error} If option resolution or npm execution fails.
 */
module.exports.runTask = async function runTask( grunt, task ) {
  const obj = options.toArgs(grunt, task);
  return module.exports.execute(grunt, task, obj);
}

/**
 *  Error message used when the Grunt instance is missing.
 *  @ignore
 */
const MSG_GRUNT_EXPECTED = "createTaskFunction: missing parameter 'grunt'";

/**
 *  Creates the function Grunt calls when the `call_npm` task runs.
 *
 *  Grunt ignores a Promise returned by a task function. The created
 *  function therefore marks itself as asynchronous with `this.async()`
 *  and finishes the task only after `run` has settled: with `done()` if
 *  it resolves, with `done( false )` after logging the error if it
 *  rejects or throws.
 *
 *  @function module:grunt-call-npm/tasks/callnpm.createTaskFunction
 *  @param {grunt} grunt - The Grunt runtime instance passed to `run`.
 *  @param {Function} [run] - Runs the task and returns a Promise; defaults to `runTask`.
 *  @returns {Function} The task function; Grunt calls it with the task as `this`.
 *  @throws {TypeError} If `grunt` is missing.
 */
module.exports.createTaskFunction = function createTaskFunction( grunt, run ) {
  if ( ! grunt ) { throw new TypeError( MSG_GRUNT_EXPECTED ); }
  return function taskFunction() {
    const task   = this;
    const done   = task.async();
    const runner = run ?? module.exports.runTask;
    Promise.resolve().then(() => runner( grunt, task ))
                     .then((       ) => { done(); },
                           ( error ) => { grunt.log.error( error ); done( false ); });
  };
}

/**
 *  Registers the `call_npm` multitask with Grunt.
 *
 *  This is the main integration point for `grunt-call-npm` in a Gruntfile.
 *  The task function comes from `createTaskFunction`: it delegates to
 *  `runTask`, lets Grunt wait until the run has finished, and logs and
 *  fails the task if the run fails.
 *
 *  @function module:grunt-call-npm/tasks/callnpm.registerMultiTask
 *  @param {grunt} grunt - The Grunt runtime instance.
 */
module.exports.registerMultiTask = function registerMultiTask( grunt ) {
  grunt.registerMultiTask( constants.TASKNAME, constants.TASKDESCRIPTION,
                           module.exports.createTaskFunction( grunt ));
}
