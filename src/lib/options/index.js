/**
 *  src/lib/options/index.js: grunt-call-npm
 *
 *  Interface of the options modules.
 *
 *  @module grunt-call-npm/options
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