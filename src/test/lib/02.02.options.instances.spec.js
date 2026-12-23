/**
 *  src/test/lib/02.02.options.instances.spec.js: grunt-call-npm
 *
 *  Tests for instances of classes in the option 'opts' (#120): Grunt copies
 *  them into plain objects, so these tests run real Grunt tasks instead of a
 *  stub for 'task.options()'.
 *
 *//*
 *  © 2026, db-developer.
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

    it( "a signal of the target", async function () {
        const opts = await optsOf({ t: { options: { opts: { signal }}}});
        expect( opts.signal === signal ).to.be( true );
    });
    it( "a signal of the task level, if the target has no options", async function () {
        const opts = await optsOf({ options: { opts: { signal }}, t: { }});
        expect( opts.signal === signal ).to.be( true );
    });
    it( "a signal of the task level, if the target sets other options", async function () {
        const opts = await optsOf({ options: { opts: { signal }}, t: { options: { cmd: "help" }}});
        expect( opts.signal === signal ).to.be( true );
    });
    it( "the signal of the target replaces the one of the task level", async function () {
        const opts = await optsOf({ options: { opts: { signal: other }}, t: { options: { opts: { signal }}}});
        expect( opts.signal === signal ).to.be( true );
    });
    it( "'opts' of the target replaces the whole 'opts' of the task level", async function () {
        const opts = await optsOf({ options: { opts: { signal }}, t: { options: { opts: { timeout: 5 }}}});
        expect( opts.timeout ).to.be( 5 );
        expect( opts ).not.to.have.property( "signal" );
    });
    it( "a stream in 'stdio'", async function () {
        const stdio = [ "ignore", process.stdout, "inherit" ];
        const opts  = await optsOf({ t: { options: { opts: { stdio }}}});
        expect( opts.stdio.length ).to.be( 3 );
        expect( opts.stdio[ 0 ] ).to.be( "ignore" );
        expect( opts.stdio[ 1 ] === process.stdout ).to.be( true );
        expect( opts.stdio[ 2 ] ).to.be( "inherit" );
    });
  });

  describe( "All other values still come from Grunt (#120)", function () {
    const signal = new AbortController().signal;

    it( "templates are replaced, also next to an instance", async function () {
        const opts = await optsOf({ t: { options: { opts: {
                       signal, cwd: "<%= 'a' + 'b' %>", stdio: [ "<%= 'ig' + 'nore' %>", process.stdout ],
                       env: { A: "<%= 1 + 1 %>" }}}}});
        expect( opts.cwd        ).to.be( "ab"     );
        expect( opts.stdio[ 0 ] ).to.be( "ignore" );
        expect( opts.env        ).to.eql({ A: "2" });
    });
    it( "a template for 'stdio' is replaced", async function () {
        const opts = await optsOf({ stdio: [ "ignore", "pipe" ],
                                    t: { options: { opts: { stdio: `<%= ${ TASKNAME }.stdio %>` }}}});
        expect( opts.stdio ).to.eql([ "ignore", "pipe" ]);
    });
    it( "'env: process.env' is accepted and copied", async function () {
        const opts = await optsOf({ t: { options: { opts: { env: process.env }}}});
        expect( opts.env === process.env ).to.be( false );
        expect( Object.keys( opts.env ).length ).to.be( Object.keys( process.env ).length );
    });
    [[ "the target",            { t: "<%= shared_120 %>" }                        ],
     [ "'options' of a target", { t: { options: "<%= shared_120.options %>" }}    ],
     [ "'opts' of a target",    { t: { options: { opts: "<%= shared_120.options.opts %>" }}}]].forEach(([ name, target ]) => {
      it( `a template for ${ name } does not fall back to the signal of the task level`, async function () {
          env.grunt.config.set( "shared_120", { options: { opts: { signal: "marker" }}});
          const opts = await optsOf({ options: { opts: { signal }}, ...target });
          expect( opts.signal ).to.be( "marker" );
      });
    });
    it( "an instance for a known option is rejected with its name", async function () {
        const cwd = new AbortController().signal;
        await optsOf({ t: { options: { opts: { cwd }}}}).then(
          ( ) => { throw new Error( "Should be rejected!" ); },
          ( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.contain( "Invalid value for option 'opts.cwd': expected a non-empty string, got AbortSignal" );
          });
    });
  });

  describe( "Parameter 'grunt' of 'getTaskOptions' (#120)", function () {
    [ undefined, null ].forEach(( value ) => {
      it( `${ value }: the values of 'task.options()' apply`, function () {
          const task = { name: TASKNAME, target: "t", options: () => ({ opts: { timeout: 5 }})};
          expect( callnpm.getTaskOptions( task, value ).opts.timeout ).to.be( 5 );
      });
    });
  });

  describe( "'runTask' with 'opts.signal' (#120)", function () {
    const config = ( signal ) => ({ t: { options: { cmd: "--version", opts: { quiet: true, signal }}}});

    it( "runs npm if the signal is not aborted", async function () {
        const value = await withTask( config( new AbortController().signal ),
                                      ( task ) => tasks.runTask( env.grunt, task ));
        expect( value.result.code ).to.be( 0 );
    });
    it( "gets rejected with the error of Node.js if the signal is aborted", async function () {
        await withTask( config( AbortSignal.abort()), ( task ) => tasks.runTask( env.grunt, task )).then(
          ( ) => { throw new Error( "Should be rejected!" ); },
          ( error ) => {
            expect( error.name ).to.be( "AbortError" );
            expect( error.code ).to.be( "ABORT_ERR"  );
          });
    });
  });
});
