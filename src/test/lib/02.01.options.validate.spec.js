/**
 *  src/test/lib/02.01.options.validate.spec.js: grunt-call-npm
 *
 *  Tests for the validation of the task options in lib/options/callnpm.js
 *  (#97), as the README, section "Option values", describes it.
 *
 *  Covers:
 *  - unset, valid and invalid values of every option, with the message of
 *    the TypeError
 *  - opts.env and the environment of the process, unknown keys, and that
 *    neither the input nor the defaults change
 *  - toArgs throws for invalid options before npm is started
 *  - functions: a DataCloneError outside 'opts', a TypeError for 'opts' and
 *    its known keys
 *
 *//*
 *  Issues:
 *  - #97 feat!: validate the task options
 *  - #132 fix: toArgs is async without asynchronous work
 *  - #126 fix: the error message for invalid option values names the value
 *  - #134 test: unify the file headers of the test files
 *  - #151 test: document the test suites: issues and covered test cases
 *  - #170 docs: doc comments refer to a document outside the repository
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

const util      = require( "util" );
const expect    = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "02.01.options.validate.spec.js", function () {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const callnpm = require( "../../lib/options/callnpm" );

  /**
   *  Returns the options that 'getTaskOptions' makes of the task options 'taskopts'.
   *
   *  @param  {Object} taskopts the options of a task stub
   *  @return {Object} the result of 'getTaskOptions'
   */
  function optionsOf( taskopts ) {
    return callnpm.getTaskOptions({ options: () => taskopts });
  }

  /**
   *  Nests 'value' under the dotted 'path', e.g. "a.b" -> { a: { b: value }}.
   *
   *  @param  {string} path  dotted path of an option
   *  @param  {any}    value the value of the option
   *  @return {Object} the task options
   */
  function nest( path, value ) {
    return path.split( "." ).reduceRight(( acc, key ) => ({ [ key ]: acc }), value );
  }

  /**
   *  Reads the value at the dotted 'path' of 'obj'.
   *
   *  @param  {Object} obj  the options
   *  @param  {string} path dotted path of an option
   *  @return {any}    the value
   */
  function get( obj, path ) {
    return path.split( "." ).reduce(( o, key ) => o[ key ], obj );
  }

  /**
   *  The standard message of an invalid option.
   *
   *  @param  {string} path     dotted path of the option
   *  @param  {string} expected the valid values
   *  @param  {any}    value    the invalid value
   *  @return {string} the message
   */
  function message( path, expected, value ) {
    return `Invalid value for option '${ path }': expected ${ expected }, got ${ util.inspect( value )}`;
  }

  const fn    = function someFunction() { };
  const KINDS = {
    boolean: { expected: "true or false",
               valid:    [ true, false ],
               invalid:  [ "true", "false", "", 1, 0, { }, [ ]]},
    string:  { expected: "a non-empty string",
               valid:    [ "some/where" ],
               invalid:  [ "", 1, true, false, { }, [ "x" ]]},
    strings: { expected: "an array of strings",
               valid:    [[ ], [ "a", "b" ], [ "set", "key", "" ]],
               invalid:  [ "a", "", 1, true, false, { }, [ 1 ], [ "a", null ], [ "a", undefined ]]},
    env:     { expected: "an object",
               valid:    [{ }, { A: "1" }, { A: 5 }],
               invalid:  [ "a", "", 1, true, false, [ ], new Date( 0 )]},
    stdio:   { expected: "a non-empty string or an array",
               valid:    [ "inherit", "ignore", "pipe", [ ], [ "ignore", "pipe", 2 ]],
               invalid:  [ "", 1, true, false, { }]}
  };
  // functions are rejected by structuredClone, except in 'opts' (#178)
  const OPTIONS = [
    [ "cmd",        "string",  "help"               ],
    [ "args",       "strings", [ ]                  ],
    [ "dryrun",     "boolean", false                ],
    [ "exec",       "string",  undefined            ],
    [ "opts.cwd",   "string",  process.cwd()        ],
    [ "opts.env",   "env",     { ...process.env }   ],
    [ "opts.quiet", "boolean", false                ],
    [ "opts.stdio", "stdio",   "inherit"            ]
  ];

  OPTIONS.forEach(([ path, kind, fallback ]) => {
    const { expected, valid, invalid } = KINDS[ kind ];

    describe( `Option '${ path }'`, function () {
      it( "not set: the default applies (#97)", function () {
          expect( get( optionsOf({ }), path )).to.eql( fallback );
      });
      [ undefined, null ].forEach(( value ) => {
        it( `${ value }: the default applies (#97)`, function () {
            expect( get( optionsOf( nest( path, value )), path )).to.eql( fallback );
        });
      });
      valid.forEach(( value ) => {
        it( `valid value ${ util.inspect( value )} is taken over (#97)`, function () {
            expect( get( optionsOf( nest( path, value )), path )).to.eql( value );
        });
      });
      invalid.forEach(( value ) => {
        it( `invalid value ${ util.inspect( value )} throws a TypeError that names option and value (#97)`, function () {
            expect(() => { optionsOf( nest( path, value )); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( message( path, expected, value ));
            });
        });
      });
    });
  });

  describe( "Option 'opts.env' and the environment of the process", function () {
    it( "accepts 'process.env' itself, which is no plain object (#97)", function () {
        expect( optionsOf({ opts: { env: process.env }}).opts.env ).to.eql({ ...process.env });
    });
    it( "accepts an object without prototype (#97)", function () {
        const value = Object.assign( Object.create( null ), { A: "1" });
        expect( optionsOf({ opts: { env: value }}).opts.env ).to.eql({ A: "1" });
    });
  });

  describe( "Option object 'opts'", function () {
    [ undefined, null, { }, Object.create( null )].forEach(( value ) => {
      it( `${ util.inspect( value )}: the defaults apply (#97)`, function () {
          expect( optionsOf({ opts: value }).opts ).to.eql( callnpm.getOptions());
      });
    });
    [ "x", "", 1, true, false, [ ], new Date( 0 ), fn ].forEach(( value ) => {
      it( `invalid value ${ util.inspect( value )} throws a TypeError that names option and value (#97)`, function () {
          expect(() => { optionsOf({ opts: value }); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( message( "opts", "an object", value ));
          });
      });
    });
    it( "passes on properties the plugin does not know, also functions and objects, unchanged (#97)", function () {
        const signal = new AbortController().signal;
        const value  = optionsOf({ opts: { timeout: 5000, signal, unknown: fn }}).opts;
        expect( value.timeout ).to.be( 5000   );
        expect( value.signal  ).to.be( signal );
        expect( value.unknown ).to.be( fn     );
    });
    it( "takes over a stream in 'stdio' (#97)", function () {
        const value = optionsOf({ opts: { stdio: [ "ignore", process.stdout, "inherit" ]}}).opts;
        expect( value.stdio[ 1 ] === process.stdout ).to.be( true );
    });
  });

  describe( "Unknown keys and the input", function () {
    it( "an unknown top-level key is ignored (#97)", function () {
        expect( optionsOf({ unknown: 1 })).not.to.have.property( "unknown" );
    });
    it( "neither the input nor the defaults are changed (#97)", function () {
        const input    = () => ({ cmd: "config", args: [ "get" ], dryrun: true, exec: "/npm-cli.js",
                                  opts: { cwd: ".", env: { A: "1" }, quiet: true, stdio: [ "ignore" ], timeout: 5 }});
        const taskopts = input();
        const value    = optionsOf( taskopts );
        value.args.push( "prefix" );
        value.opts.env.B   = "2";
        value.opts.stdio.push( "pipe" );
        value.opts.timeout = 6;
        delete value.opts.quiet;
        expect( taskopts ).to.eql( input());
    });
    it( "a change of the resolved 'opts.env' does not reach the environment of the process (#97)", function () {
        const value = optionsOf({ });
        value.opts.env.GRUNT_CALL_NPM_TEST = "1";
        expect( process.env.GRUNT_CALL_NPM_TEST ).to.be( undefined );
    });
  });

  describe( "Functions in the options (#178)", function () {
    [[ "cmd",                  { cmd:     fn              }],
     [ "an entry of args",     { args:    [ fn ]          }],
     [ "dryrun",               { dryrun:  fn              }],
     [ "exec",                 { exec:    fn              }],
     [ "an unknown key",       { unknown: fn              }],
     [ "a nested unknown key", { unknown: { inner: fn }}]].forEach(([ name, taskopts ]) => {
      it( `a function as ${ name } throws a DataCloneError (#178)`, function () {
          expect(() => { optionsOf( taskopts ); }).to.throwException(( error ) => {
            expect( error.name ).to.be( "DataCloneError" );
          });
      });
    });
    [[ "opts",       "an object"            ],
     [ "opts.cwd",   KINDS.string.expected  ],
     [ "opts.env",   KINDS.env.expected     ],
     [ "opts.quiet", KINDS.boolean.expected ],
     [ "opts.stdio", KINDS.stdio.expected   ]].forEach(([ path, expected ]) => {
      it( `a function as '${ path }' throws a TypeError that names option and value (#178)`, function () {
          expect(() => { optionsOf( nest( path, fn )); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( message( path, expected, fn ));
          });
      });
    });
    [ null, undefined, new Date( 0 )].forEach(( value ) => {
      it( `${ util.inspect( value )} under an unknown key is ignored, structuredClone copies it (#178)`, function () {
          expect( optionsOf({ unknown: value })).not.to.have.property( "unknown" );
      });
    });
  });

  describe( "Function 'toArgs' with invalid task options", function () {
    [[ "dryrun",   "true", "boolean" ],
     [ "cmd",      "",     "string"  ],
     [ "args",     "abc",  "strings" ],
     [ "opts.cwd", 5,      "string"  ]].forEach(([ path, value, kind ]) => {
      it( `throws for '${ path }' = ${ util.inspect( value )} instead of starting npm`, function () {
          expect(() => { callnpm.toArgs( env.grunt, { options: () => nest( path, value )}); })
            .to.throwException(( error ) => {
              // console.log( error );
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( message( path, KINDS[ kind ].expected, value ));
            });
      });
    });
  });
});
