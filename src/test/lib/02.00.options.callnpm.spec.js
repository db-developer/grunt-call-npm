/**
 *  © 2024, slashlib.org.
 */
"use strict";

const expect    = require( "expect.js"   );
const constants = require( "./00.00.constants" );

describe( "02.00.options.callnpm.spec.js - Testing module 'lib/options/callnpm.js'", function () {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const callnpm = require( "../../lib/options/callnpm" );

  describe( "Testing exports of module 'options/callnpm'", function () {
    it( "Function 'getArguments' should exist", function () {
        expect( callnpm.getArguments ).not.to.be( undefined  );
        expect( callnpm.getArguments ).not.to.be( null       );
        expect( callnpm.getArguments ).to.be.a(   "function" );
    });
    it( "Function 'getOptions' should exist", function () {
        expect( callnpm.getOptions     ).not.to.be( undefined  );
        expect( callnpm.getOptions     ).not.to.be( null       );
        expect( callnpm.getOptions     ).to.be.a(   "function" );
    });
    it( "Function 'getTaskOptions' should exist", function () {
        expect( callnpm.getTaskOptions ).not.to.be( undefined  );
        expect( callnpm.getTaskOptions ).not.to.be( null       );
        expect( callnpm.getTaskOptions ).to.be.a(   "function" );
    });
    it( "Function 'toArgs' should exist", function () {
        expect( callnpm.toArgs         ).not.to.be( undefined  );
        expect( callnpm.toArgs         ).not.to.be( null       );
        expect( callnpm.toArgs         ).to.be.a(   "function" );
    });
    it( "Function 'getNpmCli' should exist", function () {
        expect( callnpm.getNpmCli      ).not.to.be( undefined  );
        expect( callnpm.getNpmCli      ).not.to.be( null       );
        expect( callnpm.getNpmCli      ).to.be.a(   "function" );
    });
    it( "Function 'toCommand' should exist", function () {
        expect( callnpm.toCommand      ).not.to.be( undefined  );
        expect( callnpm.toCommand      ).not.to.be( null       );
        expect( callnpm.toCommand      ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'getNpmCli' of module 'options/callnpm'", function () {
    const WINNODE   = "C:\\nodejs\\node.exe";
    const WINCLI    = "C:\\nodejs\\node_modules\\npm\\bin\\npm-cli.js";
    const NIXNODE   = "/usr/local/bin/node";
    const NIXCLI    = "/usr/local/lib/node_modules/npm/bin/npm-cli.js";
    const EXECCLI   = "/opt/npm/bin/npm-cli.js";
    const EXECNPX   = "/opt/npm/bin/npx-cli.js";
    // file system stub: only the given paths exist
    const existing  = ( ...paths ) => ( file ) => paths.includes( file );

    it( "should return 'npm_execpath' if it names an existing 'npm-cli.js'", function () {
        const value = callnpm.getNpmCli({ npm_execpath: EXECCLI }, NIXNODE, "linux", existing( EXECCLI, NIXCLI ));
        expect( value ).to.be( EXECCLI );
    });
    it( "should ignore 'npm_execpath' if it names 'npx-cli.js'", function () {
        const value = callnpm.getNpmCli({ npm_execpath: EXECNPX }, NIXNODE, "linux", existing( EXECNPX, NIXCLI ));
        expect( value ).to.be( NIXCLI );
    });
    it( "should ignore 'npm_execpath' if the file does not exist", function () {
        const value = callnpm.getNpmCli({ npm_execpath: EXECCLI }, NIXNODE, "linux", existing( NIXCLI ));
        expect( value ).to.be( NIXCLI );
    });
    it( "should find 'npm-cli.js' next to the Node.js binary on 'win32'", function () {
        const value = callnpm.getNpmCli({ }, WINNODE, "win32", existing( WINCLI ));
        expect( value ).to.be( WINCLI );
    });
    it( "should find 'npm-cli.js' in '../lib/node_modules' of the Node.js binary on 'linux'", function () {
        const value = callnpm.getNpmCli({ }, NIXNODE, "linux", existing( NIXCLI ));
        expect( value ).to.be( NIXCLI );
    });
    it( "should return null if 'npm-cli.js' is not found on 'linux'", function () {
        const value = callnpm.getNpmCli({ }, NIXNODE, "linux", existing());
        expect( value ).to.be( null );
    });
    it( "should throw a descriptive error if 'npm-cli.js' is not found on 'win32'", function () {
        expect(() => { callnpm.getNpmCli({ }, WINNODE, "win32", existing()); }).to.throwException(( error ) => {
          expect( error ).to.be.an( Error );
          expect( error.message ).to.contain( "npm-cli.js" );
          expect( error.message ).to.contain( WINCLI );
        });
    });
    [ null, undefined ].forEach(( value ) => {
      it( `should use the current process if all parameters are ${ value }`, function () {
          const expected = callnpm.getNpmCli( process.env, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli( value, value, value, value )).to.be( expected );
      });
      it( `should use 'process.env' if 'env' is ${ value }`, function () {
          const value2 = callnpm.getNpmCli( value, NIXNODE, "linux", existing( NIXCLI ));
          expect( value2 ).to.be( NIXCLI );
      });
      it( `should use 'process.execPath' if 'execPath' is ${ value }`, function () {
          const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli({ }, value, process.platform, require( "fs" ).existsSync )).to.be( expected );
      });
      it( `should use 'process.platform' if 'platform' is ${ value }`, function () {
          const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli({ }, process.execPath, value, require( "fs" ).existsSync )).to.be( expected );
      });
      it( `should use 'fs.existsSync' if 'exists' is ${ value }`, function () {
          const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli({ }, process.execPath, process.platform, value )).to.be( expected );
      });
    });
  });
  describe( "Testing function 'toCommand' of module 'options/callnpm'", function () {
    it( "should run 'npm-cli.js' with the Node.js binary if 'npmcli' is given", function () {
        const value = callnpm.toCommand( "/x/npm-cli.js", "config", [ "get", "zz qq" ]);
        expect( value.cmd ).to.be( process.execPath );
        expect( value.args ).to.eql([ "/x/npm-cli.js", "config", "get", "zz qq" ]);
    });
    [ null, undefined ].forEach(( value ) => {
      it( `should run 'npm' if 'npmcli' is ${ value }`, function () {
          const result = callnpm.toCommand( value, "config", [ "get", "zz qq" ]);
          expect( result.cmd ).to.be( "npm" );
          expect( result.args ).to.eql([ "config", "get", "zz qq" ]);
      });
      it( `should pass no arguments after 'cmd' if 'args' is ${ value }`, function () {
          const result = callnpm.toCommand( "/x/npm-cli.js", "help", value );
          expect( result.args ).to.eql([ "/x/npm-cli.js", "help" ]);
      });
    });
  });
  describe( "Testing function 'getArguments' of module 'options/callnpm'", function () {
    it( "should be callable without parameters", function () {
        expect(() => { callnpm.getArguments(); }).not.to.throwException();
    });
    it( "should return an object literal {object} with properties 'cmd', 'args' and 'dryrun'", function () {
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
        expect( value.dryrun ).to.be( false );
    });
  });
  describe( "Testing function 'getOptions' of module 'options/callnpm'", function () {
    it( "should be callable without parameters", function () {
        expect(() => { callnpm.getOptions(); }).not.to.throwException();
    });
    describe( "should return an object literal {object}", function () {
      const value = callnpm.getOptions();
      it( "with properties 'cwd', 'env', 'quiet' and 'stdio', but without 'shell' (issue #6)", function () {
          expect( value ).to.be.an( "object" );
          expect( value.cwd      ).not.to.be( undefined );
          expect( value.cwd      ).not.to.be( null      );
          expect( value.cwd      ).to.be.a(   "string"  );
          expect( value.cwd      ).to.be( process.cwd());
          expect( value.env      ).not.to.be( undefined );
          expect( value.env      ).not.to.be( null      );
          expect( value.env      ).to.be.an(  "object"  );
          expect( value.quiet    ).not.to.be( undefined );
          expect( value.quiet    ).not.to.be( null      );
          expect( value.quiet    ).to.be( false );
          expect( value.shell    ).to.be( undefined );
          expect( value.stdio    ).not.to.be( undefined );
          expect( value.stdio    ).not.to.be( null      );
          expect( value.stdio    ).to.be.a(   "string"  );
          expect( value.stdio    ).to.be( "inherit" );
      });
    });
  });
  describe( "Testing function 'getTaskOptions' of module 'options/callnpm'", function () {
    it( "should not be callable without parameters", function () {
        expect(() => { callnpm.getTaskOptions(); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should not be callable if 'task' is null", function () {
        expect(() => { callnpm.getTaskOptions( null ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should be callable with parameter 'task' {grunt.task}", function () {
        expect(() => { callnpm.getTaskOptions( env.task ); }).not.to.throwException();
    });
    describe( "should return a value which", function () {
      let value;

      before( function () { value = callnpm.getTaskOptions( env.task ); });
      // console.log( env.task.data );
      // console.log( value );
      it( "should be of type object", function () {
          expect( value ).to.be.an( "object" );
      });
      it( "should provide property 'cmd'", function () {
          // this value must match
          // .config/grunt/call_npm.js => always.options.cmd
          expect( value.cmd   ).not.to.be( undefined );
          expect( value.cmd   ).not.to.be( null      );
          expect( value.cmd   ).to.be( "help" );
      });
      it( "should provide property 'args'", function () {
          // this value must match the default property 
          // [] (see: lib/options/callnpm.js)
          expect( value.args   ).not.to.be( undefined );
          expect( value.args   ).not.to.be( null      );
          expect( Array.isArray( value.args )).to.be.ok();
      });
      it( "should provide property 'dryrun'", function () {
          // this value must match the default property
          // 'false' (see: lib/options/callnpm.js)
          expect( value.dryrun ).not.to.be( undefined );
          expect( value.dryrun ).not.to.be( null      );
          expect( value.dryrun ).to.be( false );
      });
      it( "should provide property 'opts'", function () {
          // this object literal must always exist
          expect( value.opts   ).not.to.be( undefined );
          expect( value.opts   ).not.to.be( null      );
          expect( value.opts   ).to.be.an(  "object"  );
      });
      it( "should provide property 'opts.cwd'", function () {
          // this value must match the default property 
          // 'process.cwd()' (see: lib/options/callnpm.js)
          expect( value.opts.cwd   ).not.to.be( undefined );
          expect( value.opts.cwd   ).not.to.be( null      );
          expect( value.opts.cwd   ).to.be( process.cwd());
      });
      it( "should provide property 'opts.env'", function () {
          // this value must match the default property 
          // 'process.env' (see: lib/options/callnpm.js)
          expect( value.opts.env   ).not.to.be( undefined );
          expect( value.opts.env   ).not.to.be( null      );
          expect( value.opts.env   ).to.be.an(  "object"  );
      });
      it( "should provide property 'opts.quiet'", function () {
          // this value must match
          // .config/grunt/call_npm.js => options.opts.quiet
          expect( value.opts.quiet ).not.to.be( undefined );
          expect( value.opts.quiet ).not.to.be( null      );
          expect( value.opts.quiet ).to.be( true );
      });
      it( "should not provide property 'opts.shell'", function () {
          // neither the defaults nor .config/grunt/call_npm.js set 'shell' (issue #6)
          expect( value.opts.shell ).to.be( undefined );
      });
      it( "should provide property 'opts.stdio'", function () {
          // this value must match the default property 
          // 'inherit' (see: lib/options/callnpm.js)
          expect( value.opts.stdio ).not.to.be( undefined );
          expect( value.opts.stdio ).not.to.be( null      );
          expect( value.opts.stdio ).to.be( "inherit" );
      });
      it( "should provide property 'opts.blubb'", function () {
          // this value must match
          // .config/grunt/call_npm.js => always.options.opts.blubb
          expect( value.opts.blubb ).not.to.be( undefined );
          expect( value.opts.blubb ).not.to.be( null      );
          expect( value.opts.blubb ).to.be( "blubb" );
      });
    });
    describe( "should resolve the options of a task stub (issue #71)", function () {
      // task stub: 'options' returns the given task options
      const taskstub = ( options ) => ({ options: () => options });

      it( "should return the defaults if no option is set", function () {
          const value = callnpm.getTaskOptions( taskstub({ }));
          expect( value ).to.eql({ ...callnpm.getArguments(), opts: callnpm.getOptions()});
      });
      it( "should return the defaults if all options are undefined", function () {
          const value = callnpm.getTaskOptions( taskstub({ cmd: undefined, args: undefined, dryrun: undefined, opts: undefined }));
          expect( value ).to.eql({ ...callnpm.getArguments(), opts: callnpm.getOptions()});
      });
      it( "should return the default 'opts' if 'opts' is null", function () {
          const value = callnpm.getTaskOptions( taskstub({ opts: null }));
          expect( value.opts ).to.eql( callnpm.getOptions());
      });
      it( "should return the values of 'cmd', 'args' and 'dryrun' if they are set", function () {
          const value = callnpm.getTaskOptions( taskstub({ cmd: "config", args: [ "get", "prefix" ], dryrun: true }));
          expect( value.cmd    ).to.be(  "config" );
          expect( value.args   ).to.eql([ "get", "prefix" ]);
          expect( value.dryrun ).to.be(  true     );
      });
      it( "should override the default 'opts' property by property", function () {
          const value = callnpm.getTaskOptions( taskstub({ opts: { cwd: "./path/to/pkg" }}));
          expect( value.opts ).to.eql({ ...callnpm.getOptions(), cwd: "./path/to/pkg" });
      });
      it( "should ignore 'cwd' outside of 'opts' like any unknown option", function () {
          const value = callnpm.getTaskOptions( taskstub({ cwd: "./path/to/pkg" }));
          expect( value.cwd      ).to.be( undefined     );
          expect( value.opts.cwd ).to.be( process.cwd());
      });
      it( "should return the value of 'exec' unchanged (issue #87)", function () {
          const value = callnpm.getTaskOptions( taskstub({ exec: "../other npm/bin/npm-cli.js" }));
          expect( value.exec ).to.be( "../other npm/bin/npm-cli.js" );
      });
      [ undefined, null ].forEach(( exec ) => {
        it( `should not set 'exec' if it is ${ exec } (issue #87)`, function () {
            const value = callnpm.getTaskOptions( taskstub({ exec }));
            expect( value ).not.to.have.property( "exec" );
        });
      });
      [[ "",          "''"             ], [ true, "true" ], [ false, "false" ], [ 0,  "0"  ], [ 5, "5" ],
       [[ "a" ],      "[ 'a' ]"        ], [{ },   "{}"   ], [() => "a", "[Function (anonymous)]" ]].forEach(([ exec, printed ]) => {
        it( `should throw a TypeError if 'exec' is ${ printed } (issue #87)`, function () {
            expect(() => { callnpm.getTaskOptions( taskstub({ exec })); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid option 'exec': expected a non-empty string, got ${ printed }` );
            });
        });
      });
      it( "should not change the options of the task", function () {
          const options = { cmd: "config", args: [ "get" ], opts: { quiet: true }};
          const value   = callnpm.getTaskOptions( taskstub( options ));
          value.args.push( "prefix" );
          value.opts.quiet = false;
          expect( options ).to.eql({ cmd: "config", args: [ "get" ], opts: { quiet: true }});
      });
    });
  });
  describe( "Testing function 'toArgs' of module 'options/callnpm'", function () {
    // replaces 'getTaskOptions' of the options module while 'fn' runs
    function withGetTaskOptions( getTaskOptions, fn ) {
      const original = callnpm.getTaskOptions;
      callnpm.getTaskOptions = getTaskOptions;
      return Promise.resolve().then( fn ).finally(() => { callnpm.getTaskOptions = original; });
    }

    [ undefined, null ].forEach(( value ) => {
      it( `should use the options of the task if 'options' is ${ value }`, function ( done ) {
          const task     = { options: () => ({ cmd: "config", args: [ "get", "prefix" ], opts: { cwd: "./path/to/pkg" }})};
          const expected = callnpm.toCommand( callnpm.getNpmCli(), "config", [ "get", "prefix" ]);
          callnpm.toArgs( env.grunt, task, value )
                 .then(( result ) => {
                         // console.log( result );
                         expect( result.cmd      ).to.be(  expected.cmd     );
                         expect( result.args     ).to.eql( expected.args    );
                         expect( result.opts.cwd ).to.be(  "./path/to/pkg" );
                         done();
                  })
                 .catch(( error ) => { done( error ); });
      });
      it( `should get rejected if 'getTaskOptions' returns ${ value }`, function ( done ) {
          const errmsg = "callnpm.js - Function 'toArgs': missing parameter 'options'.";
          withGetTaskOptions(() => value, () => callnpm.toArgs( env.grunt, env.task ))
            .then(( result ) => { done( new Error( "Should be rejected!" )); },
                  ( error  ) => {
                    // console.log( error );
                    expect( error ).to.be.an( Error );
                    expect( error.message ).to.be( errmsg );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
    it( "should run the npm of option 'exec' without searching for npm (issue #87)", function ( done ) {
        const exec     = "/opt/other npm/bin/npm-cli.js";
        const original = callnpm.getNpmCli;
        callnpm.getNpmCli = () => { throw new Error( "Should not be called!" ); };
        callnpm.toArgs( env.grunt, { options: () => ({ exec, cmd: "config", args: [ "get", "prefix" ]})})
               .finally(() => { callnpm.getNpmCli = original; })
               .then(( value ) => {
                       // console.log( value );
                       expect( value.cmd  ).to.be( process.execPath );
                       expect( value.args ).to.eql([ exec, "config", "get", "prefix" ]);
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should get rejected if 'exec' is invalid (issue #87)", function ( done ) {
        callnpm.toArgs( env.grunt, { options: () => ({ exec: 5 })})
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error ).to.be.a( TypeError );
                       expect( error.message ).to.contain( "'exec'" );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should append 'args' unchanged, also arguments the plugin does not know", function ( done ) {
        const args = [ "--new-option", "some value", "--flag=1" ];
        callnpm.toArgs( env.grunt, { options: () => ({ cmd: "install", args })})
               .then(( value ) => {
                       // console.log( value );
                       expect( value.args.slice( -4 )).to.eql([ "install", ...args ]);
                       expect( value.npmcmd ).to.be( "install" );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable without parameter 'grunt' {grunt} but get rejected", function ( done ) {
        const errmsg  = "callnpm.js - Function 'toArgs': missing parameter 'grunt'.";
        callnpm.toArgs()
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error ).to.be.an( Error );
                       expect( error.message ).to.be( errmsg );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable without parameter 'task' {task} but get rejected", function ( done ) {
        const errmsg  = "callnpm.js - Function 'toArgs': missing parameter 'task'.";
        callnpm.toArgs( env.grunt )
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
        callnpm.toArgs( null, env.task )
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
        callnpm.toArgs( env.grunt, null )
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error ).to.be.an( Error );
                       expect( error.message ).to.be( errmsg );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       // console.log( value );
                       expect( value ).to.be.an( "object" );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    /** *******************************************************************************************
     *
     *  Test options...
     *
     */// *****************************************************************************************
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve (opts.cwd === process.cwd())", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       // console.log( value );
                       expect( value      ).to.be.an( "object" );
                       expect( value.opts ).to.be.an( "object" );
                       expect( value.opts.cwd ).to.be( process.cwd());
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve (dryrun === undefined)", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       // console.log( value );
                       expect( value        ).to.be.an( "object" );
                       expect( value.dryrun ).to.be( undefined );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve (opts.quiet === true)", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       // console.log( value );
                       expect( value      ).to.be.an( "object" );
                       expect( value.opts ).to.be.an( "object" );
                       expect( value.opts.quiet ).to.be( true );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve (opts.shell === undefined)", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       // console.log( value );
                       expect( value      ).to.be.an( "object" );
                       expect( value.opts ).to.be.an( "object" );
                       expect( value.opts.shell ).to.be( undefined );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve with the command built by 'toCommand'", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       const expected = callnpm.toCommand( callnpm.getNpmCli(), "help", [ ]);
                       expect( value.cmd  ).to.be(  expected.cmd  );
                       expect( value.args ).to.eql( expected.args );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve (opts.stdio === 'inherit')", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       // console.log( value );
                       expect( value      ).to.be.an( "object" );
                       expect( value.opts ).to.be.an( "object" );
                       expect( value.opts.stdio ).to.be( "inherit" );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve (opts.blubb === 'blubb')", function ( done ) {
        callnpm.toArgs( env.grunt, env.task )
               .then(( value ) => {
                       // console.log( value );
                       expect( value      ).to.be.an( "object" );
                       expect( value.opts ).to.be.an( "object" );
                       expect( value.opts.blubb ).to.be( "blubb" );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (dryrun === true)", function ( done ) {
        callnpm.toArgs( env.grunt, env.task, { cmd: "help", args: [], dryrun: true } )
               .then(( value ) => {
                       // console.log( value );
                       expect( value       ).to.be.an( "object" );
                       expect( value.dryrun ).to.be( true );
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
  });
});
