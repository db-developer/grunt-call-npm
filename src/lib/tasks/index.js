/**
 *  src/lib/tasks/index.js: grunt-call-npm
 *
 *  Interface of the tasks modules.
 *
 *  @module grunt-call-npm/tasks
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #56 docs: link doc comments by name path instead of page paths
 *  - #129 docs: the header of tasks/index.js describes the module as intended for external use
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
 *  Registers the `call_npm` multitask with Grunt.
 *
 *  This function is the main entry point to integrate `grunt-call-npm`
 *  into a Gruntfile. Internally, it forwards to
 *  [callnpm.registerMultiTask]{@link module:grunt-call-npm/tasks/callnpm.registerMultiTask}.
 *
 *  @function module:grunt-call-npm/tasks.registerMultiTask
 *  @param  {grunt} grunt - The Grunt runtime instance.
 */
module.exports.registerMultiTask = callnpm.registerMultiTask
