/**
 *  © 2024, slashlib.org.
 */
const expect    = require( "expect.js"   );

( async function() {
  const constants = require( "./00.00.constants" );
  const env       = await constants.env;

  describe( "02.00.options.callnpm.spec.js - Testing module 'lib/options/callnpm.js'", () => {
    const callnpm = require( "../../lib/options/callnpm" );

    describe( "Testing exports of module 'options/callnpm'", () => {
      it( "Function 'getArguments' should exist", () => {
          expect( callnpm.getArguments ).not.to.be( undefined  );
          expect( callnpm.getArguments ).not.to.be( null       );
          expect( callnpm.getArguments ).to.be.a(   "function" );
      });
      it( "Function 'getOptions' should exist", () => {
          expect( callnpm.getOptions     ).not.to.be( undefined  );
          expect( callnpm.getOptions     ).not.to.be( null       );
          expect( callnpm.getOptions     ).to.be.a(   "function" );
      });
      it( "Function 'getTaskOptions' should exist", () => {
          expect( callnpm.getTaskOptions ).not.to.be( undefined  );
          expect( callnpm.getTaskOptions ).not.to.be( null       );
          expect( callnpm.getTaskOptions ).to.be.a(   "function" );
      });
      it( "Function 'toArgs' should exist", () => {
          expect( callnpm.toArgs         ).not.to.be( undefined  );
          expect( callnpm.toArgs         ).not.to.be( null       );
          expect( callnpm.toArgs         ).to.be.a(   "function" );
      });
      it( "Function 'getNpmCli' should exist", () => {
          expect( callnpm.getNpmCli      ).not.to.be( undefined  );
          expect( callnpm.getNpmCli      ).not.to.be( null       );
          expect( callnpm.getNpmCli      ).to.be.a(   "function" );
      });
      it( "Function 'toCommand' should exist", () => {
          expect( callnpm.toCommand      ).not.to.be( undefined  );
          expect( callnpm.toCommand      ).not.to.be( null       );
          expect( callnpm.toCommand      ).to.be.a(   "function" );
      });
    });
    describe( "Testing function 'getNpmCli' of module 'options/callnpm'", () => {
      const WINNODE   = "C:\\nodejs\\node.exe";
      const WINCLI    = "C:\\nodejs\\node_modules\\npm\\bin\\npm-cli.js";
      const NIXNODE   = "/usr/local/bin/node";
      const NIXCLI    = "/usr/local/lib/node_modules/npm/bin/npm-cli.js";
      const EXECCLI   = "/opt/npm/bin/npm-cli.js";
      const EXECNPX   = "/opt/npm/bin/npx-cli.js";
      // file system stub: only the given paths exist
      const existing  = ( ...paths ) => ( file ) => paths.includes( file );

      it( "should return 'npm_execpath' if it names an existing 'npm-cli.js'", () => {
          const value = callnpm.getNpmCli({ npm_execpath: EXECCLI }, NIXNODE, "linux", existing( EXECCLI, NIXCLI ));
          expect( value === EXECCLI ).to.be.ok();
      });
      it( "should ignore 'npm_execpath' if it names 'npx-cli.js'", () => {
          const value = callnpm.getNpmCli({ npm_execpath: EXECNPX }, NIXNODE, "linux", existing( EXECNPX, NIXCLI ));
          expect( value === NIXCLI ).to.be.ok();
      });
      it( "should ignore 'npm_execpath' if the file does not exist", () => {
          const value = callnpm.getNpmCli({ npm_execpath: EXECCLI }, NIXNODE, "linux", existing( NIXCLI ));
          expect( value === NIXCLI ).to.be.ok();
      });
      it( "should find 'npm-cli.js' next to the Node.js binary on 'win32'", () => {
          const value = callnpm.getNpmCli({ }, WINNODE, "win32", existing( WINCLI ));
          expect( value === WINCLI ).to.be.ok();
      });
      it( "should find 'npm-cli.js' in '../lib/node_modules' of the Node.js binary on 'linux'", () => {
          const value = callnpm.getNpmCli({ }, NIXNODE, "linux", existing( NIXCLI ));
          expect( value === NIXCLI ).to.be.ok();
      });
      it( "should return null if 'npm-cli.js' is not found on 'linux'", () => {
          const value = callnpm.getNpmCli({ }, NIXNODE, "linux", existing());
          expect( value ).to.be( null );
      });
      it( "should throw a descriptive error if 'npm-cli.js' is not found on 'win32'", () => {
          expect(() => { callnpm.getNpmCli({ }, WINNODE, "win32", existing()); }).to.throwException(( error ) => {
            expect( error ).to.be.an( Error );
            expect( error.message ).to.contain( "npm-cli.js" );
            expect( error.message ).to.contain( WINCLI );
          });
      });
      [ null, undefined ].forEach(( value ) => {
        it( `should use the current process if all parameters are ${ value }`, () => {
            const expected = callnpm.getNpmCli( process.env, process.execPath, process.platform, require( "fs" ).existsSync );
            expect( callnpm.getNpmCli( value, value, value, value ) === expected ).to.be.ok();
        });
        it( `should use 'process.env' if 'env' is ${ value }`, () => {
            const value2 = callnpm.getNpmCli( value, NIXNODE, "linux", existing( NIXCLI ));
            expect( value2 === NIXCLI ).to.be.ok();
        });
        it( `should use 'process.execPath' if 'execPath' is ${ value }`, () => {
            const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
            expect( callnpm.getNpmCli({ }, value, process.platform, require( "fs" ).existsSync ) === expected ).to.be.ok();
        });
        it( `should use 'process.platform' if 'platform' is ${ value }`, () => {
            const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
            expect( callnpm.getNpmCli({ }, process.execPath, value, require( "fs" ).existsSync ) === expected ).to.be.ok();
        });
        it( `should use 'fs.existsSync' if 'exists' is ${ value }`, () => {
            const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
            expect( callnpm.getNpmCli({ }, process.execPath, process.platform, value ) === expected ).to.be.ok();
        });
      });
    });
    describe( "Testing function 'toCommand' of module 'options/callnpm'", () => {
      it( "should run 'npm-cli.js' with the Node.js binary if 'npmcli' is given", () => {
          const value = callnpm.toCommand( "/x/npm-cli.js", "config", [ "get", "zz qq" ]);
          expect( value.cmd === process.execPath ).to.be.ok();
          expect( value.args ).to.eql([ "/x/npm-cli.js", "config", "get", "zz qq" ]);
      });
      [ null, undefined ].forEach(( value ) => {
        it( `should run 'npm' if 'npmcli' is ${ value }`, () => {
            const result = callnpm.toCommand( value, "config", [ "get", "zz qq" ]);
            expect( result.cmd === "npm" ).to.be.ok();
            expect( result.args ).to.eql([ "config", "get", "zz qq" ]);
        });
        it( `should pass no arguments after 'cmd' if 'args' is ${ value }`, () => {
            const result = callnpm.toCommand( "/x/npm-cli.js", "help", value );
            expect( result.args ).to.eql([ "/x/npm-cli.js", "help" ]);
        });
      });
    });
    describe( "Testing function 'getArguments' of module 'options/callnpm'", () => {
      it( "should be callable without parameters", () => {
          expect(() => { callnpm.getArguments(); }).not.to.throwException();
      });
      it( "should return an object literal {object} with properties 'cmd', 'args' and 'dryrun'", () => {
          const value = callnpm.getArguments();
          expect( value ).to.be.an( "object" );
          expect( value.cmd    ).not.to.be( undefined );
          expect( value.cmd    ).not.to.be( null      );
          expect( value.cmd    ).to.be.a(   "string"  );
          expect( value.args   ).not.to.be( undefined );
          expect( value.args   ).not.to.be( null      );
          expect( Array.isArray( value.args )).to.be.ok();
          expect( value.dryrun ).not.to.be( undefined );
          expect( value.dryrun ).not.to.be( null      );
          expect( value.dryrun === false ).to.be.ok();
      });
    });
    describe( "Testing function 'getOptions' of module 'options/callnpm'", () => {
      it( "should be callable without parameters", () => {
          expect(() => { callnpm.getOptions(); }).not.to.throwException();
      });
      describe( "should return an object literal {object}", () => {
        const value = callnpm.getOptions();
        it( "with properties 'cwd', 'env', 'quiet' and 'stdio', but without 'shell' (issue #6)", () => {
            expect( value ).to.be.an( "object" );
            expect( value.cwd      ).not.to.be( undefined );
            expect( value.cwd      ).not.to.be( null      );
            expect( value.cwd      ).to.be.a(   "string"  );
            expect( value.cwd === process.cwd()).to.be.ok();
            expect( value.env      ).not.to.be( undefined );
            expect( value.env      ).not.to.be( null      );
            expect( value.env      ).to.be.an(  "object"  );
            expect( value.quiet    ).not.to.be( undefined );
            expect( value.quiet    ).not.to.be( null      );
            expect( value.quiet === false ).to.be.ok();
            expect( value.shell    ).to.be( undefined );
            expect( value.stdio    ).not.to.be( undefined );
            expect( value.stdio    ).not.to.be( null      );
            expect( value.stdio    ).to.be.a(   "string"  );
            expect( value.stdio === "inherit" ).to.be.ok();
        });
      });
    });
    describe( "Testing function 'getTaskOptions' of module 'options/callnpm'", () => {
      it( "should not be callable without parameters", () => {
          const errmsg      = "Cannot read property 'options' of undefined";
          // WTF?!?!? Really??? *sigh*
          const errmsg_v_16 = "Cannot read properties of undefined (reading 'options')";
          expect(() => { callnpm.getTaskOptions(); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect(( error.message === errmsg ) || ( error.message === errmsg_v_16 )).to.be.ok();
          });
      });
      it( "should be callable with parameter 'task' {grunt.task}", () => {
          expect(() => { callnpm.getTaskOptions( env.task ); }).not.to.throwException();
      });
      describe( "should return a value which", () => {
        const value = callnpm.getTaskOptions( env.task );
        // console.log( env.task.data );
        // console.log( value );
        it( "should be of type object", () => {
            expect( value ).to.be.an( "object" );
        });
        it( "should provide property 'cmd'", () => {
            // this value must match
            // .config/grunt/call_npm.js => always.options.cmd
            expect( value.cmd   ).not.to.be( undefined );
            expect( value.cmd   ).not.to.be( null      );
            expect( value.cmd === "help" ).to.be.ok();
        });
        it( "should provide property 'args'", () => {
            // this value must match the default property 
            // [] (see: lib/options/callnpm.js)
            expect( value.args   ).not.to.be( undefined );
            expect( value.args   ).not.to.be( null      );
            expect( Array.isArray( value.args )).to.be.ok();
        });
        it( "should provide property 'dryrun'", () => {
            // this value must match the default property
            // 'false' (see: lib/options/callnpm.js)
            expect( value.dryrun ).not.to.be( undefined );
            expect( value.dryrun ).not.to.be( null      );
            expect( value.dryrun === false ).to.be.ok();
        });
        it( "should provide property 'opts'", () => {
            // this object literal must always exist
            expect( value.opts   ).not.to.be( undefined );
            expect( value.opts   ).not.to.be( null      );
            expect( value.opts   ).to.be.an(  "object"  );
        });
        it( "should provide property 'opts.cwd'", () => {
            // this value must match the default property 
            // 'process.cwd()' (see: lib/options/callnpm.js)
            expect( value.opts.cwd   ).not.to.be( undefined );
            expect( value.opts.cwd   ).not.to.be( null      );
            expect( value.opts.cwd === process.cwd()).to.be.ok();
        });
        it( "should provide property 'opts.env'", () => {
            // this value must match the default property 
            // 'process.env' (see: lib/options/callnpm.js)
            expect( value.opts.env   ).not.to.be( undefined );
            expect( value.opts.env   ).not.to.be( null      );
            expect( value.opts.env   ).to.be.an(  "object"  );
        });
        it( "should provide property 'opts.quiet'", () => {
            // this value must match the default property 
            // 'false' (see: lib/options/callnpm.js)
            expect( value.opts.quiet ).not.to.be( undefined );
            expect( value.opts.quiet ).not.to.be( null      );
            expect( value.opts.quiet === true ).to.be.ok();
        });
        it( "should not provide property 'opts.shell'", () => {
            // neither the defaults nor .config/grunt/call_npm.js set 'shell' (issue #6)
            expect( value.opts.shell ).to.be( undefined );
        });
        it( "should provide property 'opts.stdio'", () => {
            // this value must match the default property 
            // 'false' (see: lib/options/callnpm.js)
            expect( value.opts.stdio ).not.to.be( undefined );
            expect( value.opts.stdio ).not.to.be( null      );
            expect( value.opts.stdio === "inherit" ).to.be.ok();
        });
        it( "should provide property 'opts.blubb'", () => {
            // this value must match
            // .config/grunt/call_npm.js => always.options.opts.blubb
            expect( value.opts.blubb ).not.to.be( undefined );
            expect( value.opts.blubb ).not.to.be( null      );
            expect( value.opts.blubb === "blubb" ).to.be.ok();
        });
      });
    });
    describe( "Testing function 'toArgs' of module 'options/callnpm'", () => {
      it( "should be callable without parameter 'grunt' {grunt} but get rejected", ( done ) => {
          const errmsg  = "callnpm.js - Function 'toArgs': missing parameter 'grunt'.";
          expect(() => { callnpm.toArgs()
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable without parameter 'task' {task} but get rejected", ( done ) => {
          const errmsg  = "callnpm.js - Function 'toArgs': missing parameter 'task'.";
          expect(() => { callnpm.toArgs( env.grunt )
                              .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                    ( error ) => {
                                      // console.log( error );
                                      expect( error ).to.be.an( Error );
                                      expect( error.message === errmsg ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value ).to.be.an( "object" );
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      /** *******************************************************************************************
       *
       *  Test options...
       *
       */// *****************************************************************************************
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value ).to.be.an( "object" );
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.cwd === `${ process.cwd()} ...`)", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value      ).to.be.an( "object" );
                                      expect( value.opts ).to.be.an( "object" );
                                      expect( value.opts.cwd.startsWith( process.cwd())).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.dryrun undefined (filtered))", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value      ).to.be.an( "object" );
                                      expect( value.opts ).to.be.an( "object" );
                                      expect( value.opts.dryrun  ).to.be( undefined );
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.opts.quiet === false)", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value      ).to.be.an( "object" );
                                      expect( value.opts ).to.be.an( "object" );
                                      expect( value.opts.quiet === true ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.opts.shell === undefined)", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value      ).to.be.an( "object" );
                                      expect( value.opts ).to.be.an( "object" );
                                      expect( value.opts.shell ).to.be( undefined );
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve with the command built by 'toCommand'", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      const expected = callnpm.toCommand( callnpm.getNpmCli(), "help", [ ]);
                                      expect( value.cmd === expected.cmd ).to.be.ok();
                                      expect( value.args ).to.eql( expected.args );
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.opts.stdio === 'inherit')", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value      ).to.be.an( "object" );
                                      expect( value.opts ).to.be.an( "object" );
                                      expect( value.opts.stdio === "inherit" ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.opts.blubb === 'blubb')", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value      ).to.be.an( "object" );
                                      expect( value.opts ).to.be.an( "object" );
                                      expect( value.opts.blubb === "blubb" ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.dryrun === true)", ( done ) => {
          expect(() => { callnpm.toArgs( env.grunt, env.task, { cmd: "help", args: [], dryrun: true } )
                              .then(( value ) => {
                                      // console.log( value );
                                      expect( value       ).to.be.an( "object" );
                                      expect( value.dryrun === true ).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
    });
  });
})();
