/**
 *  src/lib/utils.js: grunt-call-npm
 *
 *  Helper functions of the options and tasks modules: checks of option
 *  values, the instances of classes in `opts` and the errors of a failed
 *  start or run of npm.
 *
 *  @module grunt-call-npm/utils
 *
 *//*
 *  Issues:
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
const util      = require( "util" );

/**
 *  Returns whether `value` is a non-empty string primitive.
 *
 *  @function module:grunt-call-npm/utils.isNonEmptyString
 *  @param   {*}       value The value to test
 *  @returns {boolean}       `true` for a string with at least one character;
 *                           `false` for anything else, also `null`,
 *                           `undefined` and boxed strings
 */
module.exports.isNonEmptyString = function isNonEmptyString( value ) {
  return ( typeof value === "string" ) && ( value.length > 0 );
}

/**
 *  Returns whether `value` is a plain object: its prototype is
 *  `Object.prototype` or `null`.
 *
 *  @function module:grunt-call-npm/utils.isPlainObject
 *  @param   {*}       value The value to test
 *  @returns {boolean}       `true` for a plain object; `false` for anything
 *                           else, also `null`, `undefined`, arrays, instances
 *                           of classes and `process.env`
 */
module.exports.isPlainObject = function isPlainObject( value ) {
  if (( typeof value !== "object" ) || ( value === null )) { return false; }
  const proto = Object.getPrototypeOf( value );
  return ( proto === Object.prototype ) || ( proto === null );
}

/**
 *  The kinds of option values (#97): for each kind the valid values, as the
 *  error message names them, and the test for them. `null` and `undefined`
 *  pass no test. `process.env` is no plain object, but a valid environment.
 *
 *  @constant module:grunt-call-npm/utils.KINDS
 *  @type {Object<string, {expected: string, test: Function}>}
 */
module.exports.KINDS = {
  boolean:  { expected: "true or false",
              test:     ( value ) => typeof value === "boolean" },
  string:   { expected: "a non-empty string",
              test:     ( value ) => module.exports.isNonEmptyString( value ) },
  strings:  { expected: "an array of strings",
              test:     ( value ) => Array.isArray( value ) && value.every(( item ) => typeof item === "string" ) },
  env:      { expected: "an object",
              test:     ( value ) => module.exports.isPlainObject( value ) || ( value === process.env ) },
  stdio:    { expected: "a non-empty string or an array",
              test:     ( value ) => module.exports.isNonEmptyString( value ) || Array.isArray( value ) }
};

/**
 *  Returns the error for an invalid option value.
 *
 *  @function module:grunt-call-npm/utils.invalid
 *  @param   {string}    path     The path of the option, e.g. `opts.cwd`
 *  @param   {string}    expected The valid values, e.g. `true or false`
 *  @param   {*}         value    The invalid value
 *  @returns {TypeError}          The error with the message
 *                                `Invalid value for option '<path>': expected <expected>, got <value>`;
 *                                `value` is shown as `util.inspect` shows it,
 *                                `null` and `undefined` in `path` and
 *                                `expected` as text
 */
module.exports.invalid = function invalid( path, expected, value ) {
  return new TypeError( `Invalid value for option '${ path }': expected ${ expected }, got ${ util.inspect( value )}` );
}

/**
 *  Returns whether `value` means "not set".
 *
 *  @function module:grunt-call-npm/utils.isUnset
 *  @param   {*}       value The value to test
 *  @returns {boolean}       `true` for `undefined` and `null`, `false` for
 *                           anything else
 */
module.exports.isUnset = function isUnset( value ) {
  return ( value === undefined ) || ( value === null );
}

/**
 *  Returns the option object `value`.
 *
 *  @function module:grunt-call-npm/utils.object
 *  @param   {Object}    [value] The value of the option
 *  @param   {string}    path    The path of the option, named in the error
 *  @returns {Object}            `value` itself if it is a plain object; a new
 *                               `{ }` if it is `null` or `undefined`
 *  @throws  {TypeError}         If `value` is set, but no plain object
 *                               (see `invalid`)
 */
module.exports.object = function object( value, path ) {
  if ( module.exports.isUnset( value )) { return { }; }
  if ( ! module.exports.isPlainObject( value )) { throw module.exports.invalid( path, "an object", value ); }
  return value;
}

/**
 *  Copies the known keys of `schema` from `source` into `defaults`, after
 *  checking their values. Unset values keep the default, unknown keys of
 *  `source` are ignored, arrays are copied.
 *
 *  @function module:grunt-call-npm/utils.take
 *  @param   {Object}    source   The options to take the values from
 *  @param   {string}    prefix   Put in front of a key in the error message,
 *                                e.g. `opts.`; `null` and `undefined` as text
 *  @param   {Object}    defaults The defaults; changed and returned
 *  @param   {Object<string, string>} schema The known keys and their kinds
 *                                (see `KINDS`)
 *  @returns {Object}             `defaults` with the set values of `source`
 *  @throws  {TypeError}          If a value of `source` is invalid for its
 *                                kind (see `invalid`); also if `source` or
 *                                `schema` is `null` or `undefined`, or if
 *                                `defaults` is and a value is set
 */
module.exports.take = function take( source, prefix, defaults, schema ) {
  for ( const [ key, kind ] of Object.entries( schema )) {
    const value = source[ key ];
    if ( module.exports.isUnset( value )) { continue; }
    if ( ! module.exports.KINDS[ kind ].test( value )) {
      throw module.exports.invalid( `${ prefix }${ key }`, module.exports.KINDS[ kind ].expected, value );
    }
    defaults[ key ] = Array.isArray( value ) ? [ ...value ] : value;
  }
  return defaults;
}

/**
 *  Returns `opts` of the task as it is in the configuration, before Grunt
 *  replaces templates and copies objects (#120). Like `task.options()`, `opts`
 *  of the target replaces the one of the task level.
 *
 *  @function module:grunt-call-npm/utils.rawOpts
 *  @param   {grunt}       [grunt] The Grunt runtime, to read the raw configuration
 *  @param   {grunt.task}  task    The current Grunt task instance
 *  @returns {Object|undefined}    `opts` of the raw configuration; `undefined`
 *                                 without `grunt`, for a task without a name,
 *                                 and if the target or its options are a
 *                                 template: their content is only known to Grunt
 *  @throws  {TypeError}           If `grunt` is set and `task` is `null` or
 *                                 `undefined`
 */
module.exports.rawOpts = function rawOpts( grunt, task ) {
  if ( module.exports.isUnset( grunt ) || module.exports.isUnset( task.name )) { return undefined; }
  const target  = grunt.config.getRaw([ task.name, task.target ]);
  const options = target?.options;
  if (( typeof target === "string" ) || ( typeof options === "string" )) { return undefined; }
  if ( "opts" in Object( options )) { return options.opts; }
  return grunt.config.getRaw([ task.name, "options" ])?.opts;
}

/**
 *  Returns `raw` if it is an instance of a class, which Grunt has copied into
 *  the plain object `value` (#120); otherwise `value`. The entries of an array
 *  are handled in the same way.
 *
 *  @function module:grunt-call-npm/utils.restore
 *  @param   {*} value The value as Grunt returns it
 *  @param   {*} [raw] The value of the raw configuration
 *  @returns {*}       `raw` if it is an instance of a class; for two arrays a
 *                     new array with the entries restored; otherwise `value`
 */
module.exports.restore = function restore( value, raw ) {
  if ( Array.isArray( value ) && Array.isArray( raw )) {
    return value.map(( item, index ) => module.exports.restore( item, raw[ index ]));
  }
  const isinstance = ( typeof raw === "object" ) && ( raw !== null ) &&
                     ( ! Array.isArray( raw )) && ( ! module.exports.isPlainObject( raw ));
  return isinstance ? raw : value;
}

/**
 *  Returns a copy of `opts` with the instances of `raw` (see `restore`).
 *  `env` stays as it is: Grunt replaces the templates in it, and
 *  `process.env` would count as an instance.
 *
 *  @function module:grunt-call-npm/utils.restoreInstances
 *  @param   {Object}    opts  `opts` as Grunt returns it
 *  @param   {Object}    [raw] `opts` of the raw configuration (see `rawOpts`)
 *  @returns {Object}          A new object; `opts` is not changed
 *  @throws  {TypeError}       If `opts` is `null` or `undefined`
 */
module.exports.restoreInstances = function restoreInstances( opts, raw ) {
  return Object.fromEntries( Object.entries( opts ).map(([ key, value ]) =>
           [ key, ( key === "env" ) ? value : module.exports.restore( value, raw?.[ key ])]));
}

/**
 *  Returns the error to report if the start of a process failed.
 *
 *  Node.js reports a missing working directory as ENOENT of the command, not
 *  of the directory. If `cwd` is the reason, the returned error names it and
 *  keeps the original error in `cause`; any other error is returned unchanged.
 *
 *  @function module:grunt-call-npm/utils.toSpawnError
 *  @param   {Error}  error The error of the start
 *  @param   {string} [cwd] The working directory of the process
 *  @returns {Error}        A new error if `error` comes from the operating
 *                          system (`syscall`) and `cwd` does not exist or is
 *                          no directory; otherwise `error`
 *  @throws  {TypeError}    If `error` is `null` or `undefined`
 */
module.exports.toSpawnError = function toSpawnError( error, cwd ) {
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
 *  command are left out on purpose.
 *
 *  @function module:grunt-call-npm/utils.toExitError
 *  @param   {Error}  error    The error of Grunt
 *  @param   {Object} [child]  The child process that `grunt.util.spawn` returned
 *  @param   {string} [npmcmd] The npm command; without it, only npm is named
 *  @returns {Error}           A new error; `error` unchanged without `child`
 *                             (Grunt did not find the command)
 *  @throws  {TypeError}       If `child` is set and `error` is `null` or
 *                             `undefined`
 */
module.exports.toExitError = function toExitError( error, child, npmcmd ) {
  if ( ! child ) { return error; }
  const command = npmcmd ? `'npm ${ npmcmd }'` : "npm";
  const reason  = child.signalCode ? `was ended by signal ${ child.signalCode }`
                                   : `failed with exit code ${ child.exitCode }`;
  const output  = error.message ? `:\n${ error.message }` : "";
  return new Error( `${ command } ${ reason }${ output }`, { cause: error });
}
