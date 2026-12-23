/**
 *  src/test/lib/02.02.options.instances.spec.js: grunt-call-npm
 *
 *  Tests for instances of classes in the option 'opts' (#120): Grunt copies
 *  them into plain objects, so these tests run real Grunt tasks instead of a
 *  stub for 'task.options()'.
 *
 *  Covers:
 *  - instances of classes in opts reach the plugin unchanged (real Grunt tasks)
 *  - templates and all other values still come from Grunt
 *  - the parameter grunt of getTaskOptions, also null and undefined
 *  - runTask with an AbortSignal in opts.signal (runs npm)
 *
 *//*
 *  Issues:
 *  - #120 bug: an AbortSignal in opts.signal does not reach spawn unchanged
 *  - #126 fix: the error message for invalid option values names the value
 *  - #133 test: use explicit Promise chains instead of async tests
 *  - #134 test: unify the file headers of the test files
 *  - #151 test: document the test suites: issues and covered test cases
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

const expect    = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "02.02.options.instances.spec.js", function () {
  const TASKNAME = "call_npm_instances";
  let   env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const callnpm = require( "../../lib/options/callnpm" );
  const tasks   = require( "../../lib/tasks/callnpm"   );

  /**
   *  Runs 'fn' with the task object that Grunt creates for the target 't' of
   *  a multitask with the configuration 'config'.
   *
   *  @param  {Object}   config configuration of the multitask
   *  @param  {Function} fn     receives the task object
   *  @return {Promise<any>}    the result of 'fn'
   */
  function withTask( config, fn ) {
    const grunt = env.grunt;
    return new Promise(( resolve, reject ) => {
      grunt.config.set( TASKNAME, config );
      grunt.registerMultiTask( TASKNAME, "Task for tests", function () {
        const done = this.async();
        Promise.resolve().then(() => fn( this ))
                         .then( resolve, reject )
                         .finally(() => { done(); });
      });
      grunt.task.run( `${ TASKNAME }:t` );
      grunt.task.start({ asyncDone: true });
    });
  }

  // resolves with the 'opts' that 'getTaskOptions' makes of the configuration
  const optsOf = ( config ) => withTask( config, ( task ) => callnpm.getTaskOptions( task, env.grunt ).opts );

  describe( "Instances in 'opts' reach the plugin unchanged (#120)", function () {
    const signal = new AbortController().signal;
    const other  = new AbortController().signal;

    it( "a signal of the target (#120)", function ( done ) {
        optsOf({ t: { options: { opts: { signal }}}})
          .then(( opts ) => {
                  expect( opts.signal === signal ).to.be( true );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "a signal of the task level, if the target has no options (#120)", function ( done ) {
        optsOf({ options: { opts: { signal }}, t: { }})
          .then(( opts ) => {
                  expect( opts.signal === signal ).to.be( true );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "a signal of the task level, if the target sets other options (#120)", function ( done ) {
        optsOf({ options: { opts: { signal }}, t: { options: { cmd: "help" }}})
          .then(( opts ) => {
                  expect( opts.signal === signal ).to.be( true );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "the signal of the target replaces the one of the task level (#120)", function ( done ) {
        optsOf({ options: { opts: { signal: other }}, t: { options: { opts: { signal }}}})
          .then(( opts ) => {
                  expect( opts.signal === signal ).to.be( true );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "'opts' of the target replaces the whole 'opts' of the task level (#120)", function ( done ) {
        optsOf({ options: { opts: { signal }}, t: { options: { opts: { timeout: 5 }}}})
          .then(( opts ) => {
                  expect( opts.timeout ).to.be( 5 );
                  expect( opts ).not.to.have.property( "signal" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "a stream in 'stdio' (#97)", function ( done ) {
        const stdio = [ "ignore", process.stdout, "inherit" ];
        optsOf({ t: { options: { opts: { stdio }}}})
          .then(( opts ) => {
                  expect( opts.stdio.length ).to.be( 3 );
                  expect( opts.stdio[ 0 ] ).to.be( "ignore" );
                  expect( opts.stdio[ 1 ] === process.stdout ).to.be( true );
                  expect( opts.stdio[ 2 ] ).to.be( "inherit" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });

  describe( "All other values still come from Grunt (#120)", function () {
    const signal = new AbortController().signal;

    it( "templates are replaced, also next to an instance (#120)", function ( done ) {
        optsOf({ t: { options: { opts: {
                 signal, cwd: "<%= 'a' + 'b' %>", stdio: [ "<%= 'ig' + 'nore' %>", process.stdout ],
                 env: { A: "<%= 1 + 1 %>" }}}}})
          .then(( opts ) => {
                  expect( opts.cwd        ).to.be( "ab"     );
                  expect( opts.stdio[ 0 ] ).to.be( "ignore" );
                  expect( opts.env        ).to.eql({ A: "2" });
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "a template for 'stdio' is replaced (#120)", function ( done ) {
        optsOf({ stdio: [ "ignore", "pipe" ],
                 t: { options: { opts: { stdio: `<%= ${ TASKNAME }.stdio %>` }}}})
          .then(( opts ) => {
                  expect( opts.stdio ).to.eql([ "ignore", "pipe" ]);
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "'env: process.env' is accepted and copied (#120)", function ( done ) {
        optsOf({ t: { options: { opts: { env: process.env }}}})
          .then(( opts ) => {
                  expect( opts.env === process.env ).to.be( false );
                  expect( Object.keys( opts.env ).length ).to.be( Object.keys( process.env ).length );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    [[ "the target",            { t: "<%= shared_120 %>" }                        ],
     [ "'options' of a target", { t: { options: "<%= shared_120.options %>" }}    ],
     [ "'opts' of a target",    { t: { options: { opts: "<%= shared_120.options.opts %>" }}}]].forEach(([ name, target ]) => {
      it( `a template for ${ name } does not fall back to the signal of the task level (#120)`, function ( done ) {
          env.grunt.config.set( "shared_120", { options: { opts: { signal: "marker" }}});
          optsOf({ options: { opts: { signal }}, ...target })
            .then(( opts ) => {
                    expect( opts.signal ).to.be( "marker" );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
    it( "an instance for a known option is rejected with its name (#120)", function ( done ) {
        const cwd = new AbortController().signal;
        optsOf({ t: { options: { opts: { cwd }}}})
          .then(( opts  ) => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error ).to.be.a( TypeError );
                  expect( error.message ).to.contain( "Invalid value for option 'opts.cwd': expected a non-empty string, got AbortSignal" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });

  describe( "Parameter 'grunt' of 'getTaskOptions' (#120)", function () {
    [ undefined, null ].forEach(( value ) => {
      it( `${ value }: the values of 'task.options()' apply (#120)`, function () {
          const task = { name: TASKNAME, target: "t", options: () => ({ opts: { timeout: 5 }})};
          expect( callnpm.getTaskOptions( task, value ).opts.timeout ).to.be( 5 );
      });
    });
  });

  describe( "'runTask' with 'opts.signal' (#120)", function () {
    const config = ( signal ) => ({ t: { options: { cmd: "--version", opts: { quiet: true, signal }}}});

    it( "runs npm if the signal is not aborted (#120)", function ( done ) {
        withTask( config( new AbortController().signal ), ( task ) => tasks.runTask( env.grunt, task ))
          .then(( value ) => {
                  expect( value.result.code ).to.be( 0 );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "gets rejected with the error of Node.js if the signal is aborted (#120)", function ( done ) {
        withTask( config( AbortSignal.abort()), ( task ) => tasks.runTask( env.grunt, task ))
          .then(( value ) => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error.name ).to.be( "AbortError" );
                  expect( error.code ).to.be( "ABORT_ERR"  );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });
});
