/**
 *  Gruntfile of the empty project that the task "test_package" installs the
 *  packed plugin into (see src/test/package/90.01.package.spec.js).
 */
"use strict";

module.exports = function( grunt ) {
  grunt.initConfig({
    call_npm: {
      valid:   { options: { cmd: "pkg", args: [ "set", "version=2.0.0", "description=two words" ]}},
      dryrun:  { options: { cmd: "pkg", args: [ "set", "version=3.0.0" ], dryrun: true }},
      invalid: { options: { cmd: "pkg", dryrun: "true" }}
    }
  });
  grunt.loadNpmTasks( "grunt-call-npm" );
};
