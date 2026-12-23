/**
 *  src/test/lib/00.00.constants.js: grunt-call-npm
 *
 *  Test environment: runs the task call_npm once with the Gruntfile of
 *  this repository and provides grunt and the task context (env).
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

const grunt = require( "grunt" );

const name    = "call_npm";
const promise = new Promise(( resolve ) => {
  // note: this requires a "call_npm.js" file in .config/grunt (see Gruntfile.js)
  grunt.task.registerMultiTask( name, `Test '${ name }' stuff`, function() {
    const task = this;
    resolve({ name, grunt, task });
  });
});

// run registered task using current Gruntfile.js
// FUTURE: find a way to pass in some other config
grunt.tasks([ name ], undefined, () => {/* pass 'done' to avoid exit */});

const errmsg = "custom error in 00.00.constants.js";
module.exports.env = promise.then((  obj  ) => { return obj },
                                  ( error ) => { grunt.fail.warn( errmsg )});
