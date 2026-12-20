/**
 *  © 2024, slashlib.org.
 */
"use strict";

const grunt = require( "grunt" );

const name    = "call_npm";
const promise = new Promise(( resolve, reject ) => {
  // note: this requires a "call_npm.js" file in .config/grunt (see Gruntfile.js)
  grunt.task.registerMultiTask( name, `Test '${ name }' stuff`, function() {
    const task = this;
    resolve({ name, grunt, task });
  });
});

// run registered task using current Gruntfile.js
// FUTURE: find a way to pass in some other config
grunt.tasks([ name ], undefined, () => {/* pass 'done' to avoid exit */});

const errmsg = "custom error in 0.0.constants.js";
module.exports.env = promise.then((  obj  ) => { return obj },
                                  ( error ) => { grunt.fail.warn( errmsg )});
