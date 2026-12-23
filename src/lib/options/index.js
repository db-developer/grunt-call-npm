/**
 *  src/lib/options/index.js: grunt-call-npm
 *
 *  Interface of the options modules.
 *
 *  @module grunt-call-npm/options
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #56 docs: link doc comments by name path instead of page paths
 *  - #72 docs: doc comments contain remains of other projects
 *  - #123 docs: the header of options/index.js describes the module as intended for external use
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

const callnpm = require( "./callnpm" );

/**
 *  Converts task-specific options for the `call_npm` task into
 *  a plain options object used for executing npm.
 *
 *  This is a re-export of function [toArgs]{@link module:grunt-call-npm/options/callnpm.toArgs}
 *  published by module [options/callnpm]{@link module:grunt-call-npm/options/callnpm}
 *
 *  @function module:grunt-call-npm/options.toArgs
 *  @param   {grunt}        grunt    The Grunt runtime instance
 *  @param   {grunt.task}   task     The current Grunt task instance
 *  @param   {Object}      [options] Optional task options override
 *  @returns {Object}                Resolved options object
 */
module.exports.toArgs = callnpm.toArgs