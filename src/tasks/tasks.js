/**
 *  src/tasks/tasks.js: grunt-call-npm
 *
 *  Public interface: the Grunt entry point, loaded by
 *  `grunt.loadNpmTasks()`.
 *
 *  @module tasks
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

const lib = require( "../lib" );

module.exports = function( grunt ) {
  lib.registerMultiTask( grunt );
};
