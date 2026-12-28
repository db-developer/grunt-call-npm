/**
 *  src/test/lib/03.00.tasks.callnpm.spec.js: grunt-call-npm
 *
 *  Tests for lib/tasks/callnpm.js
 *
 *  Covers:
 *  - the exports of the module
 *  - normal cases, errors and null or undefined parameters of spawnAsync,
 *    execute, runTask, createTaskFunction and registerMultiTask
 *  - real npm runs, the dry run, the messages with command and exit code or
 *    signal, and the absence of DEP0190 (in a fresh process)
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Task function is excluded from coverage and untested
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #6 DEP0190: shell: true with separate args when spawning npm
 *  - #58 test: drop the pre-Node-16 error messages, the async IIFEs and the console output in the tests
 *  - #42 test: align the spec files with the test conventions
 *  - #71 bug: the README example sets cwd where the task ignores it
 *  - #87 feat: option exec to run a different npm
 *  - #86 bug: a missing opts.cwd ends Grunt with a misleading error
 *  - #118 bug: the task does not name the command and the exit code if npm fails
 *  - #132 fix: toArgs is async without asynchronous work
 *  - #134 test: unify the file headers of the test files
 *  - #151 test: document the test suites: issues and covered test cases
 *  - #220 fix: the stack trace of a failed task is lost, also with --stack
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

const expect    = require( "expect.js"   );
const constants = require( "./00.00.constants" );

describe( "03.00.tasks.callnpm.spec.js - Testing module 'lib/tasks/callnpm.js'", function () {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const tasks   = require( "../../lib/tasks/callnpm"   );
  const callnpm = require( "../../lib/options/callnpm" );

  describe( "Testing exports of module 'callnpm'", function () {
    it( "Function 'execute' should exist (initial implementation)", function () {
        expect( tasks.execute ).not.to.be( undefined  );
        expect( tasks.execute ).not.to.be( null       );
        expect( tasks.execute ).to.be.a(   "function" );
    });
    it( "Function 'runTask' should exist (initial implementation)", function () {
        expect( tasks.runTask ).not.to.be( undefined  );
        expect( tasks.runTask ).not.to.be( null       );
        expect( tasks.runTask ).to.be.a(   "function" );
    });
    it( "Function 'registerMultiTask' should exist (initial implementation)", function () {
        expect( tasks.registerMultiTask ).not.to.be( undefined  );
        expect( tasks.registerMultiTask ).not.to.be( null       );
        expect( tasks.registerMultiTask ).to.be.a(   "function" );
    });
    it( "Function 'spawnAsync' should exist (#71)", function () {
        expect( tasks.spawnAsync ).not.to.be( undefined  );
        expect( tasks.spawnAsync ).not.to.be( null       );
        expect( tasks.spawnAsync ).to.be.a(   "function" );
    });
  });

  // grunt stub: records log messages and spawn configurations; 'spawn' answers with 'error' and 'result'
  function spawnstub( error, result ) {
    const calls = { ok: [ ], verbose: [ ], spawn: [ ]};
    return { calls,
             log:     { ok: ( msg ) => { calls.ok.push( msg );      }},
             verbose: { ok: ( msg ) => { calls.verbose.push( msg ); }},
             util:    { spawn: ( config, callback ) => { calls.spawn.push( config ); callback( error, result ); }}};
  }

  describe( "Testing function 'spawnAsync' of module 'callnpm'", function () {
    [ undefined, null ].forEach(( value ) => {
      it( `should get rejected if 'grunt' is ${ value }`, function ( done ) {
          tasks.spawnAsync( value, { })
               .then(( result ) => { done( new Error( "Should be rejected!" )); },
                     ( error  ) => {
                       // console.log( error );
                       expect( error ).to.be.a( TypeError );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
      it( `should get rejected if 'config' is ${ value } (#71)`, function ( done ) {
          tasks.spawnAsync( env.grunt, value )
               .then(( result ) => { done( new Error( "Should be rejected!" )); },
                     ( error  ) => {
                       // console.log( error );
                       expect( error ).to.be.a( TypeError );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should pass 'config' to 'grunt.util.spawn' and resolve with the result (#71)", function ( done ) {
        const config = { cmd: "node", args: [ ], opts: { }};
        const result = { code: 0 };
        const grunt  = spawnstub( null, result );
        tasks.spawnAsync( grunt, config )
             .then(( value ) => {
                     expect( value                  ).to.be( result );
                     expect( grunt.calls.spawn[ 0 ] ).to.be( config );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should get rejected with the error of 'grunt.util.spawn' (#71)", function ( done ) {
        const failure = new Error( "spawn failed" );
        tasks.spawnAsync( spawnstub( failure, { code: 1 }), { })
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error ).to.be( failure );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    // a config for the real 'grunt.util.spawn'; 'cmd' exits with code 0 if it is started
    const realconfig = ( cwd, cmd = process.execPath ) => ({ cmd, args: [ "-e", "0" ], opts: { cwd, stdio: "ignore" }});

    it( "should get rejected with a message that names a 'cwd' that does not exist (#86)", function ( done ) {
        tasks.spawnAsync( env.grunt, realconfig( "./does-not-exist" ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error            ).to.be.an( Error );
                     expect( error.message    ).to.be( "cwd: './does-not-exist' does not exist" );
                     expect( error.cause.code ).to.be( "ENOENT" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should get rejected with a message that names a 'cwd' that is a file (#86)", function ( done ) {
        // Windows reports this error with the event 'error', Linux throws it
        tasks.spawnAsync( env.grunt, realconfig( __filename ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error               ).to.be.an( Error );
                     expect( error.message       ).to.be( `cwd: '${ __filename }' is not a directory` );
                     expect( error.cause.syscall ).to.contain( "spawn" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    [ __dirname, undefined, null ].forEach(( cwd ) => {
      it( `should get rejected with the error of Node.js if 'cmd' does not exist and 'cwd' is ${ cwd && "a folder" } (#86)`, function ( done ) {
          tasks.spawnAsync( env.grunt, realconfig( cwd, "./no/such/command" ))
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error.code    ).to.be( "ENOENT" );
                       expect( error.message ).to.contain( "command ENOENT" );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
      it( `should resolve if the process ends with code 0 and 'cwd' is ${ cwd && "a folder" } (#86)`, function ( done ) {
          tasks.spawnAsync( env.grunt, realconfig( cwd ))
               .then(( result ) => {
                       expect( result.code ).to.be( 0 );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should name the 'cwd' if 'grunt.util.spawn' throws the error of the start (#86)", function ( done ) {
        const thrown = Object.assign( new Error( "spawn ENOTDIR" ), { code: "ENOTDIR", syscall: "spawn" });
        const grunt  = { util: { spawn: () => { throw thrown; }}};
        tasks.spawnAsync( grunt, realconfig( __filename ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error.message ).to.be( `cwd: '${ __filename }' is not a directory` );
                     expect( error.cause   ).to.be( thrown );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should pass on an error that does not come from the start of the process (#86)", function ( done ) {
        const thrown = new TypeError( "spawn threw" );
        const grunt  = { util: { spawn: () => { throw thrown; }}};
        tasks.spawnAsync( grunt, realconfig( "./does-not-exist" ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error ).to.be( thrown );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    // a config for the real 'grunt.util.spawn'; runs 'script' with Node.js in place of npm
    const scriptconfig = ( script, opts, npmcmd = "run" ) => ({ cmd: process.execPath, args: [ "-e", script ], npmcmd, opts });

    [ "ignore", "inherit", "pipe" ].forEach(( stdio ) => {
      it( `should name the npm command and the exit code if 'stdio' is '${ stdio }' (#118)`, function ( done ) {
          tasks.spawnAsync( env.grunt, scriptconfig( "process.exit( 3 )", { stdio }))
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error         ).to.be.an( Error );
                       expect( error.message ).to.be( "'npm run' failed with exit code 3" );
                       expect( error.cause   ).to.be.an( Error );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should append the captured output of stderr and keep the original error in 'cause' (#118)", function ( done ) {
        tasks.spawnAsync( env.grunt, scriptconfig( "console.error( 'some reason' ); process.exitCode = 1;", { stdio: "pipe" }))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error.message       ).to.be( "'npm run' failed with exit code 1:\nsome reason" );
                     expect( error.cause.message ).to.be( "some reason" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should name the signal if 'opts.timeout' ends the process (#118)", function ( done ) {
        tasks.spawnAsync( env.grunt, scriptconfig( "setTimeout(() => { }, 10000 )", { stdio: "ignore", timeout: 100 }))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error.message ).to.be( "'npm run' was ended by signal SIGTERM" );
                     expect( error.cause   ).to.be.an( Error );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    [ undefined, null ].forEach(( npmcmd ) => {
      it( `should name only npm if 'config.npmcmd' is ${ npmcmd } (#118)`, function ( done ) {
          tasks.spawnAsync( env.grunt, { ...scriptconfig( "process.exit( 3 )", { stdio: "ignore" }), npmcmd })
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       expect( error.message ).to.be( "npm failed with exit code 3" );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should pass on the error of Grunt if the command was not found (#118)", function ( done ) {
        // Grunt searches a command without a path itself and starts no process if it does not find it
        tasks.spawnAsync( env.grunt, { ...realconfig( __dirname, "no-such-command" ), npmcmd: "run" })
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error.message ).to.contain( "not found: no-such-command" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
  });
  describe( "Testing function 'execute' of module 'callnpm'", function () {
    // returns a new valid parameter 'obj'
    const execobj = ( dryrun ) => ({ cmd: "node", args: [ "npm-cli.js", "help" ], dryrun,
                                     opts: { ...callnpm.getOptions(), cwd: "./path/to/pkg" }});

    it( "should log with 'grunt.log.ok' and not spawn if 'dryrun' is true (#71)", function ( done ) {
        const grunt = spawnstub( null, { code: 0 });
        tasks.execute( grunt, env.task, execobj( true ))
             .then(( value ) => {
                     expect( grunt.calls.ok      ).to.eql([ "Will execute (stdio: 'inherit'): node npm-cli.js help" ]);
                     expect( grunt.calls.verbose ).to.eql([ ]);
                     expect( grunt.calls.spawn   ).to.eql([ ]);
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    [ undefined, null, false ].forEach(( dryrun ) => {
      it( `should log with 'grunt.verbose.ok' and spawn in 'opts.cwd' if 'dryrun' is ${ dryrun } (#71)`, function ( done ) {
          const result = { code: 0 };
          const grunt  = spawnstub( null, result );
          tasks.execute( grunt, env.task, execobj( dryrun ))
               .then(( value ) => {
                       expect( grunt.calls.ok      ).to.eql([ ]);
                       expect( grunt.calls.verbose ).to.eql([ "Will execute (stdio: 'inherit'): node npm-cli.js help" ]);
                       expect( grunt.calls.spawn.length          ).to.be( 1 );
                       expect( grunt.calls.spawn[ 0 ].opts.cwd ).to.be( "./path/to/pkg" );
                       expect( value.result        ).to.be( result );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should get rejected if npm exits with a code other than 0 (#71)", function ( done ) {
        const options = { cmd: "no-such-npm-command", args: [ ], dryrun: false,
                          opts: { ...callnpm.getOptions(), stdio: "pipe" }};
        tasks.execute( env.grunt, env.task, callnpm.toArgs( env.grunt, env.task, options ))
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error ).to.be.an( Error );
                       expect( error.message ).to.be( "'npm no-such-npm-command' failed with exit code 1" );
                       done();
                })
               .catch(( error ) => { done( error ); });
    }).timeout( 16000 );
    it( "should name the npm command but not its arguments if 'opts.quiet' is true (#118)", function ( done ) {
        const options = { cmd: "run", args: [ "no-such-script" ], opts: { quiet: true }};
        tasks.runTask( env.grunt, { options: () => options })
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error.message ).to.be( "'npm run' failed with exit code 1" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    }).timeout( 16000 );
    it( "should be callable without parameters but get rejected (initial implementation)", function ( done ) {
        const errmsg = "execute: Missing property 'obj.cmd'.";
        tasks.execute()
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should get rejected if 'obj' is null", function ( done ) {
        const errmsg  = "execute: Missing property 'obj.cmd'.";
        tasks.execute( env.grunt, env.task, null )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    [ undefined, null ].forEach(( value ) => {
      it( `should get rejected if 'grunt' is ${ value }`, function ( done ) {
          const obj = callnpm.toArgs( env.grunt, env.task );
          obj.dryrun = true;
          tasks.execute( value, env.task, obj )
               .then(( result ) => { done( new Error( "Should be rejected!" )); },
                     ( error  ) => {
                       // console.log( error );
                       expect( error ).to.be.a( TypeError );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should be callable with parameter 'obj' {object} but get rejected (0) (initial implementation)", function ( done ) {
        const cmd     = "dummy";
        const errmsg  = "execute: Missing property 'obj.args'.";
        tasks.execute( undefined, undefined, { cmd })
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameter 'obj' {object} but get rejected (1) (initial implementation)", function ( done ) {
        const cmd     = "dummy";
        const args    = [ ];
        const errmsg  = "execute: Missing property 'obj.opts'.";
        tasks.execute( undefined, undefined, { cmd, args })
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameter 'obj' {object} but get rejected (2) (initial implementation)", function ( done ) {
        const cmd     = "dummy";
        const args    = [ ];
        const opts    = { };
        const errmsg  = "execute: Missing property 'obj.opts.env'.";
        tasks.execute( undefined, undefined, { cmd, args, opts })
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected (missing obj.opts.cwd) (initial implementation)", function ( done ) {
        const obj     = callnpm.toArgs( env.grunt, env.task );
        const errmsg  = "execute: Missing property 'obj.opts.cwd'.";
        delete obj.opts.cwd;
        tasks.execute( env.grunt, env.task, obj )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected (missing obj.opts.stdio) (initial implementation)", function ( done ) {
        const obj     = callnpm.toArgs( env.grunt, env.task );
        const errmsg  = "execute: Missing property 'obj.opts.stdio'.";
        delete obj.opts.stdio;
        tasks.execute( env.grunt, env.task, obj )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (dryrun === true, opts.quiet === false)", function ( done ) {
        const obj = callnpm.toArgs( env.grunt, env.task );
        obj.dryrun      = true;
        obj.opts.quiet  = false;
        // console.log( "===>", obj );
        tasks.execute( env.grunt, env.task, obj )
             .then(( value ) => {
                     // console.log( value );
                     expect( value.opts.stdio ).to.be( "inherit" );
                     expect( value.result     ).to.be( undefined );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (dryrun === true, missing obj.opts.quiet)", function ( done ) {
        const obj = callnpm.toArgs( env.grunt, env.task );
        obj.dryrun      = true;
        delete obj.opts.quiet;
        // console.log( "===>", obj );
        tasks.execute( env.grunt, env.task, obj )
             .then(( value ) => {
                     // console.log( value );
                     expect( value.opts.stdio ).to.be( "inherit" );
                     expect( value.result     ).to.be( undefined );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (dryrun === true, opts.quiet === false, opts.stdio === 'ignore')", function ( done ) {
        const obj = callnpm.toArgs( env.grunt, env.task );
        obj.dryrun      = true;
        obj.opts.quiet  = false;
        obj.opts.stdio  = "ignore";
        // console.log( "===>", obj );
        tasks.execute( env.grunt, env.task, obj )
             .then(( value ) => {
                     // console.log( value );
                     expect( value.opts.stdio ).to.be( "ignore" );
                     expect( value.result     ).to.be( undefined );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (opts.quiet === true changes opts.stdio from 'inherit' to 'ignore')", function ( done ) {
        const obj = callnpm.toArgs( env.grunt, env.task );
        obj.opts.quiet  = true;
        obj.opts.stdio  = "inherit";
        // console.log( "===>", obj );
        tasks.execute( env.grunt, env.task, obj )
             .then(( value ) => {
                     // console.log( value );
                     expect( value.opts.stdio ).to.be( "ignore" );
                     expect( value.result     ).to.be.an( "object" );
                     done();
              })
             .catch(( error ) => { /* console.error( error ); */ done( error ); });
    }).timeout( 16000 );
    it( "should pass an argument that contains a space to npm unchanged (issue #6)", function ( done ) {
        // 'npm config get "zz qq"' prints 'undefined'; split into two
        // arguments it would print 'zz=undefined' and 'qq=undefined'
        const options = { cmd: "config", args: [ "get", "zz qq" ], dryrun: false,
                          opts: { ...callnpm.getOptions(), stdio: "pipe" }};
        tasks.execute( env.grunt, env.task, callnpm.toArgs( env.grunt, env.task, options ))
               .then(( value ) => {
                       expect( value.result.stdout ).to.be( "undefined" );
                       done();
                })
               .catch(( error ) => { done( error ); });
    }).timeout( 16000 );
    it( "should not emit the deprecation warning DEP0190 (issue #6)", function () {
        // Node.js emits a deprecation warning only once per process, so
        // the check runs 'npm help' through 'execute' in a fresh process
        const path    = require( "path" );
        const script  = [
          `const grunt   = require( "grunt" );`,
          `const callnpm = require( ${ JSON.stringify( path.resolve( __dirname, "../../lib/options/callnpm" )) });`,
          `const tasks   = require( ${ JSON.stringify( path.resolve( __dirname, "../../lib/tasks/callnpm"   )) });`,
          `const options = { cmd: "help", args: [ ], dryrun: false,`,
          `                  opts: { ...callnpm.getOptions(), stdio: "ignore" }};`,
          `tasks.execute( grunt, { }, callnpm.toArgs( grunt, { }, options ))`,
          `     .catch(( error ) => { console.error( error ); process.exitCode = 1; });`
        ].join( "\n" );
        const result  = require( "child_process" ).spawnSync( process.execPath, [ "-e", script ],
                                                             { encoding: "utf8" });
        expect( result.status ).to.be( 0 );
        expect( result.stderr ).not.to.contain( "DEP0190" );
    }).timeout( 16000 );
  });
  describe( "Testing function 'runTask' of module 'callnpm'", function () {
    it( "should be callable without parameters but get rejected (initial implementation)", function ( done ) {
        const errmsg = "callnpm.js - Function 'toArgs': missing parameter 'grunt'.";
        tasks.runTask()
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable without parameter 'task' {task} but get rejected (initial implementation)", function ( done ) {
        const errmsg = "callnpm.js - Function 'toArgs': missing parameter 'task'.";
        tasks.runTask( env.grunt )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should get rejected if 'grunt' is null", function ( done ) {
        const errmsg  = "callnpm.js - Function 'toArgs': missing parameter 'grunt'.";
        tasks.runTask( null, env.task )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should get rejected if 'task' is null", function ( done ) {
        const errmsg  = "callnpm.js - Function 'toArgs': missing parameter 'task'.";
        tasks.runTask( env.grunt, null )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error ).to.be.an( Error );
                     expect( error.message ).to.be( errmsg );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should spawn the npm of option 'exec' (issue #87)", function ( done ) {
        const exec  = "/opt/other npm/bin/npm-cli.js";
        const grunt = spawnstub( null, { code: 0 });
        tasks.runTask( grunt, { options: () => ({ exec, cmd: "config", args: [ "get", "prefix" ]})})
             .then(( value ) => {
                     // console.log( value );
                     expect( grunt.calls.spawn[ 0 ].cmd  ).to.be( process.execPath );
                     expect( grunt.calls.spawn[ 0 ].args ).to.eql([ exec, "config", "get", "prefix" ]);
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt} and 'task' {task} and resolve", function ( done ) {
        tasks.runTask( env.grunt, env.task )
             .then(( value ) => {
                     // console.log( value );
                     expect( value.opts.stdio ).to.be( "ignore" );
                     expect( value.result     ).to.be.an( "object" );
                     done();
              })
             .catch(( error ) => { /* console.error( error ); */ done( error ); });
    }).timeout( 8000 );
  });
  describe( "Testing function 'createTaskFunction' of module 'callnpm'", function () {

    // grunt stub: records every call of grunt.log.error
    function gruntstub() {
      const errors = [ ];
      return { errors, log: { error: ( error ) => { errors.push( error ); }}};
    }

    // task stub: records the calls of task.async() and of the done callback
    function taskstub() {
      const calls = { async: 0, done: [ ]};
      let   ondone;
      const finished = new Promise(( resolve ) => { ondone = resolve; });
      const task = {
        async: () => {
          calls.async++;
          return ( ...args ) => { calls.done.push( args ); ondone( args ); };
        }
      };
      return { calls, finished, task };
    }

    // run stub: returns a promise the test settles itself
    function deferredrun() {
      const deferred = { calls: [ ]};
      deferred.promise = new Promise(( resolve, reject ) => {
        deferred.resolve = resolve;
        deferred.reject  = reject;
      });
      deferred.run = ( grunt, task ) => { deferred.calls.push({ grunt, task }); return deferred.promise; };
      return deferred;
    }

    // replaces 'runTask' of the tasks module while 'fn' runs
    function withRunTask( runTask, fn ) {
      const original = tasks.runTask;
      tasks.runTask = runTask;
      return Promise.resolve().then( fn ).finally(() => { tasks.runTask = original; });
    }

    // lets pending promise callbacks run
    const tick = () => new Promise(( resolve ) => { setImmediate( resolve ); });

    it( "Function 'createTaskFunction' should exist (#8)", function () {
        expect( tasks.createTaskFunction ).not.to.be( undefined  );
        expect( tasks.createTaskFunction ).not.to.be( null       );
        expect( tasks.createTaskFunction ).to.be.a(   "function" );
    });
    [ undefined, null ].forEach(( value ) => {
      it( `should throw TypeError if 'grunt' is ${ value } (#8)`, function () {
          expect(() => { tasks.createTaskFunction( value ); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "createTaskFunction: missing parameter 'grunt'" );
          });
      });
      it( `should use 'runTask' if 'run' is ${ value } (#8)`, function ( done ) {
          const calls = [ ];
          const grunt = gruntstub();
          const t     = taskstub();
          withRunTask(( g, task ) => { calls.push({ grunt: g, task }); return Promise.resolve(); },
                      () => {
                        tasks.createTaskFunction( grunt, value ).call( t.task );
                        return t.finished;
                      })
            .then(() => {
                    expect( calls.length     ).to.be( 1      );
                    expect( calls[ 0 ].grunt ).to.be( grunt  );
                    expect( calls[ 0 ].task  ).to.be( t.task );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
    it( "should return a function (#8)", function () {
        expect( tasks.createTaskFunction( gruntstub(), deferredrun().run )).to.be.a( "function" );
    });
    it( "should call 'task.async()' when the task runs (#8)", function () {
        const t = taskstub();
        tasks.createTaskFunction( gruntstub(), deferredrun().run ).call( t.task );
        expect( t.calls.async ).to.be( 1 );
    });
    it( "should pass 'grunt' and the task to 'run' (#8)", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        tick().then(() => {
                expect( deferred.calls.length     ).to.be( 1      );
                expect( deferred.calls[ 0 ].grunt ).to.be( grunt  );
                expect( deferred.calls[ 0 ].task  ).to.be( t.task );
                done();
               })
              .catch(( error ) => { done( error ); });
    });
    it( "should not finish the task before 'run' has settled (#8)", function ( done ) {
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
        tick().then(() => {
                expect( t.calls.done.length ).to.be( 0 );
                deferred.resolve();
                return t.finished;
               })
              .then(() => {
                expect( t.calls.done.length ).to.be( 1 );
                done();
               })
              .catch(( error ) => { done( error ); });
    });
    it( "should call 'done()' without arguments if 'run' resolves (#8)", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.resolve( "some result" );
        t.finished.then(( args ) => {
                    expect( args         ).to.eql( [ ] );
                    expect( grunt.errors ).to.eql( [ ] );
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    it( "should pass the error to 'done' without logging it if 'run' rejects (#220)", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        const failure  = new Error( "run failed" );
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.reject( failure );
        t.finished.then(( args ) => {
                    expect( args.length  ).to.be( 1       );
                    expect( args[ 0 ]    ).to.be( failure );
                    expect( grunt.errors ).to.eql( [ ]    ); // Grunt reports the error
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    it( "should pass the error to 'done' without logging it if 'run' throws (#220)", function ( done ) {
        const grunt   = gruntstub();
        const t       = taskstub();
        const failure = new Error( "run failed" );
        tasks.createTaskFunction( grunt, () => { throw failure; }).call( t.task );
        t.finished.then(( args ) => {
                    expect( args.length  ).to.be( 1       );
                    expect( args[ 0 ]    ).to.be( failure );
                    expect( grunt.errors ).to.eql( [ ]    ); // Grunt reports the error
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    [ undefined, null, "run failed" ].forEach(( value ) => {
      it( `should pass an Error to 'done' if 'run' rejects with ${ JSON.stringify( value )} (#220)`, function ( done ) {
          const deferred = deferredrun();
          const t        = taskstub();
          tasks.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
          deferred.reject( value );
          t.finished.then(( args ) => {
                      expect( args.length       ).to.be( 1 );
                      expect( args[ 0 ]         ).to.be.an( Error );
                      expect( args[ 0 ].message ).to.be( String( value ));
                      done();
                     })
                    .catch(( error ) => { done( error ); });
      });
    });
    it( "should register a task function created by 'createTaskFunction' (#8)", function ( done ) {
        let   callArgs;
        const grunt = gruntstub();
        grunt.registerMultiTask = ( ...args ) => { callArgs = args; };
        tasks.registerMultiTask( grunt );
        expect( callArgs[ 2 ]).to.be.a( "function" );
        const t = taskstub();
        callArgs[ 2 ].call( t.task );
        expect( t.calls.async ).to.be( 1 );
        // the stubs provide neither grunt API nor task options, so the real 'runTask' fails
        t.finished.then(( args ) => {
                    expect( args.length ).to.be( 1 );
                    expect( args[ 0 ]   ).to.be.an( Error );
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
  });

  describe( "Testing function 'registerMultiTask' of module 'callnpm'", function () {
    it( "should not be callable without parameters (initial implementation)", function () {
        expect(() => { tasks.registerMultiTask(); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should not be callable if 'grunt' is null", function () {
        expect(() => { tasks.registerMultiTask( null ); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should be callable with parameter 'grunt' {grunt} (initial implementation)", function () {
        expect(() => { tasks.registerMultiTask( env.grunt ); }).not.to.throwException();
    });
  });
});
