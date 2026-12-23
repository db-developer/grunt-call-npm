/**
 *  src/lib/constants.js: grunt-call-npm
 *
 *  Name and description of the Grunt task.
 *
 *  @module grunt-call-npm/constants
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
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

/**
 *  The task name used to register the 'call_npm' multitask.
 *
 *  @constant
 *  @type {string}
 *  @default
 */
module.exports.TASKNAME = "call_npm";

/**
 *  The description used for the 'call_npm' multitask.
 *
 *  @constant
 *  @type {string}
 *  @default
 */
module.exports.TASKDESCRIPTION = "Run npm commands from grunt.";
