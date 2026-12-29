/**
 *  src/test/templates/readme/call_npm.js: grunt-call-npm
 *
 *  Copy of the example in section 'Usage' of README.md.
 *  src/test/lib/10.01.readme.examples.spec.js runs its targets,
 *  src/test/lib/10.02.readme.spec.js compares it with the README.
 *
 *//*
 *  Issues:
 *  - #249 test: compare the README examples with their tested copies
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

// file call_npm.js
module.exports = function ( grunt, options ) {
  return {
    options: {
      opts: {                     // options passed to Node.js 'child_process::spawn'
        quiet: true               // will execute 'npm help' silently
                                  // default: false
        // ...                    // any other option supported by 'child_process::spawn'
      }
    },
    default: {                    // target 'default' of Grunt multitask 'call_npm'
      options: {
        cmd:    "help"            // will run 'npm help'
      }
    },
    not_quiet_at_all: {           // target 'not_quiet_at_all' of Grunt multitask 'call_npm'
      options: {
        cmd:    "help",           // will run 'npm help'
        args:   [],               // arguments appended to 'npm help'
                                  // passed on unchanged, also arguments of newer npm versions
        dryrun: true,             // prints the command without executing it
        // exec: "/path/to/npm/bin/npm-cli.js", // runs a different npm (see "How npm is started")
        opts: {                   // replaces the 'opts' of the task level (see below)
          cwd:  "./path/to/pkg"   // working directory of the npm command
        }                         // default: process.cwd()
      }
    }
  };
};
