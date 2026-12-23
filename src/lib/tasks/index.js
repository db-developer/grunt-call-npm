/**
 *  src/lib/tasks/index.js: grunt-call-npm
 *
 *  Interface of the tasks modules.
 *
 *  @module grunt-call-npm/tasks
 *
 *//*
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
