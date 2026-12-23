/**
 *  src/lib/index.js: grunt-call-npm
 *
 *  Entry module of the bundle, loaded by `tasks/tasks.js`.
 *  It is not part of the public interface.
 *
 *  @module grunt-call-npm
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #56 docs: link doc comments by name path instead of page paths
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

const tasks = require( "./tasks" );

/**
 *  Register a multitask for call_npm.
 * 
 *  This function forwards to `tasks.registerMultiTask()` and is the main
 *  entry point for integrating the plugin into a Gruntfile.
 *
 *  This is a re-export of function 
 *  [registerMultiTask]{@link module:grunt-call-npm/tasks.registerMultiTask}
 *  published by module [tasks]{@link module:grunt-call-npm/tasks}
 *
 *  @function module:grunt-call-npm.registerMultiTask
 *  @param  {grunt} grunt - The Grunt runtime instance.
 */
module.exports.registerMultiTask = tasks.registerMultiTask;
