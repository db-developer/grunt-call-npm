/**
 *  src/test/lib/10.01.readme.examples.spec.js: grunt-call-npm
 *
 *  Tests of the code examples in README.md. The tests hold copies of the
 *  examples and do not read the README. What an example leaves out is added
 *  in its test, with a comment. The examples of the command line, e.g.
 *  'DRYRUN= grunt call_npm', run in src/test/package/90.01.package.spec.js.
 *
 *  Covers:
 *  - section 'Usage': both targets of the configuration, run by Grunt
 *  - section 'Option values': dryrun from another environment variable
 *  - section 'Dry run': a target that always runs, also with DRYRUN=true
 *  - section 'How npm is started': exec with the path of the package npm
 *
 *//*
 *  Issues:
 *  - #247 ci: run the tests only for changes that can affect them
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const { createRequire } = require( "module"    );
const expect            = require( "expect.js" );
const constants         = require( "./00.00.constants" );

describe( "10.01.readme.examples.spec.js", function () {
  const TASKNAME = "call_npm_readme";
  let   env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const callnpm = require( "../../lib/options/callnpm" );
  const tasks   = require( "../../lib/tasks/callnpm"   );

  /**
   *  Runs a target of the example with the task object that Grunt creates for
   *  it, so that Grunt merges the options of the task level and of the target.
   *
   *  @param  {Object} config configuration of the multitask
   *  @param  {string} target the target to run
   *  @return {Promise<Object>} the result of 'runTask'
   */
  function run( config, target ) {
    const grunt = env.grunt;
    return new Promise(( resolve, reject ) => {
      grunt.config.set( TASKNAME, config );
      grunt.registerMultiTask( TASKNAME, "Task for tests", function () {
        const done = this.async();
        tasks.runTask( grunt, this ).then( resolve, reject )
                                    .finally(() => { done(); });
      });
      grunt.task.run( `${ TASKNAME }:${ target }` );
      grunt.task.start({ asyncDone: true });
    });
  }

  describe( "Testing the example of 'Usage' (#247)", function () {
    const call_npm = {
      options: {
        opts: {
          quiet: true
        }
      },
      default: {
        options: {
          cmd:    "help"
        }
      },
      not_quiet_at_all: {
        options: {
          cmd:    "help",
          args:   [],
          dryrun: true,
          opts: {
            cwd:  "./path/to/pkg"
          }
        }
      }
    };

    it( "target 'default' should run 'npm help' silently (#247)", function ( done ) {
        run( call_npm, "default" )
          .then(( value ) => {
                  expect( value.npmcmd      ).to.be( "help"   );
                  expect( value.opts.stdio  ).to.be( "ignore" );
                  expect( value.result.code ).to.be( 0 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    }).timeout( 16000 );
    it( "target 'not_quiet_at_all' should be a dry run and not be quiet (#247)", function ( done ) {
        run( call_npm, "not_quiet_at_all" )
          .then(( value ) => {
                  expect( value.npmcmd     ).to.be( "help" );
                  expect( value.dryrun     ).to.be( true   );
                  expect( value.result     ).to.be( undefined );
                  expect( value.opts.cwd   ).to.be( "./path/to/pkg" );
                  expect( value.opts.stdio ).to.be( "inherit" );   // 'opts' replaces 'quiet: true' of the task level
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });

  describe( "Testing the example of 'Option values' (#247)", function () {
    const original = process.env.CALL_NPM_DRYRUN;

    afterEach( function () {
      if ( original === undefined ) { delete process.env.CALL_NPM_DRYRUN;     }
      else                          { process.env.CALL_NPM_DRYRUN = original; }
    });

    [[ undefined, false ], [ "true", true ], [ "false", false ]].forEach(([ value, dryrun ]) => {
      it( `'dryrun' should be ${ dryrun } if CALL_NPM_DRYRUN is ${ value } (#247)`, function () {
          if ( value === undefined ) { delete process.env.CALL_NPM_DRYRUN;  }
          else                       { process.env.CALL_NPM_DRYRUN = value; }

          const target = {
            options: { dryrun: process.env.CALL_NPM_DRYRUN === "true" }
          };

          expect( callnpm.getTaskOptions({ options: () => target.options }).dryrun ).to.be( dryrun );
      });
    });
  });

  describe( "Testing the example of 'Dry run' (#247)", function () {
    // 00.01.initial.spec.js removes DRYRUN for the whole test run
    before( function () { process.env.DRYRUN = "true"; });
    after(  function () { delete process.env.DRYRUN;   });

    it( "target 'always' should run npm, also with DRYRUN=true (#247)", function ( done ) {
        const call_npm = {
          always: { options: { cmd: "config", args: [ "get", "prefix" ], dryrun: false }}
        };

        run( call_npm, "always" )
          .then(( value ) => {
                  expect( value.dryrun      ).to.be( undefined );
                  expect( value.result.code ).to.be( 0 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    }).timeout( 16000 );
  });

  describe( "Testing the example of 'How npm is started' (#247)", function () {
    it( "'exec' should run the 'npm-cli.js' of the package npm (#247)", function ( done ) {
        // npm is no devDependency of this project: the package npm of the
        // Node.js installation stands in for it
        const require = createRequire( callnpm.getNpmCli());

        const path   = require( "path" );
        const npmdir = path.dirname( require.resolve( "npm/package.json" ));
        const target = {
          options: { exec: path.join( npmdir, "bin", "npm-cli.js" )}
        };
        // the example shows no command
        target.options.cmd  = "--version";
        target.options.opts = { quiet: true };

        run({ target }, "target" )
          .then(( value ) => {
                  expect( value.args        ).to.eql([ target.options.exec, "--version" ]);
                  expect( value.result.code ).to.be( 0 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    }).timeout( 16000 );
  });
});
