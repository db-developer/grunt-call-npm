/**
 *  © 2024, slashtasks.org.
 */
const expect    = require( "expect.js"   );

( async function() {
  const constants = require( "./00.00.constants" );
  const env       = await constants.env;

  describe( "03.00.tasks.callnpm.spec.js - Testing module 'lib/task/callnpm.js'", () => {
    const tasks         = require( "../../lib/tasks/callnpm"   );
    const callnpm = require( "../../lib/options/callnpm" );

    describe( "Testing exports of module 'callnpm'", () => {
      it( "Function 'execute' should exist", () => {
          expect( tasks.execute ).not.to.be( undefined  );
          expect( tasks.execute ).not.to.be( null       );
          expect( tasks.execute ).to.be.a(   "function" );
      });
      it( "Function 'runTask' should exist", () => {
          expect( tasks.runTask ).not.to.be( undefined  );
          expect( tasks.runTask ).not.to.be( null       );
          expect( tasks.runTask ).to.be.a(   "function" );
      });
      it( "Function 'registerMultiTask' should exist", () => {
          expect( tasks.registerMultiTask ).not.to.be( undefined  );
          expect( tasks.registerMultiTask ).not.to.be( null       );
          expect( tasks.registerMultiTask ).to.be.a(   "function" );
      });
    });
    describe( "Testing function 'execute' of module 'callnpm'", () => {
      it( "should be callable without parameters but get rejected", ( done ) => {
          const errmsg = "execute: Missing property 'obj.cmd'.";
          expect(() => { tasks.execute()
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameter 'obj' {object} but get rejected (0)", ( done ) => {
          const cmd     = "dummy";
          const errmsg  = "execute: Missing property 'obj.args'.";
          expect(() => { tasks.execute( undefined, undefined, { cmd })
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameter 'obj' {object} but get rejected (1)", ( done ) => {
          const cmd     = "dummy";
          const args    = [ ];
          const errmsg  = "execute: Missing property 'obj.opts'.";
          expect(() => { tasks.execute( undefined, undefined, { cmd, args })
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameter 'obj' {object} but get rejected (2)", ( done ) => {
          const cmd     = "dummy";
          const args    = [ ];
          const opts    = { };
          const errmsg  = "execute: Missing property 'obj.opts.env'.";
          expect(() => { tasks.execute( undefined, undefined, { cmd, args, opts })
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected (missing obj.opts.cwd)", ( done ) => {
          const promise = callnpm.toArgs( env.grunt, env.task );
          const errmsg  = "execute: Missing property 'obj.opts.cwd'.";
          expect(() => { promise.then(( obj ) => {
                           delete obj.opts.cwd;
                           return tasks.execute( env.grunt, env.task, obj )
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               });
                         }).catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected (missing obj.opts.stdio)", ( done ) => {
          const promise = callnpm.toArgs( env.grunt, env.task );
          const errmsg  = "execute: Missing property 'obj.opts.stdio'.";
          expect(() => { promise.then(( obj ) => {
                           delete obj.opts.stdio;
                           return tasks.execute( env.grunt, env.task, obj )
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               });
                         }).catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (dryrun === true, opts.quiet === true)", ( done ) => {
          const promise = callnpm.toArgs( env.grunt, env.task );
          expect(() => { promise.then(( obj ) => {
                          obj.dryrun      = true;
                          obj.opts.quiet  = false;
                          // console.log( "===>", obj );
                          return tasks.execute( env.grunt, env.task, obj )
                                      .then(( value ) => {
                                              // console.log( value );
                                              done();
                                       });
                         }).catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (delete obj.opts.quiet)", ( done ) => {
          const promise = callnpm.toArgs( env.grunt, env.task );
          expect(() => { promise.then(( obj ) => {
                          obj.dryrun      = true;
                          delete obj.opts.quiet;
                          // console.log( "===>", obj );
                          return tasks.execute( env.grunt, env.task, obj )
                                      .then(( value ) => {
                                              // console.log( value );
                                              done();
                                       });
                         }).catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (dryrun === true, opts.stdio === 'ignore')", ( done ) => {
          const promise = callnpm.toArgs( env.grunt, env.task );
          expect(() => { promise.then(( obj ) => {
                          obj.dryrun      = true;
                          obj.opts.stdio  = "ignore";
                          // console.log( "===>", obj );
                          return tasks.execute( env.grunt, env.task, obj )
                                      .then(( value ) => {
                                              // console.log( value );
                                              done();
                                       });
                         }).catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (opts.quiet === true, opts.stdio  = 'ignore')", ( done ) => {
          const promise = callnpm.toArgs( env.grunt, env.task );
          expect(() => { promise.then(( obj ) => {
                          obj.opts.quiet  = true;
                          obj.opts.stdio  = "ignore";
                          // console.log( "===>", obj );
                          return tasks.execute( env.grunt, env.task, obj )
                                      .then(( value ) => {
                                              // console.log( value );
                                              done();
                                       });
                         }).catch(( error ) => { console.error( error ); done( error ); });
                       }).not.to.throwException();
      }).timeout( 16000 );
      it( "should pass an argument that contains a space to npm unchanged (issue #6)", async () => {
          // 'npm config get "zz qq"' prints 'undefined'; split into two
          // arguments it would print 'zz=undefined' and 'qq=undefined'
          const options = { cmd: "config", args: [ "get", "zz qq" ], dryrun: false,
                            opts: { ...callnpm.getOptions(), stdio: "pipe" }};
          const obj     = await callnpm.toArgs( env.grunt, env.task, options );
          const value   = await tasks.execute( env.grunt, env.task, obj );
          expect( value.result.stdout === "undefined" ).to.be.ok();
      }).timeout( 16000 );
      it( "should not emit the deprecation warning DEP0190 (issue #6)", () => {
          // Node.js emits a deprecation warning only once per process, so
          // the check runs 'npm help' through 'execute' in a fresh process
          const path    = require( "path" );
          const script  = [
            `const grunt   = require( "grunt" );`,
            `const callnpm = require( ${ JSON.stringify( path.resolve( __dirname, "../../lib/options/callnpm" )) });`,
            `const tasks   = require( ${ JSON.stringify( path.resolve( __dirname, "../../lib/tasks/callnpm"   )) });`,
            `const options = { cmd: "help", args: [ ], dryrun: false,`,
            `                  opts: { ...callnpm.getOptions(), stdio: "ignore" }};`,
            `callnpm.toArgs( grunt, { }, options )`,
            `       .then(( obj ) => tasks.execute( grunt, { }, obj ))`,
            `       .catch(( error ) => { console.error( error ); process.exitCode = 1; });`
          ].join( "\n" );
          const result  = require( "child_process" ).spawnSync( process.execPath, [ "-e", script ],
                                                               { encoding: "utf8" });
          expect( result.status ).to.be( 0 );
          expect( result.stderr ).not.to.contain( "DEP0190" );
      }).timeout( 16000 );
    });
    describe( "Testing function 'runTask' of module 'callnpm'", () => {
      it( "should be callable without parameters but get rejected", ( done ) => {
          const errmsg = "callnpm.js - Function 'toArgs': missing parameter 'grunt'.";
          expect(() => { tasks.runTask()
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable without parameter 'grunt' {grunt} but get rejected", ( done ) => {
          const errmsg = "callnpm.js - Function 'toArgs': missing parameter 'task'.";
          expect(() => { tasks.runTask( env.grunt )
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); });
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt} and 'task' {task} but get rejected", ( done ) => {
          expect(() => { tasks.runTask( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      done();
                               })
                              .catch(( error ) => { console.error( error ); done( error ); });
                       }).not.to.throwException();
      }).timeout( 8000 );
    });
    describe( "Testing function 'createTaskFunction' of module 'callnpm'", () => {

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
      async function withRunTask( runTask, fn ) {
        const original = tasks.runTask;
        tasks.runTask = runTask;
        try     { return await fn(); }
        finally { tasks.runTask = original; }
      }

      // lets pending promise callbacks run
      const tick = () => new Promise(( resolve ) => { setImmediate( resolve ); });

      it( "Function 'createTaskFunction' should exist", () => {
          expect( tasks.createTaskFunction ).not.to.be( undefined  );
          expect( tasks.createTaskFunction ).not.to.be( null       );
          expect( tasks.createTaskFunction ).to.be.a(   "function" );
      });
      [ undefined, null ].forEach(( value ) => {
        it( `should throw TypeError if 'grunt' is ${ value }`, () => {
            expect(() => { tasks.createTaskFunction( value ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( "createTaskFunction: missing parameter 'grunt'" );
            });
        });
        it( `should use 'runTask' if 'run' is ${ value }`, async () => {
            const calls = [ ];
            const grunt = gruntstub();
            const t     = taskstub();
            await withRunTask(( g, task ) => { calls.push({ grunt: g, task }); return Promise.resolve(); },
                              () => {
                                tasks.createTaskFunction( grunt, value ).call( t.task );
                                return t.finished;
                              });
            expect( calls.length     ).to.be( 1      );
            expect( calls[ 0 ].grunt ).to.be( grunt  );
            expect( calls[ 0 ].task  ).to.be( t.task );
        });
      });
      it( "should return a function", () => {
          expect( tasks.createTaskFunction( gruntstub(), deferredrun().run )).to.be.a( "function" );
      });
      it( "should call 'task.async()' when the task runs", () => {
          const t = taskstub();
          tasks.createTaskFunction( gruntstub(), deferredrun().run ).call( t.task );
          expect( t.calls.async ).to.be( 1 );
      });
      it( "should pass 'grunt' and the task to 'run'", async () => {
          const grunt    = gruntstub();
          const deferred = deferredrun();
          const t        = taskstub();
          tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
          await tick();
          expect( deferred.calls.length     ).to.be( 1      );
          expect( deferred.calls[ 0 ].grunt ).to.be( grunt  );
          expect( deferred.calls[ 0 ].task  ).to.be( t.task );
      });
      it( "should not finish the task before 'run' has settled", async () => {
          const deferred = deferredrun();
          const t        = taskstub();
          tasks.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
          await tick();
          expect( t.calls.done.length ).to.be( 0 );
          deferred.resolve();
          await t.finished;
          expect( t.calls.done.length ).to.be( 1 );
      });
      it( "should call 'done()' without arguments if 'run' resolves", async () => {
          const grunt    = gruntstub();
          const deferred = deferredrun();
          const t        = taskstub();
          tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
          deferred.resolve( "some result" );
          expect( await t.finished ).to.eql( [ ] );
          expect( grunt.errors     ).to.eql( [ ] );
      });
      it( "should log the error and call 'done( false )' if 'run' rejects", async () => {
          const grunt    = gruntstub();
          const deferred = deferredrun();
          const t        = taskstub();
          const error    = new Error( "run failed" );
          tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
          deferred.reject( error );
          expect( await t.finished ).to.eql( [ false ] );
          expect( grunt.errors     ).to.eql( [ error ] );
      });
      it( "should log the error and call 'done( false )' if 'run' throws", async () => {
          const grunt = gruntstub();
          const t     = taskstub();
          const error = new Error( "run failed" );
          tasks.createTaskFunction( grunt, () => { throw error; }).call( t.task );
          expect( await t.finished ).to.eql( [ false ] );
          expect( grunt.errors     ).to.eql( [ error ] );
      });
      it( "should register a task function created by 'createTaskFunction'", async () => {
          let   callArgs;
          const grunt = gruntstub();
          grunt.registerMultiTask = ( ...args ) => { callArgs = args; };
          tasks.registerMultiTask( grunt );
          expect( callArgs[ 2 ]).to.be.a( "function" );
          const t = taskstub();
          callArgs[ 2 ].call( t.task );
          expect( t.calls.async ).to.be( 1 );
          // the stubs provide neither grunt API nor task options, so the real 'runTask' fails
          expect( await t.finished ).to.eql( [ false ] );
      });
    });

    describe( "Testing function 'registerMultiTask' of module 'callnpm'", () => {
      const errmsg      = "Cannot read property 'registerMultiTask' of undefined";
      const errmsg_v_16 = "Cannot read properties of undefined (reading 'registerMultiTask')"
      it( "should not be callable without parameters", () => {
          expect(() => { tasks.registerMultiTask(); }).to.throwException(( error ) => {
            // console.log( error );
            expect( error ).to.be.an( Error );
            expect(( error.message === errmsg ) || ( error.message === errmsg_v_16 )).to.be.ok();
          });
      });
      it( "should be callable with parameter 'grunt' {grunt}", () => {
          expect(() => { tasks.registerMultiTask( env.grunt ); }).not.to.throwException();
      });
    });
  });
})();
