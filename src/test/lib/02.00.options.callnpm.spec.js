/**
 *  src/test/lib/02.00.options.callnpm.spec.js: grunt-call-npm
 *
 *  Tests for lib/options/callnpm.js
 *
 *  Covers:
 *  - the exports of the module
 *  - normal cases, edge cases and errors of getDryrun, getNpmCli, toCommand,
 *    getArguments, getOptions, getTaskOptions and toArgs
 *  - parameters that are null or undefined
 *  - every combination of the option dryrun and the environment variable DRYRUN
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 Lint the whole code base with separate ESLint config sections
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #6 DEP0190: shell: true with separate args when spawning npm
 *  - #58 test: drop the pre-Node-16 error messages, the async IIFEs and the console output in the tests
 *  - #42 test: align the spec files with the test conventions
 *  - #71 bug: the README example sets cwd where the task ignores it
 *  - #87 feat: option exec to run a different npm
 *  - #118 bug: the task does not name the command and the exit code if npm fails
 *  - #132 fix: toArgs is async without asynchronous work
 *  - #126 fix: the error message for invalid option values names the value
 *  - #127 feat: switch on dryrun with the environment variable DRYRUN
 *  - #134 test: unify the file headers of the test files
 *  - #151 test: document the test suites: issues and covered test cases
 *  - #162 docs: DRYRUN changed the behavior of 3.1.0, and the versioning rule does not cover environment variables
 *  - #178 feat!: copy the task options with structuredClone, except opts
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

const util      = require( "util"        );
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

  // runs 'fn' with the environment variable DRYRUN set to 'value' ('undefined': not set) (#127)
  function withDryrunEnv( value, fn ) {
    const original = process.env.DRYRUN;
    if ( value === undefined ) { delete process.env.DRYRUN;  }
    else                       { process.env.DRYRUN = value; }
    try     { return fn(); }
    finally {
      if ( original === undefined ) { delete process.env.DRYRUN;     }
      else                          { process.env.DRYRUN = original; }
    }
  }

  describe( "Testing exports of module 'options/callnpm'", function () {
    it( "Function 'getDryrun' should exist (#127)", function () {
        expect( callnpm.getDryrun    ).not.to.be( undefined  );
        expect( callnpm.getDryrun    ).not.to.be( null       );
        expect( callnpm.getDryrun    ).to.be.a(   "function" );
    });
    it( "Function 'getArguments' should exist (initial implementation)", function () {
        expect( callnpm.getArguments ).not.to.be( undefined  );
        expect( callnpm.getArguments ).not.to.be( null       );
        expect( callnpm.getArguments ).to.be.a(   "function" );
    });
    it( "Function 'getOptions' should exist (initial implementation)", function () {
        expect( callnpm.getOptions     ).not.to.be( undefined  );
        expect( callnpm.getOptions     ).not.to.be( null       );
        expect( callnpm.getOptions     ).to.be.a(   "function" );
    });
    it( "Function 'getTaskOptions' should exist (initial implementation)", function () {
        expect( callnpm.getTaskOptions ).not.to.be( undefined  );
        expect( callnpm.getTaskOptions ).not.to.be( null       );
        expect( callnpm.getTaskOptions ).to.be.a(   "function" );
    });
    it( "Function 'toArgs' should exist (initial implementation)", function () {
        expect( callnpm.toArgs         ).not.to.be( undefined  );
        expect( callnpm.toArgs         ).not.to.be( null       );
        expect( callnpm.toArgs         ).to.be.a(   "function" );
    });
    it( "Function 'getNpmCli' should exist (#6)", function () {
        expect( callnpm.getNpmCli      ).not.to.be( undefined  );
        expect( callnpm.getNpmCli      ).not.to.be( null       );
        expect( callnpm.getNpmCli      ).to.be.a(   "function" );
    });
    it( "Function 'toCommand' should exist (#6)", function () {
        expect( callnpm.toCommand      ).not.to.be( undefined  );
        expect( callnpm.toCommand      ).not.to.be( null       );
        expect( callnpm.toCommand      ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'getDryrun' of module 'options/callnpm' (#127)", function () {
    const MSG_OPTION     = "Invalid value for option 'dryrun': expected true or false, got";
    const MSG_ENV        = "Invalid value for environment variable 'DRYRUN': expected \"true\" or \"false\", got";
    // option values that count as not set, and invalid option values
    const UNSET_OPTION   = [ undefined, null ];
    const INVALID_OPTION = [ "true", "false", "", 0, 1, { }, [ ], new Boolean( true ) ];
    // values of DRYRUN that count as not set, and invalid values of DRYRUN
    const UNSET_ENV      = [ undefined, "" ];
    const INVALID_ENV    = [ "1", "0", "yes", "no", "TRUE", "False", " true" ];

    // expects 'fn' to throw a TypeError with message 'errmsg'
    function expectTypeError( fn, errmsg ) {
      expect( fn ).to.throwException(( error ) => {
        expect( error ).to.be.a( TypeError );
        expect( error.message ).to.be( errmsg );
      });
    }

    [ ...UNSET_ENV, "true", "false", ...INVALID_ENV ].forEach(( envvalue ) => {
      [ true, false ].forEach(( value ) => {
        it( `should return ${ value } for option ${ value } and DRYRUN ${ util.inspect( envvalue )} (#127)`, function () {
            expect( withDryrunEnv( envvalue, () => callnpm.getDryrun( value ))).to.be( value );
        });
      });
      INVALID_OPTION.forEach(( value ) => {
        it( `should throw for option ${ util.inspect( value )} and DRYRUN ${ util.inspect( envvalue )} (#127)`, function () {
            expectTypeError(() => { withDryrunEnv( envvalue, () => callnpm.getDryrun( value )); },
                            `${ MSG_OPTION } ${ util.inspect( value )}` );
        });
      });
    });
    UNSET_OPTION.forEach(( value ) => {
      UNSET_ENV.forEach(( envvalue ) => {
        it( `should return the default false for option ${ value } and DRYRUN ${ util.inspect( envvalue )} (#127)`, function () {
            expect( withDryrunEnv( envvalue, () => callnpm.getDryrun( value ))).to.be( false );
        });
      });
      it( `should return true for option ${ value } and DRYRUN "true" (#127)`, function () {
          expect( withDryrunEnv( "true", () => callnpm.getDryrun( value ))).to.be( true );
      });
      it( `should return false for option ${ value } and DRYRUN "false" (#127)`, function () {
          expect( withDryrunEnv( "false", () => callnpm.getDryrun( value ))).to.be( false );
      });
      INVALID_ENV.forEach(( envvalue ) => {
        it( `should throw for option ${ value } and DRYRUN ${ util.inspect( envvalue )} (#127)`, function () {
            expectTypeError(() => { withDryrunEnv( envvalue, () => callnpm.getDryrun( value )); },
                            `${ MSG_ENV } ${ util.inspect( envvalue )}` );
        });
      });
    });
    it( "should be callable without parameter and return the default false without DRYRUN (#127)", function () {
        expect( withDryrunEnv( undefined, () => callnpm.getDryrun())).to.be( false );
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

    it( "should return 'npm_execpath' if it names an existing 'npm-cli.js' (#6)", function () {
        const value = callnpm.getNpmCli({ npm_execpath: EXECCLI }, NIXNODE, "linux", existing( EXECCLI, NIXCLI ));
        expect( value ).to.be( EXECCLI );
    });
    it( "should ignore 'npm_execpath' if it names 'npx-cli.js' (#6)", function () {
        const value = callnpm.getNpmCli({ npm_execpath: EXECNPX }, NIXNODE, "linux", existing( EXECNPX, NIXCLI ));
        expect( value ).to.be( NIXCLI );
    });
    it( "should ignore 'npm_execpath' if the file does not exist (#6)", function () {
        const value = callnpm.getNpmCli({ npm_execpath: EXECCLI }, NIXNODE, "linux", existing( NIXCLI ));
        expect( value ).to.be( NIXCLI );
    });
    it( "should find 'npm-cli.js' next to the Node.js binary on 'win32' (#6)", function () {
        const value = callnpm.getNpmCli({ }, WINNODE, "win32", existing( WINCLI ));
        expect( value ).to.be( WINCLI );
    });
    it( "should find 'npm-cli.js' in '../lib/node_modules' of the Node.js binary on 'linux' (#6)", function () {
        const value = callnpm.getNpmCli({ }, NIXNODE, "linux", existing( NIXCLI ));
        expect( value ).to.be( NIXCLI );
    });
    it( "should return null if 'npm-cli.js' is not found on 'linux' (#6)", function () {
        const value = callnpm.getNpmCli({ }, NIXNODE, "linux", existing());
        expect( value ).to.be( null );
    });
    it( "should throw a descriptive error if 'npm-cli.js' is not found on 'win32' (#6)", function () {
        expect(() => { callnpm.getNpmCli({ }, WINNODE, "win32", existing()); }).to.throwException(( error ) => {
          expect( error ).to.be.an( Error );
          expect( error.message ).to.contain( "npm-cli.js" );
          expect( error.message ).to.contain( WINCLI );
        });
    });
    [ null, undefined ].forEach(( value ) => {
      it( `should use the current process if all parameters are ${ value } (#6)`, function () {
          const expected = callnpm.getNpmCli( process.env, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli( value, value, value, value )).to.be( expected );
      });
      it( `should use 'process.env' if 'env' is ${ value } (#6)`, function () {
          const value2 = callnpm.getNpmCli( value, NIXNODE, "linux", existing( NIXCLI ));
          expect( value2 ).to.be( NIXCLI );
      });
      it( `should use 'process.execPath' if 'execPath' is ${ value } (#6)`, function () {
          const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli({ }, value, process.platform, require( "fs" ).existsSync )).to.be( expected );
      });
      it( `should use 'process.platform' if 'platform' is ${ value } (#6)`, function () {
          const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli({ }, process.execPath, value, require( "fs" ).existsSync )).to.be( expected );
      });
      it( `should use 'fs.existsSync' if 'exists' is ${ value } (#6)`, function () {
          const expected = callnpm.getNpmCli({ }, process.execPath, process.platform, require( "fs" ).existsSync );
          expect( callnpm.getNpmCli({ }, process.execPath, process.platform, value )).to.be( expected );
      });
    });
  });
  describe( "Testing function 'toCommand' of module 'options/callnpm'", function () {
    it( "should run 'npm-cli.js' with the Node.js binary if 'npmcli' is given (#6)", function () {
        const value = callnpm.toCommand( "/x/npm-cli.js", "config", [ "get", "zz qq" ]);
        expect( value.cmd ).to.be( process.execPath );
        expect( value.args ).to.eql([ "/x/npm-cli.js", "config", "get", "zz qq" ]);
    });
    [ null, undefined ].forEach(( value ) => {
      it( `should run 'npm' if 'npmcli' is ${ value } (#6)`, function () {
          const result = callnpm.toCommand( value, "config", [ "get", "zz qq" ]);
          expect( result.cmd ).to.be( "npm" );
          expect( result.args ).to.eql([ "config", "get", "zz qq" ]);
      });
      it( `should pass no arguments after 'cmd' if 'args' is ${ value } (#6)`, function () {
          const result = callnpm.toCommand( "/x/npm-cli.js", "help", value );
          expect( result.args ).to.eql([ "/x/npm-cli.js", "help" ]);
      });
    });
  });
  describe( "Testing function 'getArguments' of module 'options/callnpm'", function () {
    it( "should be callable without parameters (initial implementation)", function () {
        expect(() => { callnpm.getArguments(); }).not.to.throwException();
    });
    it( "should return an object literal {object} with properties 'cmd', 'args' and 'dryrun' (initial implementation)", function () {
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
    it( "should be callable without parameters (initial implementation)", function () {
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
    it( "should not be callable without parameters (initial implementation)", function () {
        expect(() => { callnpm.getTaskOptions(); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should not be callable if 'task' is null", function () {
        expect(() => { callnpm.getTaskOptions( null ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should be callable with parameter 'task' {grunt.task} (initial implementation)", function () {
        expect(() => { callnpm.getTaskOptions( env.task ); }).not.to.throwException();
    });
    describe( "should return a value which", function () {
      let value;

      before( function () { value = callnpm.getTaskOptions( env.task ); });
      // console.log( env.task.data );
      // console.log( value );
      it( "should be of type object (initial implementation)", function () {
          expect( value ).to.be.an( "object" );
      });
      it( "should provide property 'cmd' (initial implementation)", function () {
          // this value must match
          // .config/grunt/call_npm.js => always.options.cmd
          expect( value.cmd   ).not.to.be( undefined );
          expect( value.cmd   ).not.to.be( null      );
          expect( value.cmd   ).to.be( "help" );
      });
      it( "should provide property 'args' (initial implementation)", function () {
          // this value must match the default property 
          // [] (see: lib/options/callnpm.js)
          expect( value.args   ).not.to.be( undefined );
          expect( value.args   ).not.to.be( null      );
          expect( Array.isArray( value.args )).to.be.ok();
      });
      it( "should provide property 'dryrun' (initial implementation)", function () {
          // this value must match the default property
          // 'false' (see: lib/options/callnpm.js)
          expect( value.dryrun ).not.to.be( undefined );
          expect( value.dryrun ).not.to.be( null      );
          expect( value.dryrun ).to.be( false );
      });
      it( "should provide property 'opts' (initial implementation)", function () {
          // this object literal must always exist
          expect( value.opts   ).not.to.be( undefined );
          expect( value.opts   ).not.to.be( null      );
          expect( value.opts   ).to.be.an(  "object"  );
      });
      it( "should provide property 'opts.cwd' (initial implementation)", function () {
          // this value must match the default property 
          // 'process.cwd()' (see: lib/options/callnpm.js)
          expect( value.opts.cwd   ).not.to.be( undefined );
          expect( value.opts.cwd   ).not.to.be( null      );
          expect( value.opts.cwd   ).to.be( process.cwd());
      });
      it( "should provide property 'opts.env' (initial implementation)", function () {
          // this value must match the default property 
          // 'process.env' (see: lib/options/callnpm.js)
          expect( value.opts.env   ).not.to.be( undefined );
          expect( value.opts.env   ).not.to.be( null      );
          expect( value.opts.env   ).to.be.an(  "object"  );
      });
      it( "should provide property 'opts.quiet' (initial implementation)", function () {
          // this value must match
          // .config/grunt/call_npm.js => options.opts.quiet
          expect( value.opts.quiet ).not.to.be( undefined );
          expect( value.opts.quiet ).not.to.be( null      );
          expect( value.opts.quiet ).to.be( true );
      });
      it( "should not provide property 'opts.shell' (#6)", function () {
          // neither the defaults nor .config/grunt/call_npm.js set 'shell' (issue #6)
          expect( value.opts.shell ).to.be( undefined );
      });
      it( "should provide property 'opts.stdio' (initial implementation)", function () {
          // this value must match the default property 
          // 'inherit' (see: lib/options/callnpm.js)
          expect( value.opts.stdio ).not.to.be( undefined );
          expect( value.opts.stdio ).not.to.be( null      );
          expect( value.opts.stdio ).to.be( "inherit" );
      });
      it( "should provide property 'opts.blubb' (initial implementation)", function () {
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

      it( "should return the defaults if no option is set (#71)", function () {
          const value = callnpm.getTaskOptions( taskstub({ }));
          expect( value ).to.eql({ ...callnpm.getArguments(), opts: callnpm.getOptions()});
      });
      it( "should return the defaults if all options are undefined (#71)", function () {
          const value = callnpm.getTaskOptions( taskstub({ cmd: undefined, args: undefined, dryrun: undefined, opts: undefined }));
          expect( value ).to.eql({ ...callnpm.getArguments(), opts: callnpm.getOptions()});
      });
      it( "should return the default 'opts' if 'opts' is null (#71)", function () {
          const value = callnpm.getTaskOptions( taskstub({ opts: null }));
          expect( value.opts ).to.eql( callnpm.getOptions());
      });
      it( "should return the values of 'cmd', 'args' and 'dryrun' if they are set (#71)", function () {
          const value = callnpm.getTaskOptions( taskstub({ cmd: "config", args: [ "get", "prefix" ], dryrun: true }));
          expect( value.cmd    ).to.be(  "config" );
          expect( value.args   ).to.eql([ "get", "prefix" ]);
          expect( value.dryrun ).to.be(  true     );
      });
      it( "should override the default 'opts' property by property (#71)", function () {
          const value = callnpm.getTaskOptions( taskstub({ opts: { cwd: "./path/to/pkg" }}));
          expect( value.opts ).to.eql({ ...callnpm.getOptions(), cwd: "./path/to/pkg" });
      });
      it( "should ignore 'cwd' outside of 'opts' like any unknown option (#71)", function () {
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
       [[ "a" ],      "[ 'a' ]"        ], [{ },   "{}"   ]].forEach(([ exec, printed ]) => {   // a function: see 02.01 (#178)
        it( `should throw a TypeError if 'exec' is ${ printed } (issue #87)`, function () {
            expect(() => { callnpm.getTaskOptions( taskstub({ exec })); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( `Invalid value for option 'exec': expected a non-empty string, got ${ printed }` );
            });
        });
      });
      it( "should not change the options of the task (#71)", function () {
          const options = { cmd: "config", args: [ "get" ], opts: { quiet: true }};
          const value   = callnpm.getTaskOptions( taskstub( options ));
          value.args.push( "prefix" );
          value.opts.quiet = false;
          expect( options ).to.eql({ cmd: "config", args: [ "get" ], opts: { quiet: true }});
      });
    });
  });
  describe( "Testing function 'toArgs' of module 'options/callnpm'", function () {
    // toArgs is synchronous: it returns the options object or throws (#132)
    const errmsggrunt   = "callnpm.js - Function 'toArgs': missing parameter 'grunt'.";
    const errmsgtask    = "callnpm.js - Function 'toArgs': missing parameter 'task'.";
    const errmsgoptions = "callnpm.js - Function 'toArgs': missing parameter 'options'.";

    // replaces 'getTaskOptions' of the options module while 'fn' runs
    function withGetTaskOptions( getTaskOptions, fn ) {
      const original = callnpm.getTaskOptions;
      callnpm.getTaskOptions = getTaskOptions;
      try { return fn(); }
      finally { callnpm.getTaskOptions = original; }
    }

    [ undefined, null ].forEach(( value ) => {
      it( `should use the options of the task if 'options' is ${ value } (#71)`, function () {
          const task     = { options: () => ({ cmd: "config", args: [ "get", "prefix" ], opts: { cwd: "./path/to/pkg" }})};
          const expected = callnpm.toCommand( callnpm.getNpmCli(), "config", [ "get", "prefix" ]);
          const result   = callnpm.toArgs( env.grunt, task, value );
          // console.log( result );
          expect( result.cmd      ).to.be(  expected.cmd     );
          expect( result.args     ).to.eql( expected.args    );
          expect( result.opts.cwd ).to.be(  "./path/to/pkg" );
      });
      it( `should throw if 'getTaskOptions' returns ${ value }`, function () {
          expect(() => { withGetTaskOptions(() => value, () => callnpm.toArgs( env.grunt, env.task )); })
            .to.throwException(( error ) => {
              // console.log( error );
              expect( error ).to.be.an( Error );
              expect( error.message ).to.be( errmsgoptions );
            });
      });
    });
    it( "should run the npm of option 'exec' without searching for npm (issue #87)", function () {
        const exec     = "/opt/other npm/bin/npm-cli.js";
        const original = callnpm.getNpmCli;
        callnpm.getNpmCli = () => { throw new Error( "Should not be called!" ); };
        let value;
        try { value = callnpm.toArgs( env.grunt, { options: () => ({ exec, cmd: "config", args: [ "get", "prefix" ]})}); }
        finally { callnpm.getNpmCli = original; }
        // console.log( value );
        expect( value.cmd  ).to.be( process.execPath );
        expect( value.args ).to.eql([ exec, "config", "get", "prefix" ]);
    });
    it( "should throw if 'exec' is invalid (issue #87)", function () {
        expect(() => { callnpm.toArgs( env.grunt, { options: () => ({ exec: 5 })}); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.a( TypeError );
          expect( error.message ).to.contain( "'exec'" );
        });
    });
    it( "should append 'args' unchanged, also arguments the plugin does not know (#71)", function () {
        const args  = [ "--new-option", "some value", "--flag=1" ];
        const value = callnpm.toArgs( env.grunt, { options: () => ({ cmd: "install", args })});
        // console.log( value );
        expect( value.args.slice( -4 )).to.eql([ "install", ...args ]);
        expect( value.npmcmd ).to.be( "install" );
    });
    it( "should be callable without parameter 'grunt' {grunt} but throw", function () {
        expect(() => { callnpm.toArgs(); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( errmsggrunt );
        });
    });
    it( "should be callable without parameter 'task' {task} but throw", function () {
        expect(() => { callnpm.toArgs( env.grunt ); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( errmsgtask );
        });
    });
    it( "should throw if 'grunt' is null", function () {
        expect(() => { callnpm.toArgs( null, env.task ); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( errmsggrunt );
        });
    });
    it( "should throw if 'task' is null", function () {
        expect(() => { callnpm.toArgs( env.grunt, null ); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( errmsgtask );
        });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return an object, not a Promise", function () {
        const value = callnpm.toArgs( env.grunt, env.task );
        // console.log( value );
        expect( value ).not.to.be.a( Promise );
        expect( value ).to.be.an( "object" );
    });
    /** *******************************************************************************************
     *
     *  Test options...
     *
     */// *****************************************************************************************
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return (opts.cwd === process.cwd())", function () {
        const value = callnpm.toArgs( env.grunt, env.task );
        // console.log( value );
        expect( value      ).to.be.an( "object" );
        expect( value.opts ).to.be.an( "object" );
        expect( value.opts.cwd ).to.be( process.cwd());
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return (dryrun === undefined)", function () {
        const value = callnpm.toArgs( env.grunt, env.task );
        // console.log( value );
        expect( value        ).to.be.an( "object" );
        expect( value.dryrun ).to.be( undefined );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return (opts.quiet === true)", function () {
        const value = callnpm.toArgs( env.grunt, env.task );
        // console.log( value );
        expect( value      ).to.be.an( "object" );
        expect( value.opts ).to.be.an( "object" );
        expect( value.opts.quiet ).to.be( true );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return (opts.shell === undefined)", function () {
        const value = callnpm.toArgs( env.grunt, env.task );
        // console.log( value );
        expect( value      ).to.be.an( "object" );
        expect( value.opts ).to.be.an( "object" );
        expect( value.opts.shell ).to.be( undefined );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return the command built by 'toCommand'", function () {
        const value    = callnpm.toArgs( env.grunt, env.task );
        const expected = callnpm.toCommand( callnpm.getNpmCli(), "help", [ ]);
        expect( value.cmd  ).to.be(  expected.cmd  );
        expect( value.args ).to.eql( expected.args );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return (opts.stdio === 'inherit')", function () {
        const value = callnpm.toArgs( env.grunt, env.task );
        // console.log( value );
        expect( value      ).to.be.an( "object" );
        expect( value.opts ).to.be.an( "object" );
        expect( value.opts.stdio ).to.be( "inherit" );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return (opts.blubb === 'blubb')", function () {
        const value = callnpm.toArgs( env.grunt, env.task );
        // console.log( value );
        expect( value      ).to.be.an( "object" );
        expect( value.opts ).to.be.an( "object" );
        expect( value.opts.blubb ).to.be( "blubb" );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return (dryrun === true)", function () {
        const value = callnpm.toArgs( env.grunt, env.task, { cmd: "help", args: [], dryrun: true } );
        // console.log( value );
        expect( value       ).to.be.an( "object" );
        expect( value.dryrun ).to.be( true );
    });
    /** *******************************************************************************************
     *
     *  Test the environment variable DRYRUN (#127)...
     *
     */// *****************************************************************************************
    it( "should return a dry run if the option 'dryrun' is not set and DRYRUN is \"true\" (#127)", function () {
        const value = withDryrunEnv( "true", () => callnpm.toArgs( env.grunt, { options: () => ({ cmd: "help" })}));
        expect( value.dryrun ).to.be( true );
    });
    it( "should not return a dry run if the option 'dryrun' is not set and DRYRUN is \"false\" (#127)", function () {
        const value = withDryrunEnv( "false", () => callnpm.toArgs( env.grunt, { options: () => ({ cmd: "help" })}));
        expect( value.dryrun ).to.be( undefined );
    });
    it( "should not return a dry run if the option 'dryrun' is false and DRYRUN is \"true\" (#127)", function () {
        const value = withDryrunEnv( "true", () => callnpm.toArgs( env.grunt, { options: () => ({ cmd: "help", dryrun: false })}));
        expect( value.dryrun ).to.be( undefined );
    });
    it( "should return a dry run if the option 'dryrun' is null and DRYRUN is \"true\" (#127)", function () {
        const value = withDryrunEnv( "true", () => callnpm.toArgs( env.grunt, { options: () => ({ cmd: "help", dryrun: null })}));
        expect( value.dryrun ).to.be( true );
    });
    it( "should throw if the option 'dryrun' is not set and DRYRUN is invalid (#127)", function () {
        expect(() => { withDryrunEnv( "yes", () => callnpm.toArgs( env.grunt, { options: () => ({ cmd: "help" })})); })
          .to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "Invalid value for environment variable 'DRYRUN': expected \"true\" or \"false\", got 'yes'" );
          });
    });
    it( "should ignore an invalid DRYRUN if the option 'dryrun' is set (#127)", function () {
        const value = withDryrunEnv( "yes", () => callnpm.toArgs( env.grunt, { options: () => ({ cmd: "help", dryrun: true })}));
        expect( value.dryrun ).to.be( true );
    });
  });
});
